// services/BackupService.ts – Datensicherung: Export, Import, Validierung, Versionsprüfung
//
// Unabhängig von der Oberfläche. Das Backup-Format beschreibt fachliche Daten
// (Kinder, Buchungen, …) und nicht die Speichertechnik. Wo die Daten liegen,
// entscheidet ein austauschbarer Storage-Adapter (heute localStorage, später
// z. B. SQLite oder Cloud), ohne dass sich das Format ändern muss.
//
// Format (Version 2; Version 1 remains importable):
// {
//   "version": 1,
//   "createdAt": "2026-11-26T10:30:00.000Z",
//   "app": "KidsWallet",
//   "data": {
//     "children": [...], "allowances": [...], "transactions": [...], "goals": [...],
//     "settings":    { "currency": "€", "adminPinHash": "<sha-256>" | null, "pinConfigured": true },
//     "preferences": { "theme": "system" | "light" | "dark" | null, "accent": "#rrggbb" | null, "language": "de" | null }
//   }
// }

export const BACKUP_APP = 'KidsWallet';
import { validateFinancialRules, validateObligation, toCents } from '../finance.ts';
import { DomainError } from '../domain-error.ts';

export const BACKUP_VERSION = 2;
export const SUPPORTED_BACKUP_VERSIONS = [1, 2];

const ENTITY_KEYS = ['children', 'allowances', 'transactions', 'goals'];

export class BackupError extends Error {
  /** @param {'invalid' | 'unsupportedVersion' | 'corrupt'} code */
  constructor(code, message) {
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
  meta: 'kidswallet-backup-meta',
};

export const localStorageAdapter = {
  /** Aktuellen Datenbestand im Backup-Datenformat liefern */
  read() {
    let stored = {};
    try { stored = JSON.parse(localStorage.getItem(LS_KEYS.data) ?? '{}') ?? {}; } catch { stored = {}; }
    const data = { ...stored };
    for (const key of ENTITY_KEYS) data[key] = Array.isArray(stored[key]) ? stored[key] : [];
    data.obligations = stored.obligations ?? [];
    data.settings = isPlainObject(stored.settings) ? stored.settings : {};
    data.preferences = {
      theme: localStorage.getItem(LS_KEYS.theme),
      accent: localStorage.getItem(LS_KEYS.accent),
      // Nur der Sprachcode – Backups enthalten keine übersetzten Texte
      language: localStorage.getItem(LS_KEYS.language),
    };
    return data;
  },

  /** Datenbestand vollständig ersetzen – bei einem Fehler wird der alte Stand zurückgeschrieben */
  write(data) {
    const { preferences, ...appData } = data;
    const keys = [LS_KEYS.data, LS_KEYS.theme, LS_KEYS.accent, LS_KEYS.language];
    const previous = keys.map(k => [k, localStorage.getItem(k)]);
    try {
      localStorage.setItem(LS_KEYS.data, JSON.stringify(appData));
      setOrRemove(LS_KEYS.theme, preferences?.theme);
      setOrRemove(LS_KEYS.accent, preferences?.accent);
      // Ältere Backups ohne Sprache lassen die aktuelle Sprachwahl unverändert
      if (preferences && 'language' in preferences) setOrRemove(LS_KEYS.language, preferences.language);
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

function setOrRemove(key, value) {
  if (value === null || value === undefined) localStorage.removeItem(key);
  else localStorage.setItem(key, value);
}

// ── Export ──────────────────────────────────────────────────────────────────

/** Vollständiges Backup-Objekt aus dem aktuellen Datenbestand erzeugen */
export function createBackup({ adapter = localStorageAdapter, now = new Date() } = {}) {
  return {
    version: BACKUP_VERSION,
    createdAt: now.toISOString(),
    app: BACKUP_APP,
    data: adapter.read(),
  };
}

export function serializeBackup(backup) {
  return JSON.stringify(backup, null, 2);
}

/** Dateiname nach Schema kidswallet-backup-YYYY-MM-DD.json (lokales Datum) */
export function backupFileName(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `kidswallet-backup-${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}.json`;
}

/** Erfolgreichen Export vermerken (Datum + Version für die Übersicht) */
export function recordBackupCreated(backup, { adapter = localStorageAdapter } = {}) {
  const meta = { ...(adapter.readMeta() ?? {}), lastBackupAt: backup.createdAt, version: backup.version };
  adapter.writeMeta(meta);
  return meta;
}

/** @returns {{ lastBackupAt?: string, version?: number } | null} */
export function getBackupInfo({ adapter = localStorageAdapter } = {}) {
  return adapter.readMeta();
}

// ── Import ──────────────────────────────────────────────────────────────────

/**
 * Dateiinhalt einlesen und vollständig prüfen.
 * @param {string} text
 * @returns {object} geprüftes Backup
 * @throws {BackupError}
 */
export function parseBackup(text) {
  let parsed;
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
export function validateBackup(backup) {
  if (!isPlainObject(backup) || backup.app !== BACKUP_APP) throw new BackupError('invalid');
  if (!Number.isInteger(backup.version) || !SUPPORTED_BACKUP_VERSIONS.includes(backup.version)) {
    throw new BackupError('unsupportedVersion');
  }
  if (typeof backup.createdAt !== 'string' || Number.isNaN(Date.parse(backup.createdAt))) {
    throw new BackupError('corrupt', 'createdAt');
  }

  const { data } = backup;
  if (!isPlainObject(data)) throw new BackupError('corrupt', 'data');

  for (const key of ENTITY_KEYS) {
    if (!Array.isArray(data[key])) throw new BackupError('corrupt', key);
  }
  const check = (list, name, fields) => {
    const ids = new Set();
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
  if (data.obligations !== undefined && !Array.isArray(data.obligations)) {
    throw new BackupError('corrupt', 'obligations');
  }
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
        || tx.amount >= 0 || tx.cashChange !== tx.amount || tx.balanceAfter < 0
        || tx.obligationAfter < 0 || tx.obligationAfter > obligation.originalAmount
        || tx.principalChange !== 0 || tx.feeChange !== 0 || !isDebt(tx.debtAfter) || !isId(tx.groupId)) {
        throw new BackupError('corrupt', 'transactions.obligation');
      }
      continue;
    }
    if (!['advance', 'loan_fee', 'debt_repayment'].includes(tx.type)) continue;
    if (![tx.amount, tx.cashChange, tx.principalChange, tx.feeChange, tx.balanceAfter].every(isMoney)
      || !isDebt(tx.debtAfter) || tx.balanceAfter < 0 || !isId(tx.groupId)) {
      throw new BackupError('corrupt', 'transactions.finance');
    }
    const [amount, cash, principal, fees] = [tx.amount, tx.cashChange, tx.principalChange, tx.feeChange].map(toCents);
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
    || !(preferences.language == null || /^[a-z]{2,3}$/.test(preferences.language))) {
    throw new BackupError('corrupt', 'preferences');
  }
  return backup;
}

/**
 * Geprüftes Backup wiederherstellen – ersetzt den aktuellen Datenbestand vollständig.
 * @throws {BackupError}
 */
export function restoreBackup(backup, { adapter = localStorageAdapter } = {}) {
  validateBackup(backup);
  adapter.write(backup.data);
}

// ── Hilfsfunktionen ─────────────────────────────────────────────────────────
function isPlainObject(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }
function isString(v) { return typeof v === 'string' && v.trim() !== ''; }
function isNumber(v) { return typeof v === 'number' && Number.isFinite(v); }
function isId(v) { return isString(v) || Number.isInteger(v); }
function isMoney(v) {
  return isNumber(v) && Number.isSafeInteger(toCents(v)) && Math.abs(v * 100 - toCents(v)) < 1e-7;
}
function isDebt(v) {
  return isPlainObject(v) && isMoney(v.principal) && isMoney(v.fees) && v.principal >= 0 && v.fees >= 0;
}
