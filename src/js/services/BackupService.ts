// services/BackupService.ts – Datensicherung: Export, Import, Validierung, Versionsprüfung
//
// Unabhängig von der Oberfläche. Das Backup-Format beschreibt fachliche Daten
// (Kinder, Buchungen, …) und nicht die Speichertechnik. Wo die Daten liegen,
// entscheidet ein austauschbarer Storage-Adapter (heute localStorage, später
// z. B. SQLite oder Cloud), ohne dass sich das Format ändern muss.
//
// Format (Version 3; Versionen 1 und 2 bleiben importierbar):
// {
//   "version": 3,                 // Version des Backup-Containers (dieses Formats)
//   "schemaVersion": 2,           // Version des Datenschemas (src/migrations, docs/schema.md)
//   "createdAt": "2026-11-26T10:30:00.000Z",
//   "app": "KidsWallet",
//   "data": {
//     "children": [...], "allowances": [...], "transactions": [...], "goals": [...], "obligations": [...],
//     "settings":    { "currency": "€", "adminPinHash": "<sha-256>" | null, "pinConfigured": true },
//     "preferences": { "theme": "system" | "light" | "dark" | null, "accent": "#rrggbb" | null, "language": "de" | null,
//                      "motion": "system" | "on" | "off" | null }
//   }
// }
//
// Backups ohne `schemaVersion` (Version 1 und 2) gelten als Schema 1. Beim Import wird jedes
// Backup zuerst auf das aktuelle Schema migriert und erst danach geprüft und übernommen.

export const BACKUP_APP = 'KidsWallet';
import { validateFinancialRules, validateObligation, toCents } from '../domain/finance.ts';
import { DomainError } from '../domain/domain-error.ts';
import {
  CURRENT_SCHEMA_VERSION, LEGACY_SCHEMA_VERSION, MigrationError, migrateToLatest,
} from '../../migrations/index.ts';
import type {
  Allowance, Child, Debt, Goal, Obligation, StoredSettings, Transaction,
} from '../domain/types.ts';

export const BACKUP_VERSION = 3;
export const SUPPORTED_BACKUP_VERSIONS = [1, 2, 3];
/** Ab dieser Backup-Version ist `schemaVersion` Pflicht */
const SCHEMA_VERSIONED_BACKUP = 3;

const ENTITY_KEYS = ['children', 'allowances', 'transactions', 'goals'] as const;

/** Geräteeinstellungen im Backup; `language` und `motion` fehlen in älteren Backups */
export interface BackupPreferences {
  theme: string | null;
  accent: string | null;
  language?: string | null;
  motion?: string | null;
}

/** Fachliche Daten eines Backups (Format siehe oben) */
export interface BackupData {
  children: Child[];
  allowances: Allowance[];
  transactions: Transaction[];
  goals: Goal[];
  obligations: Obligation[];
  settings: StoredSettings;
  preferences: BackupPreferences;
}

export interface Backup {
  version: number;
  /** Schema der Daten; nach dem Import (validateBackup) immer CURRENT_SCHEMA_VERSION */
  schemaVersion: number;
  createdAt: string;
  app: string;
  data: BackupData;
}

/** Datenbestand, wie ihn der Storage-Adapter liest und schreibt – inklusive Schema-Version */
export type StoredBackupData = BackupData & { schemaVersion: number };

export interface BackupMeta {
  lastBackupAt?: string;
  version?: number;
}

/** Austauschbare Speicherschicht für Export und Wiederherstellung */
export interface BackupStorageAdapter {
  read(): StoredBackupData;
  write(data: StoredBackupData): void;
  readMeta(): BackupMeta | null;
  writeMeta(meta: BackupMeta): void;
}

export type BackupErrorCode = 'invalid' | 'unsupportedVersion' | 'corrupt' | 'migrationFailed';

export class BackupError extends Error {
  declare code: BackupErrorCode;

  constructor(code: BackupErrorCode, message?: string) {
    super(message ?? code);
    this.name = 'BackupError';
    this.code = code;
  }
}

// ── Storage-Adapter: localStorage ───────────────────────────────────────────
const LS_KEYS = {
  data: 'kidswallet-data',
  theme: 'kidswallet-theme',
  accent: 'kidswallet-accent',
  language: 'kidswallet-language',
  motion: 'kidswallet-motion',
  meta: 'kidswallet-backup-meta',
};

export const localStorageAdapter: BackupStorageAdapter = {
  /** Aktuellen Datenbestand im Backup-Datenformat liefern */
  read() {
    let stored: Record<string, unknown> = {};
    try { stored = JSON.parse(localStorage.getItem(LS_KEYS.data) ?? '{}') ?? {}; } catch { stored = {}; }
    // Ungeprüfte Speicherdaten – geprüft wird erst beim Import (validateBackup)
    const data = { ...stored } as unknown as StoredBackupData;
    // Der Export bildet den gespeicherten Stand unverändert ab; migriert wird beim Import
    data.schemaVersion = Number.isInteger(stored.schemaVersion) ? stored.schemaVersion as number : LEGACY_SCHEMA_VERSION;
    for (const key of ENTITY_KEYS) data[key] = Array.isArray(stored[key]) ? stored[key] : [];
    data.obligations = (stored.obligations ?? []) as Obligation[];
    data.settings = (isPlainObject(stored.settings) ? stored.settings : {}) as unknown as StoredSettings;
    data.preferences = {
      theme: localStorage.getItem(LS_KEYS.theme),
      accent: localStorage.getItem(LS_KEYS.accent),
      // Nur der Sprachcode – Backups enthalten keine übersetzten Texte
      language: localStorage.getItem(LS_KEYS.language),
      motion: localStorage.getItem(LS_KEYS.motion),
    };
    return data;
  },

  /** Datenbestand vollständig ersetzen – bei einem Fehler wird der alte Stand zurückgeschrieben */
  write(data) {
    const { preferences, ...appData } = data;
    const keys = [LS_KEYS.data, LS_KEYS.theme, LS_KEYS.accent, LS_KEYS.language, LS_KEYS.motion];
    const previous = keys.map((k): [string, string | null] => [k, localStorage.getItem(k)]);
    try {
      localStorage.setItem(LS_KEYS.data, JSON.stringify(appData));
      setOrRemove(LS_KEYS.theme, preferences?.theme);
      setOrRemove(LS_KEYS.accent, preferences?.accent);
      // Ältere Backups ohne Sprache lassen die aktuelle Sprachwahl unverändert
      if (preferences && 'language' in preferences) setOrRemove(LS_KEYS.language, preferences.language);
      if (preferences && 'motion' in preferences) setOrRemove(LS_KEYS.motion, preferences.motion);
    } catch (err) {
      previous.forEach(([k, v]) => setOrRemove(k, v));
      throw err;
    }
  },

  readMeta() {
    try { return JSON.parse(localStorage.getItem(LS_KEYS.meta) ?? 'null'); } catch { return null; }
  },

  writeMeta(meta) {
    localStorage.setItem(LS_KEYS.meta, JSON.stringify(meta));
  },
};

function setOrRemove(key: string, value: string | null | undefined): void {
  if (value === null || value === undefined) localStorage.removeItem(key);
  else localStorage.setItem(key, value);
}

// ── Export ──────────────────────────────────────────────────────────────────

/** Vollständiges Backup-Objekt aus dem aktuellen Datenbestand erzeugen */
export function createBackup({ adapter = localStorageAdapter, now = new Date() }: { adapter?: BackupStorageAdapter; now?: Date } = {}): Backup {
  const { schemaVersion, ...data } = adapter.read();
  return {
    version: BACKUP_VERSION,
    schemaVersion,
    createdAt: now.toISOString(),
    app: BACKUP_APP,
    data,
  };
}

export function serializeBackup(backup: Backup): string {
  return JSON.stringify(backup, null, 2);
}

/** Dateiname nach Schema kidswallet-backup-YYYY-MM-DD.json (lokales Datum) */
export function backupFileName(date: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `kidswallet-backup-${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}.json`;
}

/** Erfolgreichen Export vermerken (Datum + Version für die Übersicht) */
export function recordBackupCreated(backup: Pick<Backup, 'createdAt' | 'version'>, { adapter = localStorageAdapter }: { adapter?: BackupStorageAdapter } = {}): BackupMeta {
  const meta: BackupMeta = { ...(adapter.readMeta() ?? {}), lastBackupAt: backup.createdAt, version: backup.version };
  adapter.writeMeta(meta);
  return meta;
}

export function getBackupInfo({ adapter = localStorageAdapter }: { adapter?: BackupStorageAdapter } = {}): BackupMeta | null {
  return adapter.readMeta();
}

// ── Import ──────────────────────────────────────────────────────────────────

/**
 * Dateiinhalt einlesen und vollständig prüfen.
 * @returns geprüftes Backup
 * @throws {BackupError}
 */
export function parseBackup(text: string): Backup {
  let parsed: unknown;
  try {
    parsed = JSON.parse(String(text).replace(/^\uFEFF/, ''));
  } catch {
    // Sieht nach einem abgeschnittenen/veränderten KidsWallet-Backup aus → beschädigt
    throw new BackupError(/"app"\s*:\s*"KidsWallet"/.test(String(text)) ? 'corrupt' : 'invalid');
  }
  return validateBackup(parsed);
}

/**
 * Struktur und Version prüfen.
 * @throws {BackupError}
 */
export function validateBackup(backup: unknown): Backup {
  if (!isPlainObject(backup) || backup.app !== BACKUP_APP) throw new BackupError('invalid');
  if (!Number.isInteger(backup.version) || !SUPPORTED_BACKUP_VERSIONS.includes(backup.version as number)) {
    throw new BackupError('unsupportedVersion');
  }
  if (typeof backup.createdAt !== 'string' || Number.isNaN(Date.parse(backup.createdAt))) {
    throw new BackupError('corrupt', 'createdAt');
  }

  // Ab hier werden die Felder einzeln geprüft; der Typ beschreibt die erwartete Struktur
  if (!isPlainObject(backup.data)) throw new BackupError('corrupt', 'data');
  if ((backup.version as number) >= SCHEMA_VERSIONED_BACKUP && backup.schemaVersion === undefined) {
    throw new BackupError('corrupt', 'schemaVersion');
  }
  // Grundstruktur vor der Migration prüfen: Ein beschädigtes Backup ist kein Migrationsfehler
  for (const key of ENTITY_KEYS) {
    if (!Array.isArray(backup.data[key])) throw new BackupError('corrupt', key);
  }
  if (backup.data.obligations !== undefined && !Array.isArray(backup.data.obligations)) {
    throw new BackupError('corrupt', 'obligations');
  }
  if (!isPlainObject(backup.data.settings)) throw new BackupError('corrupt', 'settings');

  const { schemaVersion, ...migrated } = migrateBackupData(backup.data, backup.schemaVersion);
  const data = migrated as BackupData;

  const check = (list: readonly unknown[], name: string, fields: Record<string, (v: unknown) => boolean>) => {
    const ids = new Set<unknown>();
    for (const item of list) {
      if (!isPlainObject(item) || !isId(item.id) || ids.has(item.id)) throw new BackupError('corrupt', name);
      ids.add(item.id);
      for (const [field, test] of Object.entries(fields)) {
        if (!test(item[field])) throw new BackupError('corrupt', `${name}.${field}`);
      }
    }
  };
  check(data.children, 'children', { name: isString, balance: isNumber });
  check(data.allowances, 'allowances', { childId: isId, amount: isNumber });
  check(data.transactions, 'transactions', { childId: isId, amount: isNumber });
  check(data.goals, 'goals', { childId: isId, name: isString, targetAmount: isNumber });
  const obligations = data.obligations ?? [];
  check(obligations, 'obligations', { childId: isId });
  for (const obligation of obligations) {
    try {
      // Ältere Verpflichtungen (vor dem Beteiligungsmodell) kennen nur den zu ersetzenden Betrag.
      const legacy = obligation.damageAmount === undefined && obligation.sharePercent === undefined;
      const validated = validateObligation(legacy
        ? { ...obligation, damageAmount: obligation.originalAmount, sharePercent: 100 } : obligation);
      if (validated.originalAmount !== obligation.originalAmount) throw new DomainError('invalidObligation');
    } catch (error) {
      if (!(error instanceof DomainError)) throw error;
      throw new BackupError('corrupt', 'obligations');
    }
    if (!data.children.some(c => c.id === obligation.childId)
      || !isMoney(obligation.openAmount) || obligation.openAmount < 0
      || obligation.openAmount > obligation.originalAmount
      || !isString(obligation.createdAt) || Number.isNaN(Date.parse(obligation.createdAt))
      || !(obligation.completedAt === null
        || (isString(obligation.completedAt) && !Number.isNaN(Date.parse(obligation.completedAt))))
      || (obligation.openAmount === 0) !== (obligation.completedAt !== null)) {
      throw new BackupError('corrupt', 'obligations');
    }
  }
  for (const child of data.children) {
    if (child.financialRules === undefined && child.debt === undefined) continue;
    try {
      validateFinancialRules(child.financialRules);
    } catch (error) {
      if (!(error instanceof DomainError)) throw error;
      throw new BackupError('corrupt', 'children.financialRules');
    }
    if (!isDebt(child.debt) || child.balance < 0
      || (child.financialRules.allowAdvances
        && toCents(child.debt.principal) + toCents(child.debt.fees) > toCents(child.financialRules.maxDebt))) {
      throw new BackupError('corrupt', 'children.debt');
    }
  }
  for (const tx of data.transactions) {
    if (tx.type === 'obligation_repayment') {
      const obligation = obligations.find(o => o.id === tx.obligationId && o.childId === tx.childId);
      const source = data.transactions.find(t => t.id === tx.sourceTransactionId && t.type === 'allowance'
        && t.childId === tx.childId && t.groupId === tx.groupId && t.date === tx.date);
      if (!obligation || !source
        || ![tx.amount, tx.cashChange, tx.balanceAfter, tx.obligationAfter].every(isMoney)
        || tx.amount >= 0 || tx.cashChange !== tx.amount || tx.balanceAfter! < 0
        || tx.obligationAfter! < 0 || tx.obligationAfter! > obligation.originalAmount
        || tx.principalChange !== 0 || tx.feeChange !== 0 || !isDebt(tx.debtAfter) || !isId(tx.groupId)) {
        throw new BackupError('corrupt', 'transactions.obligation');
      }
      continue;
    }
    if (!['advance', 'loan_fee', 'debt_repayment'].includes(tx.type)) continue;
    if (![tx.amount, tx.cashChange, tx.principalChange, tx.feeChange, tx.balanceAfter].every(isMoney)
      || !isDebt(tx.debtAfter) || tx.balanceAfter! < 0 || !isId(tx.groupId)) {
      throw new BackupError('corrupt', 'transactions.finance');
    }
    const [amount, cash, principal, fees] = ([tx.amount, tx.cashChange, tx.principalChange, tx.feeChange] as number[]).map(toCents);
    const valid = tx.type === 'advance'
      ? amount > 0 && cash === amount && principal === amount && fees === 0
      : tx.type === 'loan_fee'
        ? amount < 0 && cash === 0 && principal === 0 && fees === -amount
        : amount < 0 && cash === amount && principal <= 0 && fees <= 0 && principal + fees === amount;
    if (!valid) throw new BackupError('corrupt', 'transactions.finance');
  }

  const { settings, preferences } = data;
  if (!isPlainObject(settings) || !isString(settings.currency)
    // Ohne aktiven PIN-Schutz ist adminPinHash null (ältere Backups enthalten immer eine PIN)
    || !(settings.adminPinHash == null || (typeof settings.adminPinHash === 'string' && /^[0-9a-f]{64}$/.test(settings.adminPinHash)))
    || !(settings.pinConfigured === undefined || typeof settings.pinConfigured === 'boolean')) {
    throw new BackupError('corrupt', 'settings');
  }
  if (!isPlainObject(preferences)
    || !(preferences.theme == null || ['system', 'light', 'dark'].includes(preferences.theme))
    || !(preferences.accent == null || /^#[0-9a-f]{6}$/i.test(preferences.accent))
    || !(preferences.language == null || /^[a-z]{2,3}$/.test(preferences.language))
    || !(preferences.motion == null || ['system', 'on', 'off'].includes(preferences.motion))) {
    throw new BackupError('corrupt', 'preferences');
  }
  data.obligations = obligations;
  return { ...backup, schemaVersion, data } as unknown as Backup;
}

/**
 * Backup-Daten auf das aktuelle Schema heben (ohne das Original zu verändern).
 * @throws {BackupError}
 */
function migrateBackupData(data: Record<string, unknown>, schemaVersion: unknown): StoredBackupData {
  try {
    return migrateToLatest<StoredBackupData>({ ...data, schemaVersion }).data;
  } catch (err) {
    if (err instanceof MigrationError && err.reason === 'tooNew') throw new BackupError('unsupportedVersion');
    if (err instanceof MigrationError && err.reason === 'invalid') throw new BackupError('corrupt', 'schemaVersion');
    console.error('Backup konnte nicht auf die aktuelle Schema-Version migriert werden:', err);
    throw new BackupError('migrationFailed', err instanceof Error ? err.message : undefined);
  }
}

/**
 * Geprüftes Backup wiederherstellen – ersetzt den aktuellen Datenbestand vollständig.
 * Ältere Backups werden dabei auf das aktuelle Schema migriert.
 * @throws {BackupError}
 */
export function restoreBackup(backup: Backup, { adapter = localStorageAdapter }: { adapter?: BackupStorageAdapter } = {}): void {
  const { schemaVersion, data } = validateBackup(backup);
  adapter.write({ ...data, schemaVersion });
}

// ── Hilfsfunktionen ─────────────────────────────────────────────────────────
function isPlainObject(v: unknown): v is Record<string, unknown> { return v !== null && typeof v === 'object' && !Array.isArray(v); }
function isString(v: unknown): v is string { return typeof v === 'string' && v.trim() !== ''; }
function isNumber(v: unknown): v is number { return typeof v === 'number' && Number.isFinite(v); }
function isId(v: unknown): v is string | number { return isString(v) || Number.isInteger(v); }
function isMoney(v: unknown): v is number {
  return isNumber(v) && Number.isSafeInteger(toCents(v)) && Math.abs(v * 100 - toCents(v)) < 1e-7;
}
function isDebt(v: unknown): v is Debt {
  return isPlainObject(v) && isMoney(v.principal) && isMoney(v.fees) && v.principal >= 0 && v.fees >= 0;
}
