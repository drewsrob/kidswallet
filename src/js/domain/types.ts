// types.ts – Datenmodell der App (gespeicherte Daten in localStorage und abgeleitete Sichten)
//
// Beträge sind Währungseinheiten mit höchstens zwei Nachkommastellen (intern oft in Cent gerechnet).
// Zeitpunkte sind ISO-Strings (`toISOString()`), reine Kalendertage 'YYYY-MM-DD' in Ortszeit.

/** ISO-Zeitpunkt, z. B. '2026-12-01T13:08:23.634Z' */
export type IsoDateTime = string;
/** Kalendertag in Ortszeit, 'YYYY-MM-DD' */
export type LocalDate = string;

// ── Finanzregeln ─────────────────────────────────────────────────────────────

export type FeeModel = 'none' | 'fixed' | 'interest';

export interface FinancialRules {
  allowAdvances: boolean;
  maxDebt: number;
  feeModel: FeeModel;
  fixedFee: number;
  repaymentPercent: number;
}

/** Offener Vorschuss: vorgestreckter Betrag und Gebühren getrennt */
export interface Debt {
  principal: number;
  fees: number;
}

// ── Gespeicherte Datensätze ──────────────────────────────────────────────────

export interface Child {
  id: string;
  name: string;
  avatar: string;
  colorPaletteIndex: number;
  balance: number;
  createdAt: IsoDateTime;
  financialRules: FinancialRules;
  debt: Debt;
}

export type AllowanceFrequency = 'weekly' | 'monthly';

export interface AllowanceSchedule {
  frequency: AllowanceFrequency;
  dayOfWeek?: number | null;
  dayOfMonth?: number | null;
}

export interface Allowance {
  id: string;
  childId: string;
  amount: number;
  frequency: AllowanceFrequency;
  /** 0 = Sonntag … 6 = Samstag (nur wöchentlich) */
  dayOfWeek: number | null;
  /** 1–28 (nur monatlich) */
  dayOfMonth: number | null;
  /** Letzter abgerechneter Zahltag */
  lastExecuted: LocalDate | null;
  /** Ab diesem Tag werden Zahltage gebucht (Anlage bzw. Reaktivierung) */
  activeSince?: LocalDate;
  /** Fehlt bei Regeln aus älteren Versionen */
  createdAt?: IsoDateTime;
  isActive: boolean;
}

export type TransactionType =
  | 'initial'
  | 'manual'
  | 'goal_allocation'
  | 'goal_purchase'
  | 'allowance'
  | 'advance'
  | 'loan_fee'
  | 'debt_repayment'
  | 'obligation_repayment';

/**
 * Buchung. Felder für Vorschuss und Zwischenstände fehlen bei Buchungen aus älteren Versionen.
 * `description` ist sprachneutral (z. B. nur der Zielname); die Anzeige entsteht beim Rendern.
 */
export interface Transaction {
  id: string;
  childId: string;
  type: TransactionType;
  amount: number;
  description: string;
  date: IsoDateTime;
  groupId?: string;
  cashChange?: number;
  principalChange?: number;
  feeChange?: number;
  balanceAfter?: number;
  debtAfter?: Debt;
  createdAt?: IsoDateTime;
  updatedAt?: IsoDateTime;
  /** Automatisch erzeugte Buchung bei einer Datenmigration */
  migration?: string;
  allowanceId?: string;
  schedule?: AllowanceSchedule;
  /** Geplanter Preis eines Sparziels, falls der Kaufpreis abwich */
  plannedAmount?: number;
  sourceTransactionId?: string;
  repaymentPercent?: number;
  obligationId?: string;
  obligationTitle?: string;
  obligationAfter?: number;
}

export interface Goal {
  id: string;
  childId: string;
  name: string;
  targetAmount: number;
  savedAmount: number;
  initialSaved: number;
  icon: string;
  createdAt: IsoDateTime;
  completedAt: IsoDateTime | null;
  purchasedAt: IsoDateTime | null;
  purchasePrice?: number;
}

/** Verpflichtung: Anteil eines Kindes an einem Schaden, wird aus dem Taschengeld getilgt */
export interface Obligation {
  id: string;
  childId: string;
  title: string;
  description: string;
  damageAmount: number;
  sharePercent: number;
  originalAmount: number;
  openAmount: number;
  createdAt: IsoDateTime;
  completedAt: IsoDateTime | null;
}

export interface StoredSettings {
  currency: string;
  /** SHA-256 der Verwaltungs-PIN; null = kein PIN-Schutz */
  adminPinHash: string | null;
  pinConfigured?: boolean;
}

/** Gesamter Inhalt von localStorage['kidswallet-data'] – Aufbau siehe docs/schema.md */
export interface WalletData {
  /** Version des Datenschemas (src/migrations); fehlt nur in Daten vor der Versionierung */
  schemaVersion: number;
  children: Child[];
  allowances: Allowance[];
  transactions: Transaction[];
  goals: Goal[];
  obligations: Obligation[];
  settings: StoredSettings;
}

// ── Abgeleitete Sichten für die Oberfläche ───────────────────────────────────

export interface FinancialStatus {
  availableBalance: number;
  principal: number;
  fees: number;
  totalDebt: number;
  netBalance: number;
  advanceActive: boolean;
  allowAdvances: boolean;
  advancesBlocked: boolean;
  maxDebt: number;
  feeModel: FeeModel;
  fixedFee: number;
  /** 'percent': fester Anteil tilgt automatisch; 'full': Taschengeld tilgt, soweit es reicht */
  repaymentMode: 'percent' | 'full';
  repaymentPercent: number;
  remainingAdvance: number;
}

export interface ChildWithStatus extends Child {
  openObligations: Obligation[];
  financialStatus: FinancialStatus;
}

/** Kurzfassung eines aktiven Sparziels für Übersichten */
export type GoalSummary = Pick<Goal, 'id' | 'name' | 'icon' | 'savedAmount' | 'targetAmount'>;

/** Kind im App-State: mit Status, aktive Ziele nur nach getState() */
export interface ChildState extends ChildWithStatus {
  goals?: GoalSummary[];
}

/** Einstellungen im App-State (ohne PIN-Hash) */
export interface AppSettings {
  currency: string;
  pinEnabled?: boolean;
  pinMigrationPending?: boolean;
}

export interface AppState {
  children: ChildState[];
  settings: AppSettings;
  adminAuthenticated: boolean;
}
