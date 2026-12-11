import { DomainError } from './domain-error.ts';
import { createId } from './ids.ts';
import type {
  Child, Debt, FinancialRules, FinancialStatus, Obligation, Transaction, WalletData,
} from './types.ts';

export const DEFAULT_FINANCIAL_RULES: Readonly<FinancialRules> = Object.freeze({
  allowAdvances: false,
  maxDebt: 10,
  feeModel: 'none',
  fixedFee: 0.5,
  repaymentPercent: 10,
});

export const toCents = (amount: number): number => Math.round(amount * 100);
const money = (cents: number): number => cents / 100;
const isMoney = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)
  && value >= 0 && value <= 99999 && Math.abs(value * 100 - toCents(value)) < 1e-7;

const isPercent = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)
  && value >= 0 && value <= 100 && Math.abs(value * 100 - Math.round(value * 100)) < 1e-7;

const byCreatedAt = (a: { createdAt: string }, b: { createdAt: string }) =>
  new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();

/** Zu ersetzender Betrag = Gesamtschaden × Beteiligung des Kindes, kaufmännisch auf Cent gerundet. */
export const calculateObligationAmount = (damageAmount: number, sharePercent: number): number =>
  money(Math.round(toCents(damageAmount) * Math.round(sharePercent * 100) / 10000));

export interface ObligationInput {
  title?: unknown;
  description?: unknown;
  damageAmount?: unknown;
  sharePercent?: unknown;
}

export type ValidatedObligation = Pick<Obligation,
  'title' | 'description' | 'damageAmount' | 'sharePercent' | 'originalAmount'>;

export function validateObligation(body: ObligationInput): ValidatedObligation {
  const title = String(body.title ?? '').trim();
  const description = String(body.description ?? '').trim();
  const { damageAmount, sharePercent } = body;
  if (!title || title.length > 60 || description.length > 500
    || !isMoney(damageAmount) || damageAmount <= 0 || !isPercent(sharePercent)
    || calculateObligationAmount(damageAmount, sharePercent) <= 0) {
    throw new DomainError('invalidObligation');
  }
  return {
    title, description, damageAmount, sharePercent,
    originalAmount: calculateObligationAmount(damageAmount, sharePercent),
  };
}

/** Offene Verpflichtungen eines Kindes in Tilgungsreihenfolge (FIFO: älteste zuerst). */
export const getOpenObligations = (data: Pick<WalletData, 'obligations'>, childId: string): Obligation[] =>
  (data.obligations ?? []).filter(o => o.childId === childId && !o.completedAt && o.openAmount > 0)
    .sort(byCreatedAt);

export function validateFinancialRules(rules: Partial<FinancialRules> | null | undefined): FinancialRules {
  if (!rules || typeof rules.allowAdvances !== 'boolean'
    || !['none', 'fixed', 'interest'].includes(rules.feeModel as string)
    || !isMoney(rules.maxDebt) || (rules.allowAdvances && rules.maxDebt === 0)
    || !isMoney(rules.fixedFee)
    || typeof rules.repaymentPercent !== 'number' || !Number.isFinite(rules.repaymentPercent)
    || rules.repaymentPercent < 0 || rules.repaymentPercent > 100
    || Math.abs(rules.repaymentPercent * 100 - Math.round(rules.repaymentPercent * 100)) > 1e-7) {
    throw new DomainError('invalidFinancialRules');
  }
  return { ...DEFAULT_FINANCIAL_RULES, ...rules };
}

/** Kind mit optionalen Finanzfeldern: auch Datensätze aus älteren Versionen vor der Migration */
type FinanceChild = Pick<Child, 'balance'> & Partial<Pick<Child, 'financialRules' | 'debt'>>
  & { openObligations?: Obligation[] };

export function getFinancialStatus(
  child: FinanceChild, openObligations: Obligation[] = child.openObligations ?? [],
): FinancialStatus {
  const rules = child.financialRules ?? DEFAULT_FINANCIAL_RULES;
  // Offene Verpflichtungen sperren neue Vorschüsse, ein bestehender Vorschuss bleibt unberührt.
  const advancesBlocked = openObligations.length > 0;
  const principal = child.debt?.principal ?? Math.max(0, -child.balance);
  const fees = child.debt?.fees ?? 0;
  const totalDebt = money(toCents(principal) + toCents(fees));
  const availableBalance = Math.max(0, child.balance);
  const openingFee = totalDebt === 0 && rules.feeModel === 'fixed' ? rules.fixedFee : 0;
  return {
    availableBalance,
    principal,
    fees,
    totalDebt,
    netBalance: money(toCents(availableBalance) - toCents(totalDebt)),
    advanceActive: totalDebt > 0,
    allowAdvances: rules.allowAdvances,
    advancesBlocked,
    maxDebt: rules.maxDebt,
    feeModel: rules.feeModel,
    fixedFee: rules.feeModel === 'fixed' ? rules.fixedFee : 0,
    // 'percent': automatische Tilgung mit festem Anteil; 'full': Taschengeld tilgt, soweit es reicht
    repaymentMode: rules.feeModel === 'interest' ? 'percent' : 'full',
    repaymentPercent: rules.feeModel === 'interest' ? rules.repaymentPercent : 100,
    remainingAdvance: rules.allowAdvances && !advancesBlocked
      ? money(Math.max(0, toCents(rules.maxDebt) - toCents(totalDebt) - toCents(openingFee))) : 0,
  };
}

/**
 * Wirkung einer automatischen Taschengeldzahlung auf Guthaben und offenen Vorschuss – dieselbe
 * Rechnung wie beim Buchen, damit Vorschau (z. B. Kinderansicht) und Buchung übereinstimmen.
 */
export function previewAllowanceRepayment(
  child: FinanceChild, amount: number, openObligations: Obligation[] = child.openObligations ?? [],
) {
  const status = getFinancialStatus(child, openObligations);
  // Verpflichtungen erhalten das volle Taschengeld, älteste zuerst; erst der Rest gleicht Vorschüsse aus.
  let remaining = toCents(amount);
  const obligations: { id: string; repayment: number; after: number }[] = [];
  for (const obligation of openObligations) {
    if (remaining <= 0) break;
    const open = toCents(obligation.openAmount);
    const paid = Math.min(remaining, open);
    obligations.push({ id: obligation.id, repayment: money(paid), after: money(open - paid) });
    remaining -= paid;
  }
  const obligationRepayment = toCents(amount) - remaining;
  const repayment = Math.min(toCents(status.totalDebt),
    Math.round(remaining * Math.round(status.repaymentPercent * 100) / 10000));
  const feesRepaid = Math.min(repayment, toCents(status.fees));
  return {
    allowance: amount,
    repayment: money(repayment),
    feesRepaid: money(feesRepaid),
    principalRepaid: money(repayment - feesRepaid),
    credited: money(remaining - repayment),
    debtAfter: money(toCents(status.totalDebt) - repayment),
    obligationRepayment: money(obligationRepayment),
    obligationsAfter: money(openObligations.reduce((sum, o) => sum + toCents(o.openAmount), 0)
      - obligationRepayment),
    obligations,
  };
}

/**
 * Verlauf des aktuellen Vorschussvorgangs (seit der offene Vorschuss zuletzt bei 0 lag):
 * insgesamt vorgestreckt (Vorschüsse + Gebühren) und bereits ausgeglichen.
 */
export function getDebtProgress(transactions: Transaction[]): { borrowed: number; repaid: number } {
  const movements = transactions
    .filter((tx): tx is Transaction & { debtAfter: Debt } => !!tx.debtAfter && !!(tx.principalChange || tx.feeChange))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  let borrowed = 0;
  let repaid = 0;
  for (const tx of movements) {
    const change = toCents(tx.principalChange ?? 0) + toCents(tx.feeChange ?? 0);
    const debtBefore = toCents(tx.debtAfter.principal) + toCents(tx.debtAfter.fees) - change;
    if (debtBefore <= 0) {
      borrowed = 0;
      repaid = 0;
    }
    if (change > 0) borrowed += change;
    else repaid -= change;
  }
  return { borrowed: money(borrowed), repaid: money(repaid) };
}

/** Status of the current debt episode: total = open + repaid (fees included). */
export function getRepaymentProgress(child: FinanceChild, transactions: Transaction[]) {
  const open = getFinancialStatus(child).totalDebt;
  if (open <= 0) return { open: 0, repaid: 0, total: 0, percent: 0 };
  const { repaid } = getDebtProgress(transactions);
  const total = toCents(open) + toCents(repaid);
  return { open, repaid, total: money(total), percent: Math.floor(toCents(repaid) / total * 100) };
}

/** Every movement records its cash effect and the two debt components separately. */
export type BookingDetails = Partial<Omit<Transaction, 'id' | 'childId' | 'amount' | 'type'>>
  & { type?: Transaction['type'] };

export type FinanceBooking = BookingDetails & Pick<Transaction, 'amount' | 'type'>;

export function bookFinanceTransaction(data: Pick<WalletData, 'transactions'>, child: Child, {
  amount, type, date = new Date().toISOString(), groupId = createId('group'),
  principalChange = 0, feeChange = 0, cashChange = amount, ...details
}: FinanceBooking): Transaction {
  const createdAt = new Date().toISOString();
  const tx: Transaction = {
    ...details, id: createId('txn'), childId: child.id, type, amount,
    description: details.description ?? '', date, groupId, cashChange, principalChange, feeChange,
    createdAt, updatedAt: createdAt,
  };
  child.balance = money(toCents(child.balance) + toCents(cashChange));
  child.debt.principal = money(toCents(child.debt.principal) + toCents(principalChange));
  child.debt.fees = money(toCents(child.debt.fees) + toCents(feeChange));
  tx.balanceAfter = child.balance;
  tx.debtAfter = { ...child.debt };
  data.transactions.push(tx);
  return tx;
}

/** Nur manuell erfasste Einnahmen und Ausgaben sind nachträglich bearbeitbar. */
export const isEditableTransaction = (tx: Transaction | null | undefined): tx is Transaction =>
  tx?.type === 'manual' && !tx.migration;

/** Eine Ausgabe, die einen Vorschuss ausgelöst hat, teilt ihre groupId mit den Vorschuss-Buchungen. */
export const hasLinkedTransactions = (data: Pick<WalletData, 'transactions'>, tx: Transaction): boolean =>
  !!tx.groupId && data.transactions.some(other => other.id !== tx.id && other.groupId === tx.groupId);

/**
 * Manuelle Buchung korrigieren: dieselbe Buchung wird aktualisiert, es entsteht keine Korrekturbuchung.
 * Eine Betragsänderung verschiebt Guthaben und Zwischenstände (balanceAfter) aller späteren Buchungen
 * des Kindes um die Differenz; sie ist nur zulässig, wenn kein Stand dadurch negativ wird.
 */
export function editManualTransaction(
  data: Pick<WalletData, 'transactions'>, child: Child, transactionId: string,
  { amount, description, date }: Pick<Transaction, 'amount' | 'description' | 'date'>,
): Transaction {
  const index = data.transactions.findIndex(tx => tx.id === transactionId && tx.childId === child.id);
  if (index < 0) throw new DomainError('transactionNotFound');
  const tx = data.transactions[index];
  if (!isEditableTransaction(tx)) throw new DomainError('transactionNotEditable');

  const delta = toCents(amount) - toCents(tx.amount);
  if (delta !== 0) {
    if (hasLinkedTransactions(data, tx)) throw new DomainError('transactionAmountLocked');
    const later = data.transactions.slice(index + 1).filter(other => other.childId === child.id && other.balanceAfter != null);
    if (toCents(child.balance) + delta < 0
      || [tx, ...later].some(other => other.balanceAfter != null && toCents(other.balanceAfter) + delta < 0)) {
      throw new DomainError('editWouldOverdraw');
    }
    child.balance = money(toCents(child.balance) + delta);
    for (const other of [tx, ...later]) {
      if (other.balanceAfter != null) other.balanceAfter = money(toCents(other.balanceAfter) + delta);
    }
    tx.amount = amount;
    tx.cashChange = amount;
  }
  tx.description = description;
  tx.createdAt ??= tx.date;
  tx.date = date;
  tx.updatedAt = new Date().toISOString();
  return tx;
}

/** Ergänzt Finanzregeln und Vorschuss bei Kindern aus älteren Versionen. @returns true bei Änderung */
export function migrateChildFinance(
  data: Pick<WalletData, 'transactions'>,
  child: Omit<Child, 'financialRules' | 'debt'> & Partial<Pick<Child, 'financialRules' | 'debt'>>,
): boolean {
  let changed = false;
  if (!child.financialRules) {
    child.financialRules = { ...DEFAULT_FINANCIAL_RULES };
    changed = true;
  }
  if (!child.debt) {
    child.debt = { principal: 0, fees: 0 };
    if (child.balance < 0) {
      const amount = money(-toCents(child.balance));
      bookFinanceTransaction(data, child as Child, {
        amount, type: 'advance', principalChange: amount, groupId: createId('advance'),
        migration: 'legacy_negative_balance',
      });
    }
    changed = true;
  }
  return changed;
}

export function bookExpense(
  data: Pick<WalletData, 'transactions' | 'obligations'>, child: Child, amount: number, details: BookingDetails = {},
): Transaction {
  const cents = toCents(amount);
  const shortfall = Math.max(0, cents - toCents(child.balance));
  const status = getFinancialStatus(child);
  const rules = child.financialRules;
  const fee = shortfall > 0 && !status.advanceActive && rules.feeModel === 'fixed'
    ? toCents(rules.fixedFee) : 0;
  if (shortfall > 0) {
    if (!rules.allowAdvances) throw new DomainError('advancesDisabled');
    if (getOpenObligations(data, child.id).length > 0) throw new DomainError('advancesBlockedByObligations');
    if (toCents(status.totalDebt) + shortfall + fee > toCents(rules.maxDebt)) {
      throw new DomainError('debtLimitExceeded');
    }
  }
  const groupId = createId(shortfall > 0 ? 'advance' : 'group');
  const date = new Date().toISOString();
  if (shortfall > 0) {
    bookFinanceTransaction(data, child, {
      amount: money(shortfall), type: 'advance', principalChange: money(shortfall), groupId, date,
    });
  }
  if (fee > 0) {
    bookFinanceTransaction(data, child, {
      amount: -money(fee), type: 'loan_fee', cashChange: 0, feeChange: money(fee), groupId, date,
    });
  }
  // Aufrufer geben den Buchungstyp in details mit (z. B. 'manual', 'goal_purchase')
  return bookFinanceTransaction(data, child, { ...details, amount: -money(cents), groupId, date } as FinanceBooking);
}

export function bookRepayment(
  data: Pick<WalletData, 'transactions'>, child: Child, amount: number, details: BookingDetails = {},
): Transaction {
  const cents = toCents(amount);
  const status = getFinancialStatus(child);
  if (cents <= 0 || cents > toCents(child.balance) || cents > toCents(status.totalDebt)) {
    throw new DomainError('invalidRepayment');
  }
  const fees = Math.min(cents, toCents(child.debt.fees));
  return bookFinanceTransaction(data, child, {
    ...details, type: 'debt_repayment', amount: -money(cents),
    feeChange: -money(fees), principalChange: -money(cents - fees),
  });
}

export function bookAllowance(
  data: Pick<WalletData, 'transactions' | 'obligations'>, child: Child, amount: number, details: BookingDetails,
): Transaction {
  const openObligations = getOpenObligations(data, child.id);
  const status = getFinancialStatus(child, openObligations);
  const { repayment, obligations } = previewAllowanceRepayment(child, amount, openObligations);
  const transaction = bookFinanceTransaction(data, child, { ...details, amount, type: 'allowance' });
  for (const { id, repayment: paid, after } of obligations) {
    const obligation = openObligations.find(o => o.id === id)!;
    obligation.openAmount = after;
    if (after === 0) obligation.completedAt = transaction.date;
    bookFinanceTransaction(data, child, {
      type: 'obligation_repayment', amount: -paid,
      obligationId: obligation.id, obligationTitle: obligation.title, obligationAfter: after,
      groupId: transaction.groupId, date: transaction.date, sourceTransactionId: transaction.id,
    });
  }
  if (repayment > 0) {
    bookRepayment(data, child, repayment, {
      groupId: transaction.groupId, date: transaction.date, sourceTransactionId: transaction.id,
      repaymentPercent: status.repaymentPercent,
    });
  }
  return transaction;
}

// Financing transfers are neither earned income nor consumption.
export function isFinancingTransfer(tx: Pick<Transaction, 'type'>): boolean {
  return tx.type === 'advance' || tx.type === 'debt_repayment';
}
