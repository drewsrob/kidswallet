// Schema 1 → Schema 2 (Referenzmigration)
//
// Schema 1 sind alle Datenstände ohne explizite `schemaVersion`. Einzelne Sammlungen
// (z. B. `obligations` aus Versionen vor den Verpflichtungen) oder Einstellungen können fehlen.
// Schema 2 garantiert, dass alle Sammlungen als Array und die Einstellungen vollständig vorliegen.
// Vorhandene Einträge werden nicht verändert.

import type { MigrationData } from './types.ts';

const COLLECTIONS = ['children', 'allowances', 'transactions', 'goals', 'obligations'] as const;

export function migrateV1ToV2(data: MigrationData): MigrationData {
  for (const key of COLLECTIONS) {
    if (data[key] === undefined || data[key] === null) data[key] = [];
    else if (!Array.isArray(data[key])) throw new TypeError(`${key} ist keine Liste`);
  }
  const settings = isRecord(data.settings) ? data.settings : { currency: '€' };
  settings.adminPinHash ??= null;
  data.settings = settings;
  data.schemaVersion = 2;
  return data;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
