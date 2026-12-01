# Versionsstrategie

KidsWallet folgt [Semantic Versioning](https://semver.org/lang/de/): `MAJOR.MINOR.PATCH`.

| Bereich | Bedeutung |
|---------|-----------|
| `0.x` | Aktive Entwicklung. Die App ist im Familienalltag nutzbar, aber noch nicht öffentlich veröffentlicht. Funktionen und Datenformat können sich noch ändern. |
| `1.0.0` | Erste vollständige öffentliche Version. |
| `1.x` | Weiterentwicklung nach dem ersten Release. Neue Funktionen erhöhen `MINOR`, Fehlerbehebungen `PATCH`. |
| `2.0.0` | Erst bei Änderungen, die bestehende Daten oder Abläufe nicht mehr kompatibel weiterführen. |

Solange die Version mit `0.` beginnt, zeigt **Über KidsWallet** den Hinweis
„Vorabversion … auf dem Weg zu Version 1.0“ (`IS_PRE_RELEASE` in `src/js/appMetadata.js`).
Ab 1.0.0 verschwindet er automatisch.

## Aktueller Stand

Aktuelle Version: **0.11.0**. Die Versionen 0.1–0.11 sind im README unter
„Versionierung, Datenschutz und Lizenzen“ beschrieben.

## Meilenstein 1.0.0

Version 1.0.0 wird veröffentlicht, sobald diese Themen abgeschlossen sind:

- [ ] Überarbeitung der Hero-Card
- [ ] Überarbeitung der Buchungen
- [ ] Finalisierung der Verpflichtungen
- [ ] Mehrsprachigkeit (alle Texte in allen unterstützten Sprachen, inkl. Datenschutz und Lizenzen)

Zwischenschritte bis dahin werden als `0.9.x` (Fehlerbehebungen) bzw. `0.10.0`, `0.11.0` …
(neue Teilfunktionen) veröffentlicht.

## Neue Version veröffentlichen

1. Version ausschließlich in `package.json` erhöhen (`npm version minor --no-git-tag-version`
   o. Ä.). App, What's-New-Dialog und Android-App (`versionName`, `versionCode`) übernehmen
   sie automatisch.
2. Einen Eintrag oben in `src/data/releaseNotes.json` ergänzen: Version, Datum, eine
   `headline` (wichtigste Neuerung, wird hervorgehoben) und 2–4 `changes`, also insgesamt
   3–5 Highlights, in allen Sprachen (de, en, fr, es, pt). Release-Notes-Seite und
   What's-New-Dialog zeigen denselben Eintrag, er wird nur einmal gepflegt.

   Schreibregeln für Eltern statt für Entwickler:
   - Kurze Stichpunkte (höchstens 60 Zeichen, kein Satzpunkt), z. B. „Vorschüsse eingeführt“,
     „Buchungen können bearbeitet werden“.
   - Beschreiben, was man jetzt tun kann – nicht, was technisch umgesetzt wurde
     (nicht „Datenmodell erweitert“, „Backup-Struktur angepasst“).
   - Einfache Sprache, keine Fachbegriffe.
3. Bringt die Version Funktionen mit, die Daten verarbeiten oder übertragen, die
   Datenschutzerklärung prüfen und anpassen. Danach `reviewedVersion` und `reviewedDate` in
   `src/data/privacyPolicy.json` setzen und die Änderung in den Release Notes erwähnen.
4. `npm test` ausführen. Die Tests prüfen unter anderem, dass die Version aus
   `package.json` in den Release Notes vorhanden ist.
5. Laufenden Dev-Server neu starten, da Vite die Version nur beim Start liest.

## Entwurf: Release Notes 1.0.0

Noch nicht in `src/data/releaseNotes.json` übernehmen. Erst mit dem Wechsel auf 1.0.0
eintragen und dann ausformulieren und übersetzen.

Version 1.0.0 fasst den Weg zur ersten öffentlichen Version zusammen. Die geplanten Themen
werden auf eine Headline und höchstens vier Stichpunkte verdichtet:

| Position | Themen |
|----------|--------|
| Headline | Erste vollständige Version von KidsWallet |
| 1 | Sparziele |
| 2 | Vorschüsse und Verpflichtungen |
| 3 | Verbesserte Buchungshistorie |
| 4 | Datensicherung, Verwaltungsbereich und Kontext-Hilfe |

Struktur des späteren Eintrags:

```json
{
  "version": "1.0.0",
  "date": "JJJJ-MM-TT",
  "headline": { "de": "…", "en": "…", "fr": "…", "es": "…", "pt": "…" },
  "changes": [
    { "de": "…", "en": "…", "fr": "…", "es": "…", "pt": "…" }
  ]
}
```
