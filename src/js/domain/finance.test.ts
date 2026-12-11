import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { api, onWalletDataSaved } from '../data/api-local.ts';
import { DEFAULT_FINANCIAL_RULES, bookAllowance, getDebtProgress, getFinancialStatus, getRepaymentProgress, previewAllowanceRepayment, toCents, calculateObligationAmount, getOpenObligations } from './finance.ts';
import { getTotals, groupByMonth, getActivitySeries, isoWeek } from './stats.ts';
import { BACKUP_VERSION, createBackup, parseBackup, restoreBackup } from '../services/BackupService.ts';
import { CURRENT_SCHEMA_VERSION } from '../../migrations/index.ts';
import { readFileSync } from 'node:fs';
import type { Allowance, Child, FeeModel, FinancialRules, Obligation, Transaction, WalletData } from './types.ts';
import type { Backup, BackupData } from '../services/BackupService.ts';

interface HelpSection { paragraphs: string[]; terms: { term: string; text: string }[] }
interface Translation {
  finance: Record<string, unknown> & { models: { interest: string } };
  obligations: Record<string, unknown>;
  goal: Record<string, unknown>;
  errors: Record<string, unknown>;
  help: { finance: HelpSection; obligations: HelpSection };
}

const key = 'kidswallet-data';
const stored = (): WalletData => JSON.parse(localStorage.getItem(key)!);
const persistedChild = (id: string): Child => stored().children.find(c => c.id === id)!;
const rules = (overrides: Partial<FinancialRules>): FinancialRules => ({ ...DEFAULT_FINANCIAL_RULES, allowAdvances: true, ...overrides });
const createMila = (balance: number) => api.createChild({ name: 'Mila', balance });
const expectCode = (action: () => unknown, code: string) =>
  assert.throws(action, (error: unknown) => (error as { code?: unknown }).code === code);
const localDate = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
// Bewusst minimales Kind: nur die Felder, die die Finanzlogik liest
const financeChild = (fields: Pick<Child, 'id' | 'balance' | 'debt' | 'financialRules'>): Child => fields as Child;
const emptyTransactions = (): Transaction[] => [];

beforeEach(() => {
  const values = new Map<string, string>();
  // Minimaler Speicher-Mock ohne length/clear/key
  globalThis.localStorage = {
    getItem: (k: string) => values.get(k) ?? null,
    setItem: (k: string, v: string) => values.set(k, String(v)),
    removeItem: (k: string) => values.delete(k),
  } as unknown as Storage;
});

test('widget receives committed balances after money moves and child deletion', async t => {
  const mila = await createMila(2);
  const other = await api.createChild({ name: 'Paul', balance: 8.5 });
  const balances: [string, number][][] = [];
  t.after(onWalletDataSaved(children => {
    const amounts = children.map((c): [string, number] => [c.id, getFinancialStatus(c).availableBalance]);
    assert.deepEqual(amounts, stored().children.map(c => [c.id, c.balance]));
    balances.push(amounts);
  }));
  await api.addTransaction(mila.id, { amount: 3 });
  await api.addTransaction(mila.id, { amount: -1 });
  expectCode(() => api.addTransaction(mila.id, { amount: -10 }), 'advancesDisabled');
  await api.createObligation(mila.id, { title: 'Buch', damageAmount: 2, sharePercent: 100 });
  await api.createAllowance(mila.id, { amount: 2.5, frequency: 'weekly', dayOfWeek: new Date().getDay() });
  await api.deleteChild(mila.id);
  assert.deepEqual(balances, [
    [[mila.id, 5], [other.id, 8.5]],
    [[mila.id, 4], [other.id, 8.5]],
    [[mila.id, 4], [other.id, 8.5]],
    [[mila.id, 4.5], [other.id, 8.5]],
    [[other.id, 8.5]],
  ]);
});

test('Mila: advances are opt-in and rejected expenses leave storage unchanged', async () => {
  const mila = await createMila(2);
  const before = localStorage.getItem(key);
  expectCode(() => api.addTransaction(mila.id, { amount: -5 }), 'advancesDisabled');
  assert.equal(localStorage.getItem(key), before);
  await api.addTransaction(mila.id, { amount: -2 });
  assert.equal(persistedChild(mila.id).balance, 0);
});

test('hard limit includes the opening fee, including exact cent boundaries', async () => {
  const mila = await createMila(0);
  await api.updateFinancialRules(mila.id, rules({ feeModel: 'fixed', fixedFee: 0.5 }));
  const before = localStorage.getItem(key);
  expectCode(() => api.addTransaction(mila.id, { amount: -9.75 }), 'debtLimitExceeded');
  assert.equal(localStorage.getItem(key), before);
  await api.addTransaction(mila.id, { amount: -9.5 });
  assert.deepEqual(persistedChild(mila.id).debt, { principal: 9.5, fees: 0.5 });
  const atLimit = localStorage.getItem(key);
  expectCode(() => api.addTransaction(mila.id, { amount: -0.01 }), 'debtLimitExceeded');
  assert.equal(localStorage.getItem(key), atLimit);
});

test('no-fee advance accepts -10 but not -10.01 and uses available funds first', async () => {
  const mila = await createMila(2);
  await api.updateFinancialRules(mila.id, rules({}));
  expectCode(() => api.addTransaction(mila.id, { amount: -12.01 }), 'debtLimitExceeded');
  await api.addTransaction(mila.id, { amount: -12 });
  assert.equal(persistedChild(mila.id).balance, 0);
  assert.equal(persistedChild(mila.id).debt.principal, 10);
  assert.deepEqual((await api.getTransactions(mila.id)).filter(tx => tx.type === 'advance').map(tx => tx.amount), [10]);
});

test('debt progress counts borrowed and repaid amounts of the current advance only', async () => {
  const mila = await createMila(5);
  await api.updateFinancialRules(mila.id, rules({ feeModel: 'fixed' }));
  await api.addTransaction(mila.id, { amount: -8 });
  await api.addTransaction(mila.id, { amount: 4 });
  await api.repayDebt(mila.id, { amount: 3.5 });
  assert.deepEqual(getDebtProgress(await api.getTransactions(mila.id)), { borrowed: 3.5, repaid: 3.5 });
  await api.addTransaction(mila.id, { amount: -2 });
  await api.addTransaction(mila.id, { amount: 1 });
  await api.repayDebt(mila.id, { amount: 0.75 });
  assert.deepEqual(getDebtProgress(await api.getTransactions(mila.id)), { borrowed: 2, repaid: 0.75 });
  assert.equal(getFinancialStatus(persistedChild(mila.id)).totalDebt, 1.25);
  assert.deepEqual(getRepaymentProgress(persistedChild(mila.id), await api.getTransactions(mila.id)),
    { open: 1.25, repaid: 0.75, total: 2, percent: 37 });
  await api.addTransaction(mila.id, { amount: 2 });
  await api.repayDebt(mila.id, { amount: 1.25 });
  assert.deepEqual(getRepaymentProgress(persistedChild(mila.id), await api.getTransactions(mila.id)),
    { open: 0, repaid: 0, total: 0, percent: 0 });
});

test('fee is charged once per debt episode and can recur only after full repayment', async () => {
  const mila = await createMila(5);
  await api.updateFinancialRules(mila.id, rules({ feeModel: 'fixed' }));
  await api.addTransaction(mila.id, { amount: -8 });
  await api.addTransaction(mila.id, { amount: -1 });
  await api.addTransaction(mila.id, { amount: 5 });
  assert.equal(persistedChild(mila.id).debt.principal, 4);
  await api.repayDebt(mila.id, { amount: 0.25 });
  assert.deepEqual(persistedChild(mila.id).debt, { principal: 4, fees: 0.25 });
  await api.repayDebt(mila.id, { amount: 4.25 });
  await api.addTransaction(mila.id, { amount: -1 });
  assert.equal((await api.getTransactions(mila.id)).filter(tx => tx.type === 'loan_fee').length, 2);
  assert.deepEqual(persistedChild(mila.id).debt, { principal: 0.5, fees: 0.5 });
});

test('automatic 10% repayment actually reduces 5 euros debt to 4.75 and credits 2.25', async () => {
  const mila = await createMila(0);
  await api.updateFinancialRules(mila.id, rules({ feeModel: 'interest' }));
  await api.addTransaction(mila.id, { amount: -5 });
  await api.createAllowance(mila.id, { amount: 2.5, frequency: 'weekly', dayOfWeek: new Date().getDay() });
  assert.equal((await api.processAllowances()).processed, 0, 'due allowance is booked when the rule is created');
  assert.equal(persistedChild(mila.id).balance, 2.25);
  assert.equal(persistedChild(mila.id).debt.principal, 4.75);
  const txs = await api.getTransactions(mila.id);
  const payment = txs.find(tx => tx.type === 'allowance')!;
  const repayment = txs.find(tx => tx.type === 'debt_repayment')!;
  assert.equal(payment.amount, 2.5);
  assert.equal(repayment.amount, -0.25);
  assert.equal(repayment.principalChange, -0.25);
  assert.equal(repayment.sourceTransactionId, payment.id);
  assert.equal(repayment.groupId, payment.groupId);
  assert.equal(repayment.date, payment.date);
  const before = localStorage.getItem(key);
  assert.equal((await api.processAllowances()).processed, 0);
  assert.equal(localStorage.getItem(key), before);
});

test('allowance due today is booked immediately when a child or rule is created, exactly once', async () => {
  const today = new Date().getDay();
  const jonte = await api.createChild({ name: 'Jonte', balance: 0, allowance: { amount: 2.5, dayOfWeek: today } });
  assert.equal(persistedChild(jonte.id).balance, 2.5);

  const alex = await createMila(0);
  await api.createAllowance(alex.id, { amount: 1, frequency: 'weekly', dayOfWeek: (today + 1) % 7 });
  assert.equal(persistedChild(alex.id).balance, 0);
  const [rule] = await api.getAllowances(alex.id);
  await api.updateAllowance(rule.id, { amount: 1, frequency: 'weekly', dayOfWeek: today });
  assert.equal(persistedChild(alex.id).balance, 1);

  assert.equal((await api.processAllowances()).processed, 0);
  assert.equal((await api.getTransactions(jonte.id)).filter(tx => tx.type === 'allowance').length, 1);
});

test('repayment is capped at 10 cents remaining debt; surplus stays available', async () => {
  const mila = await createMila(0);
  await api.updateFinancialRules(mila.id, rules({ feeModel: 'interest' }));
  await api.addTransaction(mila.id, { amount: -0.1 });
  await api.createAllowance(mila.id, { amount: 2.5, frequency: 'weekly', dayOfWeek: new Date().getDay() });
  await api.processAllowances();
  assert.equal(persistedChild(mila.id).balance, 2.4);
  assert.deepEqual(persistedChild(mila.id).debt, { principal: 0, fees: 0 });
  assert.equal((await api.getTransactions(mila.id)).find(tx => tx.type === 'debt_repayment')!.amount, -0.1);
});

test('0%, fractional percentages, rounding, 100%, and no debt produce correct cash and debt', () => {
  for (const [percent, amount, expected] of [[0, 2.5, 0], [10, 0.05, 0.01], [33.33, 2.5, 0.83], [100, 2.5, 2.5]]) {
    const child = financeChild({ id: 'mila', balance: 0, debt: { principal: 5, fees: 0 }, financialRules: rules({ feeModel: 'interest', repaymentPercent: percent }) });
    // Ältere Datenstände ohne obligations
    const data = { transactions: emptyTransactions() } as Pick<WalletData, 'transactions' | 'obligations'>;
    bookAllowance(data, child, amount, {});
    assert.equal(child.balance, (toCents(amount) - toCents(expected)) / 100);
    assert.equal(child.debt.principal, (500 - toCents(expected)) / 100);
    assert.equal(data.transactions.filter(tx => tx.type === 'debt_repayment').length, expected > 0 ? 1 : 0);
  }
  const child = financeChild({ id: 'mila', balance: 0, debt: { principal: 0, fees: 0 }, financialRules: rules({ feeModel: 'interest' }) });
  const data = { transactions: emptyTransactions() } as Pick<WalletData, 'transactions' | 'obligations'>;
  bookAllowance(data, child, 2.5, {});
  assert.equal(child.balance, 2.5);
  assert.equal(data.transactions.length, 1);
});

test('child-view data: status explains debt and the allowance preview matches the actual booking', () => {
  const make = () => financeChild({ id: 'mila', balance: 2.25, debt: { principal: 5, fees: 0.5 }, financialRules: rules({ feeModel: 'interest', repaymentPercent: 10 }) });
  const status = getFinancialStatus(make());
  assert.equal(status.totalDebt, 5.5);
  assert.equal(status.fees, 0.5);
  assert.equal(status.netBalance, -3.25);
  assert.equal(status.repaymentMode, 'percent');
  assert.equal(status.repaymentPercent, 10);
  const child = make();
  const preview = previewAllowanceRepayment(child, 2.5);
  assert.deepEqual(preview, { allowance: 2.5, repayment: 0.25, feesRepaid: 0.25, principalRepaid: 0, credited: 2.25, debtAfter: 5.25,
    obligationRepayment: 0, obligationsAfter: 0, obligations: [] });
  bookAllowance({ transactions: emptyTransactions() } as Pick<WalletData, 'transactions' | 'obligations'>, child, 2.5, {});
  assert.equal(child.balance, 2.25 + preview.credited);
  assert.equal(getFinancialStatus(child).totalDebt, preview.debtAfter);
  assert.equal(getFinancialStatus({ ...make(), financialRules: rules({ feeModel: 'fixed' }) }).repaymentMode, 'full');
});

test('no-fee and fixed-fee models repay with full allowance; fees first, never charged again on payday', async () => {
  for (const model of ['none', 'fixed'] as const) {
    const mila = await createMila(0);
    await api.updateFinancialRules(mila.id, rules({ feeModel: model }));
    await api.addTransaction(mila.id, { amount: -5 });
    await api.createAllowance(mila.id, { amount: 2.5, frequency: 'weekly', dayOfWeek: new Date().getDay() });
    await api.processAllowances();
    assert.equal(persistedChild(mila.id).balance, 0);
    assert.deepEqual(persistedChild(mila.id).debt, { principal: model === 'fixed' ? 3 : 2.5, fees: 0 });
    assert.equal((await api.getTransactions(mila.id)).filter(tx => tx.type === 'loan_fee').length, model === 'fixed' ? 1 : 0);
  }
});

test('repayment errors and rule changes cannot forgive debt or bypass the limit', async () => {
  const mila = await createMila(0);
  await api.updateFinancialRules(mila.id, rules({}));
  await api.addTransaction(mila.id, { amount: -5 });
  let before = localStorage.getItem(key);
  expectCode(() => api.repayDebt(mila.id, { amount: 1 }), 'invalidRepayment');
  expectCode(() => api.updateFinancialRules(mila.id, rules({ maxDebt: 4.99 })), 'advanceRulesLocked');
  expectCode(() => api.updateFinancialRules(mila.id, rules({ allowAdvances: false })), 'advanceRulesLocked');
  assert.equal(localStorage.getItem(key), before);
  assert.equal(persistedChild(mila.id).debt.principal, 5);
  await api.addTransaction(mila.id, { amount: 10 });
  before = localStorage.getItem(key);
  expectCode(() => api.repayDebt(mila.id, { amount: 5.01 }), 'invalidRepayment');
  assert.equal(localStorage.getItem(key), before);
  await api.repayDebt(mila.id, { amount: 5 });
  assert.equal(persistedChild(mila.id).balance, 5);
  assert.equal(persistedChild(mila.id).debt.principal, 0);
  await api.updateFinancialRules(mila.id, rules({ allowAdvances: false }));
  expectCode(() => api.addTransaction(mila.id, { amount: -5.01 }), 'advancesDisabled');
});

test('active advances freeze every rule, including after partial repayment, without writing storage', async () => {
  const mila = await createMila(0);
  const initial = rules({ feeModel: 'fixed', fixedFee: 0.5 });
  await api.updateFinancialRules(mila.id, initial);
  await api.addTransaction(mila.id, { amount: -5 });
  const changes: Partial<FinancialRules>[] = [
    { allowAdvances: false }, { maxDebt: 20 }, { feeModel: 'interest' },
    { fixedFee: 2 }, { repaymentPercent: 50 },
  ];
  const assertLocked = () => {
    const before = localStorage.getItem(key);
    for (const change of changes) {
      expectCode(() => api.updateFinancialRules(mila.id, { ...initial, ...change }), 'advanceRulesLocked');
      assert.equal(localStorage.getItem(key), before);
    }
    assert.deepEqual(persistedChild(mila.id).financialRules, initial);
  };
  assertLocked();
  await api.addTransaction(mila.id, { amount: 5.5 });
  await api.repayDebt(mila.id, { amount: 5.49 });
  assert.equal(getFinancialStatus(persistedChild(mila.id)).totalDebt, 0.01);
  assertLocked();
  await api.repayDebt(mila.id, { amount: 0.01 });
  const next = rules({ allowAdvances: false, maxDebt: 20, feeModel: 'interest', fixedFee: 2, repaymentPercent: 50 });
  await api.updateFinancialRules(mila.id, next);
  assert.deepEqual(persistedChild(mila.id).financialRules, next);
});

test('outstanding fees alone keep advance rules locked', async () => {
  const mila = await createMila(0);
  const data = stored();
  data.children[0].debt = { principal: 0, fees: 0.01 };
  localStorage.setItem(key, JSON.stringify(data));
  const before = localStorage.getItem(key);
  expectCode(() => api.updateFinancialRules(mila.id, rules({})), 'advanceRulesLocked');
  assert.equal(localStorage.getItem(key), before);
});

test('automatic full repayment unlocks rules; open obligations alone do not lock them', async () => {
  const mila = await createMila(0);
  await api.updateFinancialRules(mila.id, rules({}));
  await api.addTransaction(mila.id, { amount: -5 });
  await api.createAllowance(mila.id, { amount: 5, frequency: 'weekly', dayOfWeek: new Date().getDay() });
  assert.equal(getFinancialStatus(persistedChild(mila.id)).totalDebt, 0);
  await api.createObligation(mila.id, { title: 'Flasche', damageAmount: 2, sharePercent: 100 });
  await api.createObligation(mila.id, { title: 'Buch', damageAmount: 3, sharePercent: 100 });
  const next = rules({ feeModel: 'interest', repaymentPercent: 50 });
  await api.updateFinancialRules(mila.id, next);
  assert.deepEqual(persistedChild(mila.id).financialRules, next);
  assert.equal((await api.getObligations(mila.id)).length, 2);
});

test('invalid rules and non-cent or non-finite amounts do not write data', async () => {
  const mila = await createMila(2);
  const before = localStorage.getItem(key);
  for (const value of [NaN, Infinity, -Infinity, 0, 0.001, -0.001, -1.001]) {
    expectCode(() => api.addTransaction(mila.id, { amount: value }), 'invalidAmount');
  }
  // Ungültiges feeModel absichtlich
  for (const invalid of [{ maxDebt: 0 }, { fixedFee: -1 }, { repaymentPercent: 100.01 }, { feeModel: 'unknown' }] as unknown as Partial<FinancialRules>[]) {
    expectCode(() => api.updateFinancialRules(mila.id, rules(invalid)), 'invalidFinancialRules');
  }
  assert.equal(localStorage.getItem(key), before);
});

test('rules and debt are isolated per child', async () => {
  const mila = await createMila(0);
  const other = await api.createChild({ name: 'Alex', balance: 0 });
  await api.updateFinancialRules(mila.id, rules({}));
  await api.addTransaction(mila.id, { amount: -5 });
  expectCode(() => api.addTransaction(other.id, { amount: -1 }), 'advancesDisabled');
  assert.deepEqual(persistedChild(other.id).debt, { principal: 0, fees: 0 });
});

test('negative legacy balance migrates visibly and persistently exactly once, preserving net value', async () => {
  const mila = await createMila(0);
  const legacy = stored();
  const child: Partial<Child> = legacy.children[0];
  delete child.debt;
  delete child.financialRules;
  child.balance = -4.5;
  localStorage.setItem(key, JSON.stringify(legacy));
  const migrated = (await api.getChildren())[0];
  assert.equal(migrated.balance, 0);
  assert.equal(migrated.debt.principal, 4.5);
  assert.equal(migrated.financialStatus.netBalance, -4.5);
  const before = localStorage.getItem(key);
  await api.getState();
  assert.equal(localStorage.getItem(key), before);
  const txs = await api.getTransactions(mila.id);
  assert.equal(txs.length, 1);
  assert.equal(txs[0].migration, 'legacy_negative_balance');
  assert.equal(txs[0].amount, 4.5);
});

test('overdue allowances across multiple rules are booked chronologically and exactly once', async () => {
  const mila = await createMila(0);
  await api.updateFinancialRules(mila.id, rules({ feeModel: 'interest' }));
  await api.addTransaction(mila.id, { amount: -5 });
  const start = new Date();
  start.setDate(start.getDate() - 15);
  const data = stored();
  for (const [id, amount, day] of [['z', 2.5, 1], ['a', 1, 4]] as [string, number, number][]) {
    // Ohne dayOfMonth, wie wöchentliche Regeln älterer Versionen
    data.allowances.push({ id, childId: mila.id, amount, frequency: 'weekly', dayOfWeek: day,
      createdAt: start.toISOString(), activeSince: localDate(start), lastExecuted: null, isActive: true } as Allowance);
  }
  localStorage.setItem(key, JSON.stringify(data));
  const result = await api.processAllowances();
  const payments = stored().transactions.filter(tx => tx.type === 'allowance');
  assert.ok(result.processed >= 4);
  assert.deepEqual(payments.map(tx => tx.date), payments.map(tx => tx.date).sort());
  const expectedRepayment = payments.reduce((sum, tx) => sum + Math.round(toCents(tx.amount) / 10), 0);
  assert.equal(toCents(persistedChild(mila.id).debt.principal), 500 - expectedRepayment);
  assert.equal((await api.processAllowances()).processed, 0);
});

test('journal reproduces cash and debt; statistics never count financing transfers twice', async () => {
  const mila = await createMila(2);
  await api.updateFinancialRules(mila.id, rules({ feeModel: 'fixed' }));
  await api.addTransaction(mila.id, { amount: -7 });
  await api.addTransaction(mila.id, { amount: 2.5 });
  await api.repayDebt(mila.id, { amount: 0.25 });
  const txs = await api.getTransactions(mila.id);
  const child = persistedChild(mila.id);
  assert.equal(txs.reduce((sum, tx) => sum + toCents(tx.cashChange ?? tx.amount), 0), toCents(child.balance));
  assert.equal(txs.reduce((sum, tx) => sum + toCents(tx.principalChange ?? 0), 0), toCents(child.debt.principal));
  assert.equal(txs.reduce((sum, tx) => sum + toCents(tx.feeChange ?? 0), 0), toCents(child.debt.fees));
  const totals = getTotals(txs);
  assert.equal(totals.income, 4.5);
  assert.equal(totals.expense, 7.5);
  assert.equal(totals.net, -3);
  assert.equal(totals.advances, 5);
  assert.equal(totals.fees, 0.5);
  assert.equal(totals.repayments, 0.25);
  assert.equal(totals.net, getFinancialStatus(child).netBalance);
  assert.equal(groupByMonth(txs)[0].repayments, 0.25);
  for (const range of ['1m', '6m']) {
    const series = getActivitySeries(txs, range);
    assert.equal(series.income, totals.income);
    assert.equal(series.expense, totals.expense);
    assert.equal(series.points.reduce((sum, point) => sum + toCents(point.repayments), 0), 25);
  }
});

test('activity series always covers the full range, including periods without transactions', () => {
  const now = new Date(2026, 11, 10);
  const tx = (y: number, m: number, d: number, amount: number) => ({ amount, type: 'manual' as const, date: new Date(y, m, d, 12).toISOString() });
  const txs = [tx(2026, 10, 20, 5), tx(2026, 11, 8, -2)];
  const label = (d: Date) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

  const m3 = getActivitySeries(txs, '3m', now);
  assert.deepEqual(m3.points.map(p => label(p.start)), ['2026-10-1', '2026-11-1', '2026-12-1']);
  assert.deepEqual(m3.points.map(p => [p.income, p.expense]), [[0, 0], [5, 0], [0, 2]]);
  assert.equal(getActivitySeries(txs, '6m', now).points.length, 6);

  const w = getActivitySeries(txs, '1m', now);
  assert.deepEqual(w.points.map(p => isoWeek(p.start)), [46, 47, 48, 49, 50]);
  assert.deepEqual(w.points.map(p => p.count), [0, 1, 0, 0, 1]);

  const empty = getActivitySeries([], '1m', now);
  assert.equal(empty.points.length, 5);
  assert.equal(empty.count, 0);
});

test('isoWeek follows ISO 8601 across year boundaries', () => {
  assert.equal(isoWeek(new Date(2026, 10, 30)), 49);
  assert.equal(isoWeek(new Date(2026, 11, 6)), 49);
  assert.equal(isoWeek(new Date(2024, 11, 30)), 1);
  assert.equal(isoWeek(new Date(2027, 0, 3)), 53);
  assert.equal(isoWeek(new Date(2027, 0, 4)), 1);
});

test('backup round-trip retains financial history and rejects corrupted debt', async () => {
  const mila = await createMila(0);
  await api.updateFinancialRules(mila.id, rules({ feeModel: 'fixed' }));
  await api.addTransaction(mila.id, { amount: -5 });
  const backup = createBackup();
  assert.equal(backup.version, BACKUP_VERSION);
  assert.equal(backup.schemaVersion, CURRENT_SCHEMA_VERSION);
  assert.equal('schemaVersion' in backup.data, false);
  const parsed = parseBackup(JSON.stringify(backup));
  restoreBackup(parsed);
  assert.deepEqual(persistedChild(mila.id), backup.data.children[0]);
  assert.deepEqual(await api.getTransactions(mila.id), backup.data.transactions);
  const corrupt = structuredClone(backup);
  corrupt.data.children[0].debt.fees = -1;
  expectCode(() => parseBackup(JSON.stringify(corrupt)), 'corrupt');
  const corruptTx = structuredClone(backup);
  corruptTx.data.transactions.find(tx => tx.type === 'advance')!.principalChange = 0;
  expectCode(() => parseBackup(JSON.stringify(corruptTx)), 'corrupt');
});

test('version 1 backup imports remain compatible and migrate negative balances without forgiveness', async () => {
  const mila = await createMila(0);
  const legacy = createBackup();
  legacy.version = 1;
  delete (legacy as Partial<Backup>).schemaVersion;
  // Version-1-Kinder hatten weder Finanzregeln noch Vorschuss
  const legacyChild: Partial<Child> = legacy.data.children[0];
  delete legacyChild.financialRules;
  delete legacyChild.debt;
  legacy.data.children[0].balance = -3;
  restoreBackup(parseBackup(JSON.stringify(legacy)));
  const state = await api.getState();
  assert.equal(state.children[0].financialStatus.netBalance, -3);
  assert.equal(state.children[0].financialRules.allowAdvances, false);
  assert.equal((await api.getTransactions(mila.id)).filter(tx => tx.type === 'advance').length, 1);
});

test('stored data without schemaVersion is migrated on load and saved with the current schema', async () => {
  const legacy = { children: [], transactions: [], settings: { currency: '€', adminPinHash: null, pinConfigured: true } };
  localStorage.setItem(key, JSON.stringify(legacy));
  await api.getState();
  const data = stored();
  assert.equal(data.schemaVersion, CURRENT_SCHEMA_VERSION);
  assert.deepEqual([data.allowances, data.goals, data.obligations], [[], [], []]);
  const child = await api.createChild({ name: 'Mila' });
  assert.match(child.id, /^child_/);
});

test('failed migrations leave stored data untouched and block all data access', async t => {
  t.mock.method(console, 'error', () => {});
  for (const raw of [JSON.stringify({ schemaVersion: CURRENT_SCHEMA_VERSION + 1, children: [] }), '{"children": [', '{"children": 1}']) {
    localStorage.setItem(key, raw);
    expectCode(() => api.getState(), 'dataMigrationFailed');
    expectCode(() => api.createChild({ name: 'Mila' }), 'dataMigrationFailed');
    assert.equal(localStorage.getItem(key), raw);
  }
});

test('backups carry the schema version; older backups are migrated before import', async () => {
  await createMila(3);
  const backup = createBackup();
  const legacy = structuredClone(backup);
  legacy.version = 2;
  delete (legacy as Partial<Backup>).schemaVersion;
  delete (legacy.data as Partial<BackupData>).obligations;
  const parsed = parseBackup(JSON.stringify(legacy));
  assert.equal(parsed.schemaVersion, CURRENT_SCHEMA_VERSION);
  assert.deepEqual(parsed.data.obligations, []);
  restoreBackup(parsed);
  assert.equal(stored().schemaVersion, CURRENT_SCHEMA_VERSION);
  assert.deepEqual(stored().children, backup.data.children);

  const tooNew = { ...structuredClone(backup), schemaVersion: CURRENT_SCHEMA_VERSION + 1 };
  expectCode(() => parseBackup(JSON.stringify(tooNew)), 'unsupportedVersion');
  const unversioned = structuredClone(backup) as Partial<Backup>;
  delete unversioned.schemaVersion;
  expectCode(() => parseBackup(JSON.stringify(unversioned)), 'corrupt');
});

test('goal purchase books the actual price, uses advances when allowed and is rejected without coverage', async () => {
  const mila = await createMila(35);
  const helmet = await api.createGoal(mila.id, { name: 'Fahrradhelm', targetAmount: 35 });
  const before = localStorage.getItem(key);
  expectCode(() => api.updateGoal(helmet.id, { purchaseGoal: true, purchasePrice: 39 }), 'advancesDisabled');
  expectCode(() => api.updateGoal(helmet.id, { purchaseGoal: true, purchasePrice: 29.001 }), 'invalidAmount');
  assert.equal(localStorage.getItem(key), before);

  await api.updateGoal(helmet.id, { purchaseGoal: true, purchasePrice: 29 });
  assert.equal(persistedChild(mila.id).balance, 6);
  const purchase = (await api.getTransactions(mila.id)).find(tx => tx.type === 'goal_purchase')!;
  assert.equal(purchase.amount, -29);
  assert.equal(purchase.plannedAmount, 35);
  assert.equal(stored().goals[0].purchasePrice, 29);

  const jonas = await api.createChild({ name: 'Jonas', balance: 35 });
  await api.updateFinancialRules(jonas.id, rules({}));
  const bike = await api.createGoal(jonas.id, { name: 'Fahrradhelm', targetAmount: 35 });
  const { child } = await api.updateGoal(bike.id, { purchaseGoal: true, purchasePrice: 39 });
  assert.equal(child!.balance, 0);
  assert.equal(child!.financialStatus.totalDebt, 4);
  assert.deepEqual((await api.getTransactions(jonas.id)).map((tx): [string, number] => [tx.type, tx.amount]).filter(([type]) => type !== 'initial')
    .sort(([a], [b]) => a.localeCompare(b)), [['advance', 4], ['goal_purchase', -39]]);
});

test('all supported languages provide every new finance, help, and error key', () => {
  const read = (language: string): Translation => JSON.parse(readFileSync(new URL(`../../i18n/${language}.json`, import.meta.url), 'utf8'));
  const keys = (value: unknown, prefix = ''): string[] => Object.entries(value as Record<string, unknown>).flatMap(([key, item]) =>
    item && typeof item === 'object' && !Array.isArray(item) ? keys(item, `${prefix}${key}.`) : [`${prefix}${key}`]);
  const de = read('de');
  for (const language of ['en', 'fr', 'es', 'pt']) {
    const translation = read(language);
    assert.deepEqual(keys(translation.finance).sort(), keys(de.finance).sort());
    assert.deepEqual(keys(translation.obligations).sort(), keys(de.obligations).sort());
    assert.ok(translation.help.obligations.paragraphs.length >= 2);
    for (const k of ['adjust', 'adjustLabel', 'titleAdjust', 'plannedPrice', 'actualPrice', 'notEnoughFunds', 'adjustGoal', 'purchaseAdvance', 'purchaseAdvanceFee', 'plannedPriceDetail']) {
      assert.equal(typeof translation.goal[k], 'string', `${language}: goal.${k}`);
    }
    assert.ok(translation.help.finance.paragraphs.length >= 2);
    assert.equal(translation.help.finance.terms.length, de.help.finance.terms.length);
    assert.ok(translation.help.finance.terms.every(({ term, text }) => term && text));
    assert.doesNotMatch(translation.finance.models.interest, /interest|zins|inter[eé]s|juro/i);
    for (const code of ['invalidFinancialRules', 'advancesDisabled', 'debtLimitExceeded', 'debtLimitBelowOutstanding', 'advanceRulesLocked', 'invalidRepayment', 'invalidObligation', 'advancesBlockedByObligations']) {
      assert.equal(typeof translation.errors[code], 'string');
    }
  }
});

test('advance wording: visible texts use family-friendly advance language instead of debt terms', () => {
  const read = (language: string): Translation => JSON.parse(readFileSync(new URL(`../../i18n/${language}.json`, import.meta.url), 'utf8'));
  const debtTerms = {
    de: /schuld|leihgeb|geliehen|nettostand/i, en: /debt|borrow|loan/i, fr: /dette|emprunt/i,
    es: /deuda|préstamo/i, pt: /dívida|empréstimo|emprestad/i,
  };
  const values = (value: unknown): string[] => typeof value === 'string' ? [value] : Object.values(value as object).flatMap(values);
  for (const [language, pattern] of Object.entries(debtTerms)) {
    const { finance, errors, goal, help } = read(language);
    for (const text of values([finance, errors, goal, help.finance, help.obligations])) {
      assert.doesNotMatch(text, pattern, language);
    }
  }
  // "Tilgung" is reserved for obligations; advances are "ausgeglichen".
  const de = read('de');
  for (const text of values([de.finance, de.help.finance])) assert.doesNotMatch(text, /tilg/i);
});

test('obligation: 50 % of 20 euros damage becomes 10 euros, repaid with the full allowance', async () => {
  const mila = await createMila(0);
  const obligation = await api.createObligation(mila.id, {
    title: 'Kaputtes Spielzeug', description: 'Ersatzleistung', damageAmount: 20, sharePercent: 50,
  });
  assert.deepEqual([obligation.damageAmount, obligation.sharePercent, obligation.originalAmount, obligation.openAmount],
    [20, 50, 10, 10]);
  // Das frühere Feld repaymentPercent darf nicht mehr gesetzt werden
  assert.equal((obligation as Obligation & { repaymentPercent?: number }).repaymentPercent, undefined, 'no configurable repayment rate');
  assert.equal(persistedChild(mila.id).balance, 0, 'creating an obligation does not move money');
  assert.deepEqual(persistedChild(mila.id).debt, { principal: 0, fees: 0 });
  assert.deepEqual((await api.getState()).children[0].openObligations.map(o => o.id), [obligation.id]);
  await api.createAllowance(mila.id, { amount: 2.5, frequency: 'weekly', dayOfWeek: new Date().getDay() });
  assert.equal(persistedChild(mila.id).balance, 0, 'the child receives nothing while the obligation is open');
  assert.equal((await api.getObligations(mila.id))[0].openAmount, 7.5);
  const txs = await api.getTransactions(mila.id);
  const allowance = txs.find(t => t.type === 'allowance')!;
  const repayment = txs.find(t => t.type === 'obligation_repayment')!;
  assert.equal(allowance.amount, 2.5);
  assert.equal(repayment.amount, -2.5);
  assert.equal(repayment.obligationId, obligation.id);
  assert.equal(repayment.obligationAfter, 7.5);
  assert.equal(repayment.sourceTransactionId, allowance.id);
  assert.equal(repayment.groupId, allowance.groupId);
  assert.equal(repayment.date, allowance.date);
  assert.deepEqual([repayment.principalChange, repayment.feeChange], [0, 0]);
  assert.equal(getTotals(txs).expense, 2.5);
  const before = localStorage.getItem(key);
  assert.equal((await api.processAllowances()).processed, 0);
  assert.equal(localStorage.getItem(key), before);
  expectCode(() => api.updateTransaction(mila.id, repayment.id, {
    amount: -0.1, description: '', date: localDate(new Date()),
  }), 'transactionNotEditable');
});

test('several obligations are repaid oldest first, one booking per obligation, then completed', () => {
  const child = financeChild({ id: 'mila', balance: 0, debt: { principal: 0, fees: 0 }, financialRules: { ...DEFAULT_FINANCIAL_RULES } });
  // Ohne description, wie Verpflichtungen ohne Beschreibung
  const obligation = (id: string, amount: number, createdAt: string) => ({ id, childId: child.id, title: id, damageAmount: amount,
    sharePercent: 100, originalAmount: amount, openAmount: amount, createdAt, completedAt: null }) as Obligation;
  // Bewusst nicht in Erstellungsreihenfolge gespeichert.
  const toy = obligation('Spielzeug', 10, '2024-02-01T00:00:00.000Z');
  const bottle = obligation('Trinkflasche', 5, '2024-01-01T00:00:00.000Z');
  const book = obligation('Buch', 3, '2024-03-01T00:00:00.000Z');
  const data = { transactions: emptyTransactions(), obligations: [toy, bottle, book] };
  assert.deepEqual(getOpenObligations(data, child.id).map(o => o.id), ['Trinkflasche', 'Spielzeug', 'Buch']);

  const preview = previewAllowanceRepayment(child, 7, getOpenObligations(data, child.id));
  assert.deepEqual(preview.obligations, [
    { id: 'Trinkflasche', repayment: 5, after: 0 }, { id: 'Spielzeug', repayment: 2, after: 8 }]);
  assert.deepEqual([preview.obligationRepayment, preview.obligationsAfter, preview.credited], [7, 11, 0]);
  bookAllowance(data, child, 7, {});
  assert.deepEqual(data.transactions.filter(t => t.type === 'obligation_repayment')
    .map(t => [t.obligationId, t.amount, t.obligationAfter]), [['Trinkflasche', -5, 0], ['Spielzeug', -2, 8]]);
  assert.ok(bottle.completedAt);
  assert.equal(toy.completedAt, null);

  bookAllowance(data, child, 10, {});
  assert.deepEqual([toy.openAmount, book.openAmount], [0, 1]);
  assert.ok(toy.completedAt);
  bookAllowance(data, child, 2.5, {});
  assert.equal(book.openAmount, 0);
  assert.ok(book.completedAt);
  assert.equal(child.balance, 1.5, 'only the rest after the last obligation is credited');
  assert.deepEqual(getOpenObligations(data, child.id), []);
  assert.equal(data.transactions.filter(t => t.type === 'obligation_repayment').length, 5);
  bookAllowance(data, child, 2.5, {});
  assert.equal(child.balance, 4, 'later allowances remain untouched');
});

test('allowance order: obligations first, then the advance, then the balance', () => {
  for (const [model, credited] of [['none', 0], ['fixed', 0], ['interest', 1.35]] as [FeeModel, number][]) {
    const child = financeChild({ id: 'mila', balance: 0, debt: { principal: 5, fees: model === 'fixed' ? 0.5 : 0 },
      financialRules: rules({ feeModel: model }) });
    const obligation = { id: 'bottle', childId: child.id, title: 'Flasche', damageAmount: 1, sharePercent: 100,
      originalAmount: 1, openAmount: 1, createdAt: '2024-01-01T00:00:00.000Z', completedAt: null } as Obligation;
    const data = { transactions: emptyTransactions(), obligations: [obligation] };
    const preview = previewAllowanceRepayment(child, 2.5, [obligation]);
    bookAllowance(data, child, 2.5, {});
    assert.equal(obligation.openAmount, 0, model);
    assert.deepEqual(data.transactions.map(t => t.type), ['allowance', 'obligation_repayment', 'debt_repayment']);
    assert.equal(data.transactions[2].amount, model === 'interest' ? -0.15 : -1.5, model);
    assert.equal(child.balance, credited, model);
    assert.equal(preview.credited, credited, model);
    assert.equal(getFinancialStatus(child, []).totalDebt, preview.debtAfter, model);
  }
});

test('open obligations block new advances but keep the existing advance', async () => {
  const mila = await createMila(0);
  await api.updateFinancialRules(mila.id, rules({}));
  await api.addTransaction(mila.id, { amount: -2 });
  await api.createObligation(mila.id, { title: 'Buch', damageAmount: 2, sharePercent: 50 });
  const { financialStatus } = (await api.getState()).children[0];
  assert.deepEqual([financialStatus.advancesBlocked, financialStatus.remainingAdvance, financialStatus.totalDebt],
    [true, 0, 2]);
  const before = localStorage.getItem(key);
  expectCode(() => api.addTransaction(mila.id, { amount: -1 }), 'advancesBlockedByObligations');
  assert.equal(localStorage.getItem(key), before);

  await api.createAllowance(mila.id, { amount: 2.5, frequency: 'weekly', dayOfWeek: new Date().getDay() });
  assert.equal((await api.getObligations(mila.id))[0].openAmount, 0);
  assert.deepEqual(persistedChild(mila.id).debt, { principal: 0.5, fees: 0 });
  assert.equal((await api.getState()).children[0].financialStatus.advancesBlocked, false);
  await api.addTransaction(mila.id, { amount: -1 });
  assert.deepEqual(persistedChild(mila.id).debt, { principal: 1.5, fees: 0 });
});

test('obligation amount calculation, validation and several obligations per child', async () => {
  for (const [damage, share, expected] of [[20, 50, 10], [8, 12.5, 1], [20, 100, 20], [19.99, 33.33, 6.66], [0.05, 50, 0.03], [20, 0, 0]]) {
    assert.equal(calculateObligationAmount(damage, share), expected, `${damage} × ${share} %`);
  }
  const mila = await createMila(0);
  const other = await createMila(0);
  const valid = { title: 'Spielzeug', damageAmount: 8, sharePercent: 25 };
  const before = localStorage.getItem(key);
  for (const invalid of [
    { title: '' }, { title: 'x'.repeat(61) }, { description: 'x'.repeat(501) },
    ...[0, -1, NaN, Infinity, 0.001, 100000, '8'].map(damageAmount => ({ damageAmount })),
    ...[0, -1, NaN, Infinity, 100.01, 0.001, '25'].map(sharePercent => ({ sharePercent })),
    { damageAmount: 0.01, sharePercent: 10 },
  ]) {
    expectCode(() => api.createObligation(mila.id, { ...valid, ...invalid }), 'invalidObligation');
  }
  assert.equal(localStorage.getItem(key), before);
  await api.createObligation(mila.id, valid);
  await api.createObligation(mila.id, { title: 'Trinkflasche', damageAmount: 5, sharePercent: 100 });
  await api.createObligation(other.id, valid);
  assert.deepEqual((await api.getObligations(mila.id)).map(o => o.openAmount).sort(), [2, 5]);
  assert.equal((await api.getObligations(other.id)).length, 1);
});

test('obligation creation settles overdue allowances before the new agreement', async () => {
  const mila = await createMila(0);
  const data = stored();
  const now = new Date();
  const lastWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7);
  data.allowances.push({ id: 'weekly', childId: mila.id, amount: 2.5, frequency: 'weekly',
    dayOfWeek: now.getDay(), isActive: true, createdAt: lastWeek.toISOString(),
    activeSince: localDate(lastWeek), lastExecuted: localDate(lastWeek) } as Allowance);
  localStorage.setItem(key, JSON.stringify(data));
  await api.createObligation(mila.id, { title: 'Flasche', damageAmount: 20, sharePercent: 100 });
  assert.equal(persistedChild(mila.id).balance, 2.5);
  assert.equal((await api.getObligations(mila.id))[0].openAmount, 20);
  assert.equal((await api.processAllowances()).processed, 0);
});

test('obligation backup round-trip retains open and completed history and rejects corrupt entries', async () => {
  const mila = await createMila(0);
  await api.createObligation(mila.id, { title: 'Flasche', damageAmount: 0.2, sharePercent: 50 });
  await api.createAllowance(mila.id, { amount: 2.5, frequency: 'weekly', dayOfWeek: new Date().getDay() });
  await api.createObligation(mila.id, { title: 'Spielzeug', damageAmount: 16, sharePercent: 50 });
  await api.createObligation(mila.id, { title: 'Buch', damageAmount: 3, sharePercent: 100 });
  const backup = createBackup();
  await api.deleteChild(mila.id);
  assert.deepEqual(stored().obligations, []);
  restoreBackup(parseBackup(JSON.stringify(backup)));
  assert.deepEqual(stored().obligations, backup.data.obligations);
  assert.deepEqual(stored().transactions, backup.data.transactions);
  for (const corrupt of [
    (b: Backup) => { b.data.obligations[1].openAmount = 8.01; },
    (b: Backup) => { b.data.obligations[0].completedAt = null; },
    (b: Backup) => { b.data.obligations[1].originalAmount = 9; },
    (b: Backup) => { b.data.obligations[1].sharePercent = 101; },
    (b: Backup) => { b.data.transactions.find(t => t.type === 'obligation_repayment')!.obligationId = 'missing'; },
    (b: Backup) => { b.data.transactions.find(t => t.type === 'obligation_repayment')!.principalChange = -0.1; },
  ]) {
    const invalid = structuredClone(backup);
    corrupt(invalid);
    expectCode(() => parseBackup(JSON.stringify(invalid)), 'corrupt');
  }
  // Verpflichtungen aus dem früheren Tilgungssatz-Modell werden jetzt mit dem vollen Taschengeld getilgt.
  const legacy = structuredClone(backup);
  for (const o of legacy.data.obligations as (Partial<Obligation> & { repaymentPercent?: number })[]) {
    delete o.damageAmount;
    delete o.sharePercent;
    o.repaymentPercent = 10;
  }
  restoreBackup(parseBackup(JSON.stringify(legacy)));
  const data = stored();
  bookAllowance(data, data.children[0], 2.5, {});
  assert.deepEqual(data.obligations.map(o => o.openAmount), [0, 5.5, 3]);
  for (const version of [1, 2]) {
    const old = structuredClone(backup);
    old.version = version;
    delete (old as Partial<Backup>).schemaVersion;
    delete (old.data as Partial<BackupData>).obligations;
    old.data.transactions = old.data.transactions.filter(t => t.type !== 'obligation_repayment');
    restoreBackup(parseBackup(JSON.stringify(old)));
    assert.deepEqual(await api.getObligations(mila.id), []);
  }
});

test('manual transactions can be edited in place; automatic ones cannot', async () => {
  const mila = await createMila(10);
  await api.updateFinancialRules(mila.id, rules({}));
  await api.addTransaction(mila.id, { amount: 5, type: 'manual', description: 'Oma' });
  await api.addTransaction(mila.id, { amount: -3, type: 'manual', description: 'Eis' });
  const [earn, spend] = (await api.getTransactions(mila.id)).filter(tx => tx.type === 'manual')
    .sort((a, b) => a.amount - b.amount).reverse();
  assert.ok(earn.createdAt && earn.updatedAt);
  const count = stored().transactions.length;

  await api.updateTransaction(mila.id, earn.id, { amount: 4.5, description: 'Opa', date: '2020-01-02' });
  const edited = stored().transactions.find(tx => tx.id === earn.id)!;
  assert.equal(stored().transactions.length, count, 'no correction transaction is created');
  assert.deepEqual([edited.amount, edited.cashChange, edited.description], [4.5, 4.5, 'Opa']);
  assert.equal(new Date(edited.date).getFullYear(), 2020);
  assert.equal(edited.createdAt, earn.createdAt);
  assert.equal(persistedChild(mila.id).balance, 11.5);
  assert.equal(stored().transactions.find(tx => tx.id === spend.id)!.balanceAfter, 11.5);

  await api.updateTransaction(mila.id, earn.id, { amount: -1, description: 'Opa', date: '2020-01-02' });
  assert.equal(persistedChild(mila.id).balance, 6);

  const initial = stored().transactions.find(tx => tx.type === 'initial')!;
  expectCode(() => api.updateTransaction(mila.id, initial.id, { amount: 1, date: '2020-01-02' }), 'transactionNotEditable');
  expectCode(() => api.updateTransaction(mila.id, earn.id, { amount: 0, date: '2020-01-02' }), 'invalidAmount');
  expectCode(() => api.updateTransaction(mila.id, earn.id, { amount: 1, date: 'gestern' }), 'invalidDate');
  expectCode(() => api.updateTransaction(mila.id, earn.id, { amount: 1, date: '2999-01-01' }), 'invalidDate');
  expectCode(() => api.updateTransaction(mila.id, 'missing', { amount: 1, date: '2020-01-02' }), 'transactionNotFound');
});

test('editing a manual transaction never overdraws the balance or touches advance-linked amounts', async () => {
  const mila = await createMila(2);
  await api.updateFinancialRules(mila.id, rules({}));
  await api.addTransaction(mila.id, { amount: 3, type: 'manual' });
  await api.addTransaction(mila.id, { amount: -5, type: 'manual' });
  const earn = stored().transactions.find(tx => tx.type === 'manual' && tx.amount === 3)!;
  const before = localStorage.getItem(key);
  expectCode(() => api.updateTransaction(mila.id, earn.id, { amount: 1, date: '2020-01-02' }), 'editWouldOverdraw');
  assert.equal(localStorage.getItem(key), before);

  await api.addTransaction(mila.id, { amount: -4, type: 'manual' });
  const linked = stored().transactions.find(tx => tx.type === 'manual' && tx.amount === -4)!;
  expectCode(() => api.updateTransaction(mila.id, linked.id, { amount: -3, date: '2020-01-02' }), 'transactionAmountLocked');
  await api.updateTransaction(mila.id, linked.id, { amount: -4, description: 'Kino', date: '2020-01-02' });
  assert.equal(stored().transactions.find(tx => tx.id === linked.id)!.description, 'Kino');
});
