// api-local.ts – Vollständige lokale Datenschicht (localStorage + Web Crypto)
// Kein Server, kein Netzwerk – alle Daten liegen auf dem Gerät.
// Gespeichert werden nur sprachneutrale Daten; Fehler tragen i18n-Codes (DomainError).

import { DomainError } from '../domain/domain-error.ts';
import { createId } from '../domain/ids.ts';
import { CURRENT_SCHEMA_VERSION, migrateToLatest } from '../../migrations/index.ts';
import {
  DEFAULT_FINANCIAL_RULES, validateFinancialRules, migrateChildFinance,
  getFinancialStatus, bookFinanceTransaction, bookExpense, bookRepayment, bookAllowance, toCents,
  editManualTransaction, validateObligation, getOpenObligations,
} from '../domain/finance.ts';
import type { BookingDetails, ObligationInput } from '../domain/finance.ts';
import type {
  Allowance, AllowanceFrequency, AppSettings, Child, ChildState, ChildWithStatus, FinancialRules,
  Goal, LocalDate, Obligation, StoredSettings, Transaction, WalletData,
} from '../domain/types.ts';

// ── Eingaben aus Formularen (Werte noch ungeprüft) ──────────────────────────

export interface AllowanceInput {
  amount: unknown;
  frequency: unknown;
  dayOfWeek?: unknown;
  dayOfMonth?: unknown;
  isActive?: unknown;
}

export interface ChildInput {
  name: unknown;
  avatar?: string;
  colorPaletteIndex?: unknown;
  balance?: unknown;
  allowance?: { amount: unknown; dayOfWeek?: unknown };
}

export interface TransactionInput {
  amount: unknown;
  type?: unknown;
  description?: string;
  date?: unknown;
}

export interface GoalInput {
  name?: unknown;
  targetAmount?: unknown;
  initialSaved?: unknown;
  icon?: string;
  purchaseGoal?: boolean;
  purchasePrice?: unknown;
  markPurchased?: boolean;
}

export interface SettingsInput {
  currency?: string;
  newPin?: string;
  currentPin?: string;
}

export type WalletDataListener = (children: Child[], currency: string) => void;

const STORAGE_KEY = 'kidswallet-data';
const walletDataListeners = new Set<WalletDataListener>();

export function onWalletDataSaved(listener: WalletDataListener): () => boolean {
  walletDataListeners.add(listener);
  return () => walletDataListeners.delete(listener);
}

// SHA-256 von '1234' – frühere Standard-PIN. Neue Installationen starten ohne PIN (adminPinHash: null).
const LEGACY_DEFAULT_PIN_HASH = '03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4';

function defaultData(): WalletData {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    children: [],
    allowances: [],
    transactions: [],
    goals: [],
    obligations: [],
    settings: {
      currency: '€',
      adminPinHash: null,
      pinConfigured: true,
    },
  };
}

function childWithStatus(data: WalletData, child: Child): ChildWithStatus {
  const openObligations = getOpenObligations(data, child.id);
  return { ...child, openObligations, financialStatus: getFinancialStatus(child, openObligations) };
}

function loadData(): WalletData {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return defaultData();

  // Vorhandene Daten werden nie verworfen: Ist der Stand unlesbar oder schlägt die Migration fehl,
  // bleibt localStorage unangetastet und jede Datenoperation bricht mit dataMigrationFailed ab.
  let data: WalletData;
  let migrated: boolean;
  try {
    const result = migrateToLatest<WalletData>(JSON.parse(raw));
    data = result.data;
    migrated = result.migrated;
    if (migrated) console.info(`KidsWallet-Daten von Schema ${result.fromVersion} auf ${result.toVersion} migriert`);
  } catch (err) {
    console.error('Daten konnten nicht auf die aktuelle Schema-Version migriert werden:', err);
    throw new DomainError('dataMigrationFailed');
  }

  // Finanzregeln und Vorschuss für Kinder aus älteren Versionen ergänzen (idempotent)
  for (const child of data.children) {
    if (migrateChildFinance(data, child)) migrated = true;
  }
  if (migrated) saveData(data);
  return data;
}

/**
 * Bestandsinstallation mit der früheren Standard-PIN 1234, deren Inhaber noch nicht
 * entschieden hat, ob der PIN-Schutz genutzt werden soll. Wer die PIN bereits selbst
 * geändert hat, hat sich bewusst für den Schutz entschieden und wird nicht gefragt.
 */
function isPinMigrationPending(settings: StoredSettings): boolean {
  return settings.adminPinHash === LEGACY_DEFAULT_PIN_HASH && settings.pinConfigured !== true;
}

function validateNewPin(pin: unknown): string {
  const value = String(pin ?? '').trim();
  if (!/^\d{4,12}$/.test(value)) throw new DomainError('pinLength');
  return value;
}

function saveData(data: WalletData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  for (const listener of walletDataListeners) {
    listener(data.children, data.settings.currency);
  }
}

// SHA-256 via Web Crypto API → Hex-String
async function hashPin(pin: unknown): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(pin)));
  return Array.from(new Uint8Array(buf))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

function sanitize(str: unknown): string {
  return String(str).trim().replace(/[<>&"']/g, '');
}

function validateChild(body: ChildInput): void {
  const name = String(body.name ?? '').trim();
  if (!name) throw new DomainError('nameMissing');
  if (name.length > 50) throw new DomainError('nameTooLong', { max: 50 });
  const idx = Number(body.colorPaletteIndex ?? 0);
  if (!Number.isInteger(idx) || idx < 0 || idx > 7) throw new DomainError('invalidColor');
  if (body.balance !== undefined) {
    const b = Number(body.balance);
    if (isNaN(b) || b < 0 || b > 99999) throw new DomainError('invalidStartBalance');
  }
}

function validateAllowance(body: AllowanceInput): asserts body is AllowanceInput & { frequency: AllowanceFrequency } {
  const amount = Number(body.amount);
  if (isNaN(amount) || amount <= 0 || amount > 9999.99) throw new DomainError('invalidAmountRange');
  if (!['weekly', 'monthly'].includes(body.frequency as string)) throw new DomainError('invalidFrequency');
  if (body.frequency === 'weekly') {
    const d = Number(body.dayOfWeek);
    if (!Number.isInteger(d) || d < 0 || d > 6) throw new DomainError('invalidWeekday');
  }
  if (body.frequency === 'monthly') {
    const d = Number(body.dayOfMonth);
    if (!Number.isInteger(d) || d < 1 || d > 28) throw new DomainError('invalidDay');
  }
}

function validateGoal(body: GoalInput): void {
  const name = String(body.name ?? '').trim();
  if (!name) throw new DomainError('nameMissing');
  if (name.length > 60) throw new DomainError('nameTooLong', { max: 60 });
  const target = Number(body.targetAmount);
  if (isNaN(target) || target <= 0 || target > 99999) throw new DomainError('invalidTarget');
}

// Lokales Datum als "YYYY-MM-DD" (nicht UTC, damit Zahltage zur Ortszeit passen)
function localDateStr(d: Date): LocalDate {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function parseLocalDate(s: string): Date {
  const [y, m, d] = s.slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d);
}

function resolveEditedDate(input: unknown, originalIso: string): string {
  const value = String(input ?? '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || localDateStr(parseLocalDate(value)) !== value) {
    throw new DomainError('invalidDate');
  }
  const now = new Date();
  const original = new Date(originalIso);
  const hasOriginal = !Number.isNaN(original.getTime());
  if (hasOriginal && localDateStr(original) === value) return originalIso;
  if (value > localDateStr(now)) throw new DomainError('invalidDate');
  const day = parseLocalDate(value);
  if (hasOriginal) {
    day.setHours(original.getHours(), original.getMinutes(), original.getSeconds(), original.getMilliseconds());
  } else {
    day.setHours(12);
  }
  return (day > now ? now : day).toISOString();
}

function addDays(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}

/**
 * Regeln aus älteren Versionen haben kein Anlagedatum. Wurden sie noch nie
 * ausgezahlt, ist der früheste mögliche Beginn der Tag, an dem das Kind angelegt
 * wurde (bzw. dessen erste Buchung) – ab dort werden verpasste Zahltage nachgeholt.
 * @returns {boolean} true, wenn die Regel geändert wurde
 */
function migrateLegacyAllowance(data: WalletData, a: Allowance, now: Date): boolean {
  if (a.createdAt) return false;
  const child = data.children.find(c => c.id === a.childId);
  const firstTx = data.transactions
    .filter(t => t.childId === a.childId)
    .map(t => t.date)
    .sort()[0];
  const since = child?.createdAt ?? firstTx ?? addDays(now, -1).toISOString();
  a.createdAt = since;
  if (!a.lastExecuted) a.activeSince = localDateStr(new Date(since));
  return true;
}

/**
 * Bucht alle fälligen Taschengeld-Zahlungen – auch verpasste Zahltage, an denen
 * die App nicht geöffnet wurde. Geprüft wird jeder Tag nach dem letzten
 * Abrechnungsstand (lastExecuted bzw. Aktivierungsdatum) bis einschließlich heute.
 * @returns {{ booked: number, dirty: boolean }} Anzahl gebuchter Zahlungen / Daten geändert
 */
function runProcessAllowances(data: WalletData, now = new Date()): { booked: number; dirty: boolean } {
  const today     = localDateStr(now);
  let booked = 0;
  let dirty  = false;
  const due: { a: Allowance; dateStr: LocalDate; details: BookingDetails }[] = [];

  for (const a of data.allowances) {
    if (migrateLegacyAllowance(data, a, now)) dirty = true;
    if (!a.isActive) continue;

    // Letzter bereits abgerechneter Tag (exklusiver Startpunkt)
    const bounds: string[] = [];
    if (a.lastExecuted) bounds.push(a.lastExecuted.slice(0, 10));
    if (a.activeSince)  bounds.push(localDateStr(addDays(parseLocalDate(a.activeSince), -1)));
    const start = bounds.sort().at(-1)!;

    for (let d = addDays(parseLocalDate(start), 1); localDateStr(d) <= today; d = addDays(d, 1)) {
      const isDue =
        (a.frequency === 'weekly'  && a.dayOfWeek  === d.getDay())  ||
        (a.frequency === 'monthly' && a.dayOfMonth === d.getDate());
      if (!isDue) continue;

      const dateStr = localDateStr(d);
      due.push({ a, dateStr, details: {
        // Sprachneutral: die Anzeige („Taschengeld (Mo)“) entsteht erst beim Rendern
        description: '',
        schedule: a.frequency === 'weekly'
          ? { frequency: 'weekly', dayOfWeek: a.dayOfWeek }
          : { frequency: 'monthly', dayOfMonth: a.dayOfMonth },
        date: dateStr === today
          ? now.toISOString()
          : new Date(d.getFullYear(), d.getMonth(), d.getDate(), 8).toISOString(),
      } });
    }
  }
  due.sort((x, y) => x.dateStr.localeCompare(y.dateStr) || x.a.id.localeCompare(y.a.id));
  for (const { a, dateStr, details } of due) {
    const child = data.children.find(c => c.id === a.childId);
    if (!child) throw new DomainError('childNotFound');
    bookAllowance(data, child, a.amount, { ...details, allowanceId: a.id });
    a.lastExecuted = dateStr;
    booked++;
    dirty = true;
  }
  return { booked, dirty };
}

// ── Öffentliche API ────────────────────────────────────────────────────────────

export interface TransactionResult {
  transaction: Transaction;
  newBalance: number;
  child: ChildWithStatus;
}

export const api = {

  // Gesamter State (Kinder + aktive Ziele + Einstellungen ohne PIN-Hash)
  getState(): Promise<{ children: ChildState[]; settings: AppSettings }> {
    const data = loadData();
    const activeGoalsByChild: Record<string, Goal[]> = {};
    for (const g of data.goals) {
      if (!g.completedAt && !g.purchasedAt) {
        (activeGoalsByChild[g.childId] ??= []).push(g);
      }
    }
    return Promise.resolve({
      children: data.children.map(c => ({
        ...childWithStatus(data, c),
        goals: (activeGoalsByChild[c.id] ?? []).map(g => ({
          id: g.id,
          name: g.name,
          icon: g.icon,
          savedAmount: g.savedAmount,
          targetAmount: g.targetAmount,
        })),
      })),
      settings: {
        currency: data.settings.currency,
        pinEnabled: !!data.settings.adminPinHash,
        pinMigrationPending: isPinMigrationPending(data.settings),
      },
    });
  },

  // Admin-PIN überprüfen
  async verifyPin(pin: string): Promise<{ valid: boolean }> {
    if (!pin) throw new DomainError('pinMissing');
    const data = loadData();
    if (!data.settings.adminPinHash) return { valid: false };
    const hash = await hashPin(pin);
    return { valid: hash === data.settings.adminPinHash };
  },

  // ── PIN-Schutz (optional) ─────────────────────────────────────────────────

  getSecurity() {
    const { settings } = loadData();
    return Promise.resolve({
      pinEnabled: !!settings.adminPinHash,
      pinMigrationPending: isPinMigrationPending(settings),
    });
  },

  /** PIN-Schutz mit neuer PIN aktivieren – ein bestehender Schutz wird nur über „PIN ändern“ geändert */
  async enablePin(newPin: string): Promise<{ pinEnabled: true }> {
    const data = loadData();
    if (data.settings.adminPinHash && !isPinMigrationPending(data.settings)) {
      throw new DomainError('pinAlreadyEnabled');
    }
    const pin = validateNewPin(newPin);
    data.settings.adminPinHash = await hashPin(pin);
    data.settings.pinConfigured = true;
    saveData(data);
    return { pinEnabled: true };
  },

  /** PIN-Schutz abschalten – erfordert die aktuelle PIN (außer bei der Erstentscheidung nach dem Update) */
  async disablePin(currentPin?: string | null): Promise<{ pinEnabled: false }> {
    const data = loadData();
    if (data.settings.adminPinHash && !isPinMigrationPending(data.settings)) {
      if (!currentPin) throw new DomainError('currentPinMissing');
      if (await hashPin(String(currentPin).trim()) !== data.settings.adminPinHash) {
        throw new DomainError('currentPinWrong');
      }
    }
    data.settings.adminPinHash = null;
    data.settings.pinConfigured = true;
    saveData(data);
    return { pinEnabled: false };
  },

  // ── Kinder ────────────────────────────────────────────────────────────────

  getChildren() {
    const data = loadData();
    return Promise.resolve(data.children.map(c => childWithStatus(data, c)));
  },

  createChild(body: ChildInput): Promise<Child> {
    validateChild(body);
    const data = loadData();
    const initialBalance = body.balance !== undefined ? +(Number(body.balance).toFixed(2)) : 0;

    const child: Child = {
      id: createId('child'),
      name: sanitize(body.name),
      avatar: sanitize(body.avatar || '😊'),
      colorPaletteIndex: Number(body.colorPaletteIndex ?? 0),
      balance: initialBalance,
      createdAt: new Date().toISOString(),
      financialRules: { ...DEFAULT_FINANCIAL_RULES },
      debt: { principal: 0, fees: 0 },
    };
    data.children.push(child);

    if (initialBalance > 0) {
      data.transactions.push({
        id: createId('txn'),
        childId: child.id,
        amount: initialBalance,
        type: 'initial',
        description: '',
        date: new Date().toISOString(),
      });
    }

    // Optionales Taschengeld direkt beim Anlegen einrichten
    if (body.allowance && Number(body.allowance.amount) > 0) {
      try {
        const aBody = {
          amount: +(Number(body.allowance.amount).toFixed(2)),
          frequency: 'weekly' as const,
          dayOfWeek: Number(body.allowance.dayOfWeek ?? 6),
          dayOfMonth: null,
        };
        validateAllowance(aBody);
        data.allowances.push({
          id: createId('allowance'),
          childId: child.id,
          ...aBody,
          lastExecuted: null,
          activeSince: localDateStr(new Date()),
          createdAt: new Date().toISOString(),
          isActive: true,
        });
      } catch (_) { /* Ungültige Taschengeld-Daten ignorieren – Kind wurde bereits angelegt */ }
    }

    // Ist heute bereits Zahltag, wird sofort gebucht – nicht erst beim nächsten App-Start
    runProcessAllowances(data);
    saveData(data);
    return Promise.resolve(child);
  },

  updateChild(id: string, body: ChildInput): Promise<Child> {
    validateChild(body);
    const data = loadData();
    const child = data.children.find(c => c.id === id);
    if (!child) throw new DomainError('childNotFound');

    child.name = sanitize(body.name);
    child.avatar = sanitize(body.avatar || child.avatar);
    child.colorPaletteIndex = Number(body.colorPaletteIndex ?? child.colorPaletteIndex);

    saveData(data);
    return Promise.resolve(child);
  },

  deleteChild(id: string): Promise<{ success: true }> {
    const data = loadData();
    const idx = data.children.findIndex(c => c.id === id);
    if (idx === -1) throw new DomainError('childNotFound');

    data.children.splice(idx, 1);
    data.allowances   = data.allowances.filter(a => a.childId !== id);
    data.transactions = data.transactions.filter(t => t.childId !== id);
    data.goals        = data.goals.filter(g => g.childId !== id);
    data.obligations  = data.obligations.filter(o => o.childId !== id);

    saveData(data);
    return Promise.resolve({ success: true });
  },

  // ── Transaktionen ──────────────────────────────────────────────────────────

  getObligations(childId: string): Promise<Obligation[]> {
    const data = loadData();
    if (!data.children.some(c => c.id === childId)) throw new DomainError('childNotFound');
    return Promise.resolve(data.obligations.filter(o => o.childId === childId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
  },

  createObligation(childId: string, body: ObligationInput): Promise<Obligation> {
    const validated = validateObligation(body);
    const data = loadData();
    if (!data.children.some(c => c.id === childId)) throw new DomainError('childNotFound');
    // Verpasste Zahltage gehören noch zum Zustand vor der neuen Vereinbarung.
    runProcessAllowances(data);
    const obligation: Obligation = {
      ...validated, id: createId('obligation'), childId,
      openAmount: validated.originalAmount, createdAt: new Date().toISOString(), completedAt: null,
    };
    data.obligations.push(obligation);
    saveData(data);
    return Promise.resolve(obligation);
  },

  updateFinancialRules(childId: string, rules: Partial<FinancialRules>): Promise<ChildWithStatus> {
    const validated = validateFinancialRules(rules);
    const data = loadData();
    const child = data.children.find(c => c.id === childId);
    if (!child) throw new DomainError('childNotFound');
    runProcessAllowances(data);
    if (getFinancialStatus(child).advanceActive) {
      throw new DomainError('advanceRulesLocked');
    }
    child.financialRules = validated;
    saveData(data);
    return Promise.resolve(childWithStatus(data, child));
  },

  repayDebt(childId: string, body: { amount: unknown }): Promise<{ transaction: Transaction; child: ChildWithStatus }> {
    const amount = Number(body.amount);
    if (!Number.isFinite(amount) || amount <= 0 || Math.abs(amount * 100 - toCents(amount)) > 1e-7) {
      throw new DomainError('invalidRepayment');
    }
    const data = loadData();
    const child = data.children.find(c => c.id === childId);
    if (!child) throw new DomainError('childNotFound');
    runProcessAllowances(data);
    const transaction = bookRepayment(data, child, amount);
    saveData(data);
    return Promise.resolve({ transaction, child: childWithStatus(data, child) });
  },

  getTransactions(childId: string): Promise<Transaction[]> {
    const data = loadData();
    if (!data.children.find(c => c.id === childId)) throw new DomainError('childNotFound');
    const txs = data.transactions
      .filter(t => t.childId === childId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return Promise.resolve(txs);
  },

  addTransaction(childId: string, body: TransactionInput): Promise<TransactionResult> {
    const data = loadData();
    const child = data.children.find(c => c.id === childId);
    if (!child) throw new DomainError('childNotFound');

    const amount = Number(body.amount);
    if (!Number.isFinite(amount) || toCents(amount) === 0
      || Math.abs(amount * 100 - toCents(amount)) > 1e-7) throw new DomainError('invalidAmount');
    if (Math.abs(amount) > 9999.99) throw new DomainError('amountTooLarge');

    const validTypes = ['manual', 'goal_allocation'] as const;
    const type        = validTypes.includes(body.type as typeof validTypes[number])
      ? body.type as typeof validTypes[number] : 'manual';
    const description = sanitize(body.description || '').slice(0, 100);

    runProcessAllowances(data);
    const tx = amount < 0
      ? bookExpense(data, child, -amount, { type, description })
      : bookFinanceTransaction(data, child, { amount, type, description });

    saveData(data);
    return Promise.resolve({
      transaction: tx, newBalance: child.balance,
      child: childWithStatus(data, child),
    });
  },

  // Datum einer bearbeiteten Buchung: 'YYYY-MM-DD' (Ortszeit) behält die Uhrzeit der Buchung,
  // der Tag der Buchung selbst bleibt unverändert. Zukünftige Tage sind nicht erlaubt.
  updateTransaction(childId: string, transactionId: string, body: TransactionInput): Promise<TransactionResult> {
    const data = loadData();
    const child = data.children.find(c => c.id === childId);
    if (!child) throw new DomainError('childNotFound');

    const amount = Number(body.amount);
    if (!Number.isFinite(amount) || toCents(amount) === 0
      || Math.abs(amount * 100 - toCents(amount)) > 1e-7) throw new DomainError('invalidAmount');
    if (Math.abs(amount) > 9999.99) throw new DomainError('amountTooLarge');

    const existing = data.transactions.find(t => t.id === transactionId && t.childId === childId);
    if (!existing) throw new DomainError('transactionNotFound');
    const date = resolveEditedDate(body.date, existing.date);

    runProcessAllowances(data);
    const tx = editManualTransaction(data, child, transactionId, {
      amount, date, description: sanitize(body.description || '').slice(0, 100),
    });

    saveData(data);
    return Promise.resolve({
      transaction: tx, newBalance: child.balance,
      child: childWithStatus(data, child),
    });
  },

  // ── Taschengeld-Regeln ─────────────────────────────────────────────────────

  getAllowances(childId: string): Promise<Allowance[]> {
    const data = loadData();
    if (!data.children.find(c => c.id === childId)) throw new DomainError('childNotFound');
    return Promise.resolve(data.allowances.filter(a => a.childId === childId));
  },

  createAllowance(childId: string, body: AllowanceInput): Promise<Allowance> {
    validateAllowance(body);
    const data = loadData();
    if (!data.children.find(c => c.id === childId)) throw new DomainError('childNotFound');

    const allowance: Allowance = {
      id: createId('allowance'),
      childId,
      amount: +(Number(body.amount).toFixed(2)),
      frequency: body.frequency,
      dayOfWeek:  body.frequency === 'weekly'  ? Number(body.dayOfWeek)  : null,
      dayOfMonth: body.frequency === 'monthly' ? Number(body.dayOfMonth) : null,
      lastExecuted: null,
      activeSince: localDateStr(new Date()),
      createdAt: new Date().toISOString(),
      isActive: true,
    };
    data.allowances.push(allowance);
    runProcessAllowances(data);
    saveData(data);
    return Promise.resolve(allowance);
  },

  updateAllowance(id: string, body: AllowanceInput): Promise<Allowance> {
    validateAllowance(body);
    const data = loadData();
    const allowance = data.allowances.find(a => a.id === id);
    if (!allowance) throw new DomainError('ruleNotFound');

    allowance.amount    = +(Number(body.amount).toFixed(2));
    allowance.frequency = body.frequency;
    allowance.dayOfWeek  = body.frequency === 'weekly'  ? Number(body.dayOfWeek)  : null;
    allowance.dayOfMonth = body.frequency === 'monthly' ? Number(body.dayOfMonth) : null;
    if (body.isActive !== undefined) {
      const isActive = Boolean(body.isActive);
      // Bei Reaktivierung keine Zahlungen für die inaktive Zeit nachholen
      if (isActive && !allowance.isActive) allowance.activeSince = localDateStr(new Date());
      allowance.isActive = isActive;
    }

    runProcessAllowances(data);
    saveData(data);
    return Promise.resolve(allowance);
  },

  deleteAllowance(id: string): Promise<{ success: true }> {
    const data = loadData();
    const idx = data.allowances.findIndex(a => a.id === id);
    if (idx === -1) throw new DomainError('ruleNotFound');
    data.allowances.splice(idx, 1);
    saveData(data);
    return Promise.resolve({ success: true });
  },

  processAllowances(): Promise<{ processed: number; changed: boolean }> {
    const data = loadData();
    const { booked, dirty } = runProcessAllowances(data);
    if (dirty) saveData(data);
    return Promise.resolve({ processed: booked, changed: booked > 0 });
  },

  // ── Sparziele ──────────────────────────────────────────────────────────────

  getGoals(childId: string): Promise<Goal[]> {
    const data = loadData();
    if (!data.children.find(c => c.id === childId)) throw new DomainError('childNotFound');
    return Promise.resolve(data.goals.filter(g => g.childId === childId));
  },

  createGoal(childId: string, body: GoalInput): Promise<Goal> {
    validateGoal(body);
    const data = loadData();
    if (!data.children.find(c => c.id === childId)) throw new DomainError('childNotFound');

    const goal: Goal = {
      id: createId('goal'),
      childId,
      name: sanitize(body.name),
      targetAmount: +(Number(body.targetAmount).toFixed(2)),
      savedAmount:  +(Number(body.initialSaved ?? 0).toFixed(2)),
      initialSaved: +(Number(body.initialSaved ?? 0).toFixed(2)),
      icon: sanitize(body.icon || '🎯'),
      createdAt:   new Date().toISOString(),
      completedAt: null,
      purchasedAt: null,
    };
    data.goals.push(goal);
    saveData(data);
    return Promise.resolve(goal);
  },

  updateGoal(id: string, body: GoalInput): Promise<{ goal: Goal; newBalance: number | undefined; child: ChildWithStatus | null }> {
    const data = loadData();
    const goal = data.goals.find(g => g.id === id);
    if (!goal) throw new DomainError('goalNotFound');

    // Ziel kaufen – zum tatsächlichen Preis (Angebot/Preiserhöhung); Deckung inkl. Vorschuss prüft bookExpense
    if (body.purchaseGoal) {
      const child = data.children.find(c => c.id === goal.childId);
      if (!child) throw new DomainError('childNotFound');
      const price = body.purchasePrice === undefined ? goal.targetAmount : Number(body.purchasePrice);
      if (!Number.isFinite(price) || price <= 0 || price > 99999
        || Math.abs(price * 100 - toCents(price)) > 1e-7) throw new DomainError('invalidAmount');
      runProcessAllowances(data);

      bookExpense(data, child, price, {
        type: 'goal_purchase',
        // Nur der Zielname; „Gekauft: …“ wird beim Anzeigen übersetzt
        description: goal.name,
        ...(toCents(price) !== toCents(goal.targetAmount) ? { plannedAmount: goal.targetAmount } : {}),
      });
      goal.purchasePrice = +price.toFixed(2);
      goal.completedAt = new Date().toISOString();
      goal.purchasedAt = new Date().toISOString();
    }

    if (body.markPurchased) {
      goal.purchasedAt = new Date().toISOString();
    }

    if (body.name !== undefined) {
      const name = String(body.name).trim();
      if (!name || name.length > 60) throw new DomainError('invalidName');
      goal.name = sanitize(name);
    }
    if (body.targetAmount !== undefined) {
      const t = Number(body.targetAmount);
      if (isNaN(t) || t <= 0 || t > 99999) throw new DomainError('invalidTarget');
      goal.targetAmount = +t.toFixed(2);
    }
    if (body.icon !== undefined) goal.icon = sanitize(body.icon);

    saveData(data);
    const child = data.children.find(c => c.id === goal.childId);
    return Promise.resolve({
      goal, newBalance: child?.balance,
      child: child ? childWithStatus(data, child) : null,
    });
  },

  deleteGoal(id: string): Promise<{ success: true }> {
    const data = loadData();
    const idx = data.goals.findIndex(g => g.id === id);
    if (idx === -1) throw new DomainError('goalNotFound');
    data.goals.splice(idx, 1);
    saveData(data);
    return Promise.resolve({ success: true });
  },

  // ── Einstellungen ──────────────────────────────────────────────────────────

  async updateSettings(body: SettingsInput): Promise<{ currency: string }> {
    const data = loadData();
    const { currency, newPin, currentPin } = body;

    if (currency) {
      const c = sanitize(currency);
      if (c.length < 1 || c.length > 3) throw new DomainError('invalidCurrency');
      data.settings.currency = c;
    }

    if (newPin) {
      if (!data.settings.adminPinHash) throw new DomainError('pinNotEnabled');
      if (!currentPin) throw new DomainError('currentPinMissing');
      const currentHash = await hashPin(currentPin);
      if (currentHash !== data.settings.adminPinHash) throw new DomainError('currentPinWrong');
      data.settings.adminPinHash = await hashPin(validateNewPin(newPin));
      data.settings.pinConfigured = true;
    }

    saveData(data);
    return { currency: data.settings.currency };
  },
};
