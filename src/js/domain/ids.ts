// domain/ids.ts – stabile, global eindeutige IDs für alle Entitäten
//
// Neue IDs tragen ein Präfix ihres Typs (z. B. `child_…`), damit sie beim Export, Import und
// einer späteren Synchronisierung eindeutig zuzuordnen sind. Bereits vergebene IDs (reine UUIDs
// aus älteren Versionen) bleiben unverändert gültig – Verknüpfungen laufen ausschließlich über IDs.
//
// advance: Buchungsgruppe, mit der ein Vorschuss eröffnet wird (Vorschuss, Gebühr, Ausgabe)
// group:   sonstige Buchungsgruppe (z. B. Taschengeld mit Ausgleich einer Verpflichtung)

export type IdPrefix = 'child' | 'txn' | 'goal' | 'allowance' | 'obligation' | 'advance' | 'group';

export function createId(prefix: IdPrefix): string {
  return `${prefix}_${crypto.randomUUID()}`;
}
