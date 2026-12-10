# KidsWallet – Datenschema und Migrationen

> Grundsatz: **Keine Familie darf durch ein Update Daten verlieren.**

KidsWallet speichert alle Daten lokal. Jeder gespeicherte Datenstand trägt eine explizite
Schema-Version. Beim Start und beim Import eines Backups werden ältere Stände automatisch
auf die aktuelle Struktur migriert.

## Aktuelle Schema-Version

| Schema | Inhalt |
| ------ | ------ |
| 1 | Alle Datenstände **ohne** `schemaVersion` (vor Einführung der Schema-Versionierung). Einzelne Sammlungen oder Einstellungen können fehlen. |
| **2** | `schemaVersion` im Root-Objekt; alle Sammlungen sind Arrays, `settings.adminPinHash` ist gesetzt (Referenzmigration). |

Die aktuelle Version steht in `CURRENT_SCHEMA_VERSION` ([src/migrations/index.ts](../src/migrations/index.ts)).
Die Typen dazu stehen in [src/js/domain/types.ts](../src/js/domain/types.ts).

## Wo die Schema-Version steht

| Ort | Aufbau |
| --- | ------ |
| Snapshot (`localStorage['kidswallet-data']`) | `{ "schemaVersion": 2, "children": [...], ..., "settings": {...} }` |
| Backup / Export (`kidswallet-backup-YYYY-MM-DD.json`) | `{ "version": 3, "schemaVersion": 2, "createdAt": "...", "app": "KidsWallet", "data": {...} }` |

- `schemaVersion` beschreibt die **Struktur der Daten**.
- `version` im Backup beschreibt nur den **Container** (Backup-Hülle). Ab Backup-Version 3 ist
  `schemaVersion` Pflicht. Backups der Versionen 1 und 2 enthalten keine Schema-Version und
  gelten als Schema 1.
- Ein Export bildet den gespeicherten Stand unverändert ab, inklusive seiner echten Schema-Version.
  Migriert wird erst beim Import.

## Zentrale Entitäten

```text
WalletData (Root, schemaVersion)
├── settings        Währung, PIN-Hash, PIN-Entscheidung
├── children[]      Kind: Guthaben, Finanzregeln, offener Vorschuss (debt)
├── allowances[]    Taschengeld-Regel eines Kindes
├── transactions[]  Buchung (Einnahme, Ausgabe, Taschengeld, Vorschuss, Ausgleich, …)
├── goals[]         Sparziel eines Kindes
└── obligations[]   Verpflichtung / Ersatzleistung eines Kindes
```

Geräteeinstellungen (Theme, Akzentfarbe, Sprache, Bewegung) liegen in eigenen
localStorage-Keys. Sie sind nicht Teil des Schemas, werden aber im Backup unter
`data.preferences` mitgesichert.

### Vorschüsse

Ein Vorschuss ist keine eigene Sammlung. Er besteht aus:

- `child.debt` = `{ principal, fees }`: offener Stand
- Buchungen vom Typ `advance`, `loan_fee` und `debt_repayment`

Die Buchungen, mit denen ein Vorschuss eröffnet wird (Vorschuss, Gebühr und auslösende Ausgabe),
teilen sich eine `groupId` mit dem Präfix `advance_`. Diese ID identifiziert den Vorschuss.

## IDs und Beziehungen

Alle Entitäten haben eine stabile, global eindeutige `id`. Verknüpfungen laufen
**ausschließlich über IDs**, niemals über Namen oder Positionen.

| Entität | Präfix neuer IDs | Verweise |
| ------- | ---------------- | -------- |
| Kind | `child_` | – |
| Taschengeld-Regel | `allowance_` | `childId` |
| Buchung | `txn_` | `childId`, `groupId`, optional `allowanceId`, `obligationId`, `sourceTransactionId` |
| Sparziel | `goal_` | `childId` |
| Verpflichtung | `obligation_` | `childId` |
| Vorschuss (Buchungsgruppe) | `advance_` | als `groupId` der Vorschuss-Buchungen |
| Sonstige Buchungsgruppe | `group_` | als `groupId` (z. B. Taschengeld plus Ausgleich einer Verpflichtung) |

Neue IDs erzeugt `createId(prefix)` ([src/js/domain/ids.ts](../src/js/domain/ids.ts)) als
`<präfix>_<uuid>`. IDs aus älteren Versionen (reine UUIDs ohne Präfix) bleiben unverändert
gültig. Sie werden bewusst nicht umgeschrieben, weil sie bereits in Backups und
Verknüpfungen stehen.

```text
child ─┬─< allowance
       ├─< goal
       ├─< obligation
       └─< transaction ──> allowance (allowanceId)
                       ──> obligation (obligationId)
                       ──> transaction (sourceTransactionId)
                       ──  groupId verbindet zusammengehörige Buchungen
```

Wird ein Kind gelöscht, entfernt die Datenschicht alle Datensätze mit seiner `childId`.

## Migrationsprinzip

```text
Gespeicherte Daten / Backup
        │  schemaVersion prüfen (fehlt → 1)
        ▼
  aktuell? ── ja ──► unverändert verwenden
        │ nein
        ▼
  V1 → V2 → V3 → … → aktuell   (je Schritt genau eine Version)
        │
        ▼
  speichern / importieren
```

- **Ein Schritt pro Datei:** `src/migrations/migrateVnToVm.ts` hebt Schema *n* genau auf *n + 1*.
  Ein Sprung wie V1 → V5 ist nicht erlaubt. Der Runner prüft nach jedem Schritt, dass genau
  die nächste Version entstanden ist.
- **Runner:** `migrateToLatest(data)` ermittelt die Version und führt alle nötigen Schritte
  nacheinander aus. Er arbeitet auf einer Kopie und speichert nichts selbst.
- **Start:** Die Datenschicht ([src/js/data/api-local.ts](../src/js/data/api-local.ts))
  migriert beim Laden. Nach einer Migration wird der neue Stand gespeichert.
- **Backup-Import:** `validateBackup` migriert die Backup-Daten zuerst und prüft dann den
  migrierten Stand. Dadurch bleiben auch sehr alte Backups importierbar.
- **Daten aus einer neueren App-Version** (Schema größer als aktuell) werden nicht angefasst:
  - Beim Start erscheint die Fehlermeldung.
  - Beim Import erscheint „Backup-Version wird nicht unterstützt“.

### Fehlerbehandlung

Schlägt eine Migration fehl oder sind die gespeicherten Daten unlesbar:

1. Die vorhandenen Daten werden **nicht überschrieben**. localStorage bleibt unverändert.
2. Die App zeigt: „Die vorhandenen Daten konnten nicht auf die aktuelle Version aktualisiert
   werden.“ (`empty.migrationFailed`, `errors.dataMigrationFailed`).
3. Der Fehler wird mit Ursache per `console.error` protokolliert.
4. Jede Datenoperation bricht mit `dataMigrationFailed` ab, damit kein Teilstand gespeichert wird.

Ein fehlerhafter Import bricht mit `backup.errors.migrationFailed` ab. Der bisherige Datenbestand
bleibt dabei erhalten.

### Neue Migration hinzufügen

1. Datei `src/migrations/migrateVnToVm.ts` anlegen. Die Funktion erhält Rohdaten
   (`Record<string, unknown>`) und setzt am Ende `schemaVersion` auf *n + 1*.
2. Die Migration in `MIGRATIONS` eintragen und `CURRENT_SCHEMA_VERSION` erhöhen.
3. Typen in `types.ts` anpassen. Falls nötig, auch `validateBackup` anpassen.
4. Tests ergänzen: alte Daten migrieren, und ein Backup ohne bzw. mit älterer `schemaVersion`
   lässt sich importieren.
5. Dieses Dokument aktualisieren (Tabelle „Aktuelle Schema-Version“).

Migrationen dürfen Daten nur ergänzen oder umformen, niemals fachliche Daten verwerfen.
Bereits veröffentlichte Migrationen werden nicht mehr geändert.

### Laufzeit-Ergänzungen außerhalb des Schemas

`migrateChildFinance` ([src/js/domain/finance.ts](../src/js/domain/finance.ts)) ergänzt beim Laden
Finanzregeln und Vorschuss für Kinder aus Versionen vor den Vorschüssen. Das ist idempotent.
Dabei kann eine Buchung entstehen (ein negatives Guthaben wird zum Vorschuss), deshalb läuft es
nach der Schema-Migration in der Datenschicht.

## Ausblick: Familienkonten, Kinderansicht, Cloud

Diese Architektur ist die Grundlage für spätere Funktionen wie Familienkonten, Kinderansicht,
Cloud-Synchronisation und Mehrgerätebetrieb (siehe [plan-firebase-sync.md](plan-firebase-sync.md)):

- **Global eindeutige, typisierte IDs** erlauben, lokale Datensätze ohne Umschlüsselung in eine
  Cloud-Struktur (z. B. `families/{familyId}/children/{id}`) zu übernehmen und Geräte zusammenzuführen.
- **Jede Strukturänderung ist eine Migration.** Ein lokaler Stand und jedes Backup lassen sich
  vor einer Übertragung auf das aktuelle Schema heben.
- **Die Speichertechnik ist austauschbar** (Storage-Adapter im BackupService, `api.ts` als
  Weiterleitung). Das Schema beschreibt fachliche Daten, nicht den Speicherort.
