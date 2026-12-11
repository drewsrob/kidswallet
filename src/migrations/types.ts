/** Rohdaten eines beliebigen Schema-Stands – Migrationen prüfen Felder selbst */
export type MigrationData = Record<string, unknown>;

/** Hebt Daten genau eine Schema-Version an (Vn → Vn+1) */
export type Migration = (data: MigrationData) => MigrationData;
