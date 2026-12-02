# Versionsstrategie

KidsWallet folgt [Semantic Versioning](https://semver.org/lang/de/): `MAJOR.MINOR.PATCH`.
Die Versionsnummer soll Eltern auf einen Blick sagen, wie groß ein Update ist – und die
Release Notes sollen die Geschichte des Produkts erzählen, nicht die Liste der Commits.

## MAJOR, MINOR, PATCH

| Teil | Beispiel | Erhöhen bei | Nicht erhöhen bei |
|------|----------|-------------|-------------------|
| **MAJOR** | `1.4.2 → 2.0.0` | Cloud-Synchronisation, Multi-Device-Unterstützung, Eltern-/Familienkonten, grundlegenden Architekturänderungen, größeren UX-Neugestaltungen, Änderungen, die bestehende Daten oder Abläufe nicht unverändert weiterführen | einzelnen neuen Funktionen |
| **MINOR** | `1.2.0 → 1.3.0` | neuen Funktionen, neuen Bereichen, neuen größeren Workflows – z. B. Vorschüsse, Verpflichtungen, Kinderansicht, Android-Widget, Mehrsprachigkeit, Push-Benachrichtigungen | Feinschliff an Bestehendem |
| **PATCH** | `1.2.0 → 1.2.1` | Bugfixes, Textkorrekturen, Layoutkorrekturen, kleineren Verbesserungen bestehender Funktionen | allem, was Eltern als neue Funktion wahrnehmen |

Faustregeln:

- **Eine MINOR-Version = ein Schwerpunkt.** Sie hat eine Headline, die man in einem Satz
  erzählen kann („Vorschüsse und Verpflichtungen eingeführt“). Kleinere Verbesserungen
  dürfen mitreisen, bestimmen aber nicht die Headline.
- **Lieber bündeln als aufblasen.** Mehrere kleine Schritte desselben Themas werden zu einer
  Version zusammengefasst. Ein Release pro Commit ist kein Ziel.
- **Im Zweifel die kleinere Stufe.** Reine Optik-Verbesserungen ohne neuen Ablauf sind PATCH,
  ein komplettes neues Erscheinungsbild ist MINOR, eine neue Bedienlogik der ganzen App MAJOR.
- Erhöht wird immer nur eine Stelle; die rechts davon gehen auf `0`
  (`0.10.1 → 0.11.0`, `1.3.4 → 2.0.0`).

## Phasen

| Bereich | Bedeutung |
|---------|-----------|
| `0.x.y` | Initiale Entwicklung. Im Familienalltag nutzbar, aber noch nicht öffentlich veröffentlicht. Funktionen und Datenformat können sich noch ändern. Neue Schwerpunkte erhöhen MINOR, Korrekturen PATCH – wie ab 1.0.0. |
| `1.0.0` | **Erste vollständige öffentliche Version.** Nicht: erste lauffähige Version. |
| `1.x.y` | Weiterentwicklung nach dem ersten Release. |
| `2.0.0` | Nächster großer Schritt, z. B. Cloud-Synchronisation oder Familienkonten. |

**Über KidsWallet** zeigt die Phase automatisch (`RELEASE_STAGE` in `src/js/core/appMetadata.ts`):
bei `0.x` „Vorabversion … auf dem Weg zu Version 1.0“, bei Vorabversionen mit Suffix
„Testversion … noch nicht final“, ab `1.0.0` keinen Hinweis.

## Definition von Version 1.0.0

1.0.0 wird gesetzt, sobald alle vier Bereiche abgeschlossen sind – nicht früher, aber auch
nicht später (keine weiteren Kriterien nachschieben):

- [ ] **Hero-Cards** – Überarbeitung der Hero-Cards auf Startseite und Wallet
  (Stand: Status-Chips vereinheitlicht in 0.10.0)
- [ ] **Buchungen** – Überarbeitung der Buchungsseite und -historie
  (Stand: Buchungsseite 0.3.0, Monatsübersicht 0.6.0, Bearbeiten 0.7.0)
- [ ] **Verpflichtungen** – Finalisierung (Stand: eingeführt in 0.7.0, Korrekturen in 0.10.1)
- [ ] **Mehrsprachigkeit** – alle Texte in de, en, fr, es, pt, inklusive Über KidsWallet,
  Datenschutz und Lizenzen (Stand: fr/es/pt fallen im Bereich „Über KidsWallet“ noch auf
  Englisch zurück)

Bis dahin werden Teilschritte als `0.11.0`, `0.12.0` … (neue Schwerpunkte) bzw. `0.x.1`
(Korrekturen) veröffentlicht. Ist ein Bereich abgeschlossen, hier abhaken.

## Version und Anzeige: eine Quelle

Die **einzige** Versionsquelle ist `version` in `package.json`. Alles andere wird abgeleitet:

| Anzeige | Woher |
|---------|-------|
| Über KidsWallet (Version, Build, Phasenhinweis) | `APP_VERSION`, `APP_BUILD`, `RELEASE_STAGE` aus `src/js/core/appMetadata.ts`, von Vite beim Build gesetzt |
| What's New nach einem Update | Eintrag mit genau `APP_VERSION` in `src/data/releaseNotes.json` |
| Release Notes (Archiv) | alle Einträge aus `src/data/releaseNotes.json`, sortiert nach Datum und SemVer |
| Android `versionName` / `versionCode` | `android/app/build.gradle` liest `package.json` |
| Build-Nummer | Anzahl der Git-Commits, überschreibbar mit `APP_BUILD` |

Die SemVer-Logik (Parsen, Vergleichen, Phase, Android-versionCode) liegt zentral in
`src/js/core/version.ts` und wird von App, Build und Tests gemeinsam verwendet. Der Vite-Build
bricht mit einer Fehlermeldung ab, wenn die Version nicht diesem Schema entspricht.

## Vorabversionen (vorbereitet, noch nicht aktiv)

Die Architektur unterstützt Vorabversionen mit Suffix. Sie werden aktuell **nicht** verwendet.

| Kanal | Beispiel | Zweck |
|-------|----------|-------|
| `dev` | `1.1.0-dev` | Entwicklungsstand der nächsten Version |
| `alpha` | `1.1.0-alpha` | Früher Teststand, Funktionen unvollständig |
| `beta` | `1.0.0-beta`, `1.0.0-beta2` | Funktional vollständig, wird getestet |
| `rc` | `1.2.0-rc1`, `1.2.0-rc.2` | Release Candidate, wird so veröffentlicht, wenn nichts auffällt |

- Reihenfolge: `dev` → `alpha` → `beta` → `rc` → finale Version. Eine Nummer ist optional
  (`beta`, `beta2` und `beta.2` sind erlaubt). Andere Suffixe lehnt der Build ab.
- Vorabversionen brauchen **keinen** eigenen Release-Notes-Eintrag; ohne Eintrag erscheint kein
  What's-New-Dialog. Die finale Version braucht immer einen.
- Android-`versionCode` = `MAJOR·1 000 000 + MINOR·10 000 + PATCH·100 + Kanal`
  mit Kanal `dev 0–9`, `alpha 10–29`, `beta 30–59`, `rc 60–98`, final `99`.
  Dadurch ist jede neuere Version – auch `1.0.0-rc1 → 1.0.0` – ein gültiges Update.
  MINOR und PATCH dürfen höchstens 99 sein. Die Berechnung existiert in `src/js/core/version.ts`
  und (für Android Studio ohne Node) in `android/app/build.gradle`; beide müssen übereinstimmen.

## Beispielabläufe

**Fehlerbehebung (PATCH)** – Ein Betrag wird falsch gerundet.
`0.10.1 → 0.10.2`, Release Notes: Headline „Beträge werden korrekt gerundet“ plus 1–3 weitere
Korrekturen.

**Neue Funktion (MINOR)** – Push-Benachrichtigungen für fällige Taschengelder.
`1.2.3 → 1.3.0`, Headline „Erinnerungen an fälliges Taschengeld“. Ein danach gefundener Fehler
in den Erinnerungen wird `1.3.1`.

**Mehrere Teilschritte eines Themas** – Hero-Card-Layout, neue Chips und Animation entstehen
über mehrere Tage. Sie werden **eine** Version (`0.11.0` „Neue Hero-Cards“), nicht drei.

**Weg zu 1.0.0** – Die letzten Kriterien sind erfüllt. Optional zuerst `1.0.0-rc1` auf dem
eigenen Gerät testen, dann `1.0.0` setzen und den Eintrag unten ausformulieren.

**Großer Umbau (MAJOR)** – Cloud-Synchronisation mit mehreren Geräten. `1.x.y → 2.0.0`;
Datenschutzerklärung zwingend prüfen, weil Daten das Gerät verlassen.

## Neue Version veröffentlichen

1. Stufe nach der Tabelle oben wählen und **nur** `package.json` ändern, z. B.
   `npm version minor --no-git-tag-version` (aktualisiert auch `package-lock.json`).
   App, What's-New-Dialog und Android-App übernehmen die Version automatisch.
2. Einen Eintrag oben in `src/data/releaseNotes.json` ergänzen: Version, Datum, eine
   `headline` (der Schwerpunkt der Version, wird hervorgehoben) und 2–4 `changes`, also
   insgesamt 3–5 Highlights, in allen Sprachen (de, en, fr, es, pt). Release-Notes-Seite
   und What's-New-Dialog zeigen denselben Eintrag, er wird nur einmal gepflegt.

   Schreibregeln für Eltern statt für Entwickler:
   - Kurze Stichpunkte (höchstens 60 Zeichen, kein Satzpunkt), z. B. „Vorschüsse eingeführt“,
     „Buchungen können bearbeitet werden“.
   - Beschreiben, was man jetzt tun kann – nicht, was technisch umgesetzt wurde
     (nicht „Datenmodell erweitert“, „Backup-Struktur angepasst“).
   - Einfache Sprache, keine Fachbegriffe.
3. Bringt die Version Funktionen mit, die Daten verarbeiten oder übertragen, die
   Datenschutzerklärung prüfen und anpassen. Danach `reviewedVersion` und `reviewedDate` in
   `src/data/privacyPolicy.json` setzen und die Änderung in den Release Notes erwähnen.
4. Bei MINOR/MAJOR prüfen, ob ein 1.0-Kriterium oben abgehakt werden kann.
5. `npm test` ausführen. Die Tests prüfen u. a. das Versionsschema, dass die Version aus
   `package.json` in den Release Notes vorhanden ist und keine Release Notes neuer sind.
6. Commit `chore(release): x.y.z`. Laufenden Dev-Server neu starten, da Vite die Version nur
   beim Start liest.

## Konsolidierung der Historie (Dezember 2026)

Bis 0.13.1 wurde fast jeder Entwicklungsschritt als eigene MINOR-Version gezählt; fünf
Versionen entstanden am selben Tag. Weil KidsWallet noch nicht öffentlich veröffentlicht war,
wurde die Historie nachträglich auf Schwerpunkte zusammengefasst: aus 14 wurden 11 Versionen,
die aktuelle Version ist **0.10.1** statt 0.13.1.

Warum nicht 0.13.x behalten? Die Nummer hätte suggeriert, dass KidsWallet 13 inhaltliche
Etappen hinter sich hat. Tatsächlich waren 0.10–0.12 Feinschliff, Meta-Seiten und ein Widget
desselben Tages. Die neue Zählung bildet echte Produktschritte ab und lässt bis 1.0.0
genug Raum für die offenen Kriterien.

Die Versionen bis 0.5.0 sind eine nachträgliche Interpretation: Der erste Build wurde am
01.04.2026 auf `gh-pages` veröffentlicht (Commits `a004c45`, `1c92dcc`), die Quellcode-Historie
auf `main` beginnt erst mit dem Import am 27.11.2026. Ab 0.6.0 sind alle Inhalte über Git belegt.

| Neu | Datum | Schwerpunkt | Bisher |
|-----|-------|-------------|--------|
| 0.1.0 | 2026-04-01 | Die erste Version: Kinderkonten, Taschengeld, Sparziele, PIN | 0.1.0 |
| 0.2.0 | 2026-04-02 | KidsWallet als App: Android, Web-App, Dunkelmodus, Akzentfarbe, Währung | 0.2.0 |
| 0.3.0 | 2026-11-25 | Neues Design für Startseite und Buchungen | 0.3.0 + 0.4.0 |
| 0.4.0 | 2026-11-26 | Hilfe in der App und fünf Sprachen | 0.5.0 |
| 0.5.0 | 2026-11-26 | Datensicherung | 0.6.0 |
| 0.6.0 | 2026-11-27 | Aktivität und Auswertungen | 0.7.0 |
| 0.7.0 | 2026-11-30 | Vorschüsse und Verpflichtungen | 0.8.0 + Teile von 0.9.0 und 0.11.0 |
| 0.8.0 | 2026-12-01 | Über KidsWallet: Neuigkeiten, Datenschutz, Lizenzen, Kontakt | Teile von 0.9.0 + 0.10.0 |
| 0.9.0 | 2026-12-01 | Android-Widget | 0.12.0 |
| 0.10.0 | 2026-12-01 | Neues Erscheinungsbild in KidsWallet-Blau | 0.13.0 + Teile von 0.11.0 |
| 0.10.1 | 2026-12-01 | Korrekturen: Akzentfarbe, Verpflichtungen | 0.13.1 |

Alte Commit-Nachrichten (`chore(release): 0.10.0` … `0.13.1`) bleiben unverändert; diese Tabelle
übersetzt sie. Bereits installierte Android-Apps (versionCode bis 1301) lassen sich weiterhin
aktualisieren, weil das neue versionCode-Schema für 0.10.1 den Wert 100 199 ergibt.

## Entwurf: Release Notes 1.0.0

Noch nicht in `src/data/releaseNotes.json` übernehmen. Erst mit dem Wechsel auf 1.0.0
eintragen, dann ausformulieren und übersetzen. Version 1.0.0 erzählt den Weg zur ersten
vollständigen Version auf einer Headline und höchstens vier Stichpunkten:

| Position | Themen |
|----------|--------|
| Headline | Erste vollständige Version von KidsWallet |
| 1 | Neue Hero-Cards: Guthaben und Status auf einen Blick |
| 2 | Überarbeitete Buchungen |
| 3 | Vorschüsse und Verpflichtungen fertiggestellt |
| 4 | Komplett in fünf Sprachen |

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
