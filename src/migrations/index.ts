// migrations/index.ts – Schema-Versionierung und Migrations-Runner
//
// Jeder gespeicherte Datenstand (localStorage, Backup, Export) trägt eine `schemaVersion`.
// Daten ohne Angabe stammen aus der Zeit vor der Versionierung und gelten als Schema 1.
// Jede Migration hebt genau eine Version an (V1 → V2, V2 → V3, …); der Runner führt sie
// nacheinander aus. Neue Migration: Datei `migrateVnToVn+1.ts` anlegen, unten eintragen,
// CURRENT_SCHEMA_VERSION erhöhen und docs/schema.md ergänzen.

import { migrateV1ToV2 } from './migrateV1ToV2.ts';
import type { Migration, MigrationData } from './types.ts';

export type { Migration, MigrationData } from './types.ts';

export const CURRENT_SCHEMA_VERSION = 2;

/** Schema-Version, für die Daten ohne `schemaVersion` gehalten werden */
export const LEGACY_SCHEMA_VERSION = 1;

/** Migration je Ausgangsversion: MIGRATIONS[n] hebt Schema n auf n + 1 */
export const MIGRATIONS: Readonly<Record<number, Migration>> = {
  1: migrateV1ToV2,
};

export type MigrationErrorReason = 'invalid' | 'tooNew' | 'missing' | 'failed';

export class MigrationError extends Error {
  declare reason: MigrationErrorReason;
  declare fromVersion: number | null;

  constructor(reason: MigrationErrorReason, fromVersion: number | null, message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = 'MigrationError';
    this.reason = reason;
    this.fromVersion = fromVersion;
  }
}

export interface MigrationResult<T = MigrationData> {
  data: T;
  fromVersion: number;
  toVersion: number;
  /** true, wenn mindestens eine Migration gelaufen ist (Daten sollten gespeichert werden) */
  migrated: boolean;
}

export interface MigrationOptions {
  migrations?: Readonly<Record<number, Migration>>;
  targetVersion?: number;
}

/**
 * Schema-Version eines Datenstands lesen.
 * @throws {MigrationError} bei ungültiger Angabe
 */
export function getSchemaVersion(data: unknown): number {
  if (!isRecord(data)) throw new MigrationError('invalid', null, 'Daten sind kein Objekt');
  const version = data.schemaVersion;
  if (version === undefined) return LEGACY_SCHEMA_VERSION;
  if (!Number.isInteger(version) || (version as number) < 1) {
    throw new MigrationError('invalid', null, `Ungültige schemaVersion: ${String(version)}`);
  }
  return version as number;
}

/**
 * Daten schrittweise auf die aktuelle Schema-Version heben.
 * Arbeitet auf einer Kopie: Schlägt ein Schritt fehl, bleiben die übergebenen Daten unverändert.
 * Speichern ist Sache des Aufrufers (localStorage, Backup-Import, …).
 * @throws {MigrationError}
 */
export function migrateToLatest<T = MigrationData>(
  data: unknown,
  { migrations = MIGRATIONS, targetVersion = CURRENT_SCHEMA_VERSION }: MigrationOptions = {},
): MigrationResult<T> {
  const fromVersion = getSchemaVersion(data);
  if (fromVersion > targetVersion) {
    throw new MigrationError('tooNew', fromVersion,
      `Schema ${fromVersion} ist neuer als die unterstützte Version ${targetVersion}`);
  }
  if (fromVersion === targetVersion) {
    return { data: data as T, fromVersion, toVersion: targetVersion, migrated: false };
  }

  let current = structuredClone(data) as MigrationData;
  for (let version = fromVersion; version < targetVersion; version++) {
    const migrate = migrations[version];
    if (!migrate) {
      throw new MigrationError('missing', fromVersion, `Keine Migration von Schema ${version} auf ${version + 1}`);
    }
    try {
      current = migrate(current);
    } catch (cause) {
      throw new MigrationError('failed', fromVersion,
        `Migration von Schema ${version} auf ${version + 1} fehlgeschlagen`, { cause });
    }
    if (!isRecord(current) || current.schemaVersion !== version + 1) {
      throw new MigrationError('failed', fromVersion,
        `Migration von Schema ${version} hat nicht Schema ${version + 1} erzeugt`);
    }
  }
  return { data: current as T, fromVersion, toVersion: targetVersion, migrated: true };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
