# KidsWallet

Taschengeld-Verwaltung für Kinder – TypeScript ohne Framework, Vite und Capacitor (PWA und Android-App).

## Entwicklung

```bash
npm install
npm run dev        # Dev-Server: http://localhost:5173/kidswallet/
npm run build      # Typprüfung und Web-Build (PWA) nach dist/
npm run typecheck  # Nur Typprüfung (tsc, strict)
npm test          # Finanzregeln, Buchungen, Migration und Backups
npm run icons      # App-Icons (PWA, iOS, Android) aus src/js/ui/brand.ts neu erzeugen
```

Lighthouse-Messungen sollten den Produktions-Build verwenden: `npm run build` und
anschließend `npm run preview` starten und `http://localhost:4173/kidswallet/` prüfen.
Der Entwicklungsserver liefert nicht dieselben optimierten Dateien aus.

Deutsch und Englisch stehen als Fallback bereit; weitere Sprachen werden bei Bedarf
geladen und für den Offline-Betrieb vom PWA-Service-Worker vorgehalten.

## Projektstruktur und Dokumentation

Unter `src/js/` bleiben nur `app.ts` (Start und Router) und `app.html` direkt liegen.
Die übrigen Module sind nach Aufgabe gruppiert:

| Ordner | Inhalt |
|---|---|
| `core/` | App-Metadaten, Version, Sprache, State, Sicherheit, Fehleranzeige und PWA-Updates |
| `data/` | Lokale API und deren öffentlicher Einstieg |
| `domain/` | Datenmodell, Finanzregeln, Validierung, Status und Auswertungen |
| `ui/` | Gemeinsame Darstellung: Marke, Farben, Theme, Icons, Templates, Skeletons und Hilfe |
| `services/` | Backups, Release Notes, Dateitransfer und Android-Widget |
| `components/`, `views/` | Wiederverwendbare Komponenten bzw. Seiten, jeweils mit eigenem Template und CSS |

Neben `src/js/` liegt `src/migrations/`: Schema-Versionierung und Migrationen der gespeicherten
Daten (siehe [Datenschema und Migrationen](#datenschema-und-migrationen)).
Die CSS-Kaskade ist über `@layer` geordnet: `reset → tokens → theme → base → layout → ui →
motion → components → views → utilities`. Spätere Ebenen gewinnen unabhängig von Spezifität
und Ladereihenfolge der nachgeladenen View-Chunks. Die Reihenfolge ist einmalig in
[`index.html`](index.html) deklariert (vor allen Stylesheets); jede CSS-Datei schreibt ihre
Regeln in genau eine Ebene, z. B. `@layer components { … }`.

Tests bleiben direkt neben dem zugehörigen Modul. Aktuelle Dokumentation steht in diesem
README und unter [`docs/`](docs/). Frühere About-/UX-Implementierungsberichte und Mockups
liegen gekennzeichnet unter [`docs/archive/`](docs/archive/). Sie sind nicht für Build oder
Betrieb erforderlich und beschreiben teilweise überholte Stände; sie bleiben nur als
historische Referenz erhalten.

## Datenschema und Migrationen

Jeder gespeicherte Datenstand, jedes Backup und jeder Export enthält eine `schemaVersion`.
Beim Start und beim Import eines Backups hebt `migrateToLatest()` ([src/migrations/](src/migrations/))
ältere Daten schrittweise auf das aktuelle Schema (V1 → V2 → …, ein Schritt je Datei). Daten
ohne Angabe gelten als Schema 1, damit auch sehr alte Backups importierbar bleiben.

Schlägt eine Migration fehl, bleiben die vorhandenen Daten unverändert. Die App zeigt einen
Hinweis und protokolliert den Fehler. Neue IDs tragen ein Typ-Präfix (`child_`, `txn_`, `goal_`,
`advance_`, `obligation_`, …), Verknüpfungen laufen ausschließlich über IDs. Entitäten,
Beziehungen und das Vorgehen für neue Migrationen beschreibt [docs/schema.md](docs/schema.md).

## Markenidentität

Markenfarben und Wallet-Bildmarke sind zentral in [`src/js/ui/brand.ts`](src/js/ui/brand.ts)
definiert. Daraus entstehen Favicon, PWA- und Apple-Touch-Icon, das Android-Launcher-Icon
(inkl. monochromer Variante), der Splash-Screen und das Logo in Sidenav und „Über
KidsWallet“. Nach Änderungen an `brand.ts` einmal `npm run icons` ausführen.
Die Markenfarbe ist unabhängig von der Nutzer- und Kinderfarbe.

Unter **Verwaltung → Darstellung** werden Farbschema und Farben aus der Auswahlliste
sofort übernommen und lokal gespeichert. Eine eigene Farbe lässt sich über Farbton,
Sättigung und Helligkeit oder als Hex-Farbcode entwerfen und erst mit **Speichern**
übernehmen. Sie erscheint danach als **Eigene Farbe** in der Auswahlliste und bleibt
beim Wechsel zu einem Farbvorschlag erhalten. Erneutes Speichern ersetzt diesen einen
eigenen Farbplatz. Die Farbauswahl öffnet bis 600 CSS-Pixel Breite als Bottom-Sheet,
darüber als Dialog; **Abbrechen** übernimmt den Entwurf nicht.

**Reduzierte Bewegung** (System / An / Aus) wird ebenfalls sofort übernommen und lokal
gespeichert (`kidswallet-motion`, auch im Backup). `ui/motion.ts` setzt den wirksamen
Zustand als `data-motion="reduce"` auf `<html>`; bei **System** folgt er live
`prefers-reduced-motion`. CSS-Regeln für reduzierte Bewegung hängen deshalb an
`:where(:root[data-motion="reduce"])` statt an der Media-Query, JavaScript-Animationen
fragen `prefersReducedMotion()`.

Text auf Farbflächen wird in beiden Themes auf WCAG-AA-Kontrast (mindestens 4,5:1)
abgestimmt. Unterstützte Browser wählen mit CSS `contrast-color()` Schwarz oder Weiß
für gefüllte Buttons und Toasts; ältere Browser und Android-WebViews behalten die
kontrastgeprüften Farbpaare als Fallback. Verläufe, transparente Avatar-/Hinweisflächen und
die Einnahme-/Ausgabe-Buttons (eine Schrift für Grund-, Hover- und Active-Fläche) nutzen
weiterhin berechnete Farbpaare, da `contrast-color()` nur eine einzelne Fläche kennt.

Flächen sind in beiden Themes gleich gestuft: Seite und vertiefte Flächen sind dunkler als
Cards (hell etwa 1,23:1, dunkel etwa 1,36:1). Vertiefte Kacheln in Cards bekommen im hellen
Theme zusätzlich eine feine Kante. Ränder von Eingabefeldern und Schaltern sowie die aktive
Option von Umschaltern erreichen mindestens 3:1. Ist im Betriebssystem „Mehr Kontrast“ aktiv
(`prefers-contrast: more`), werden Texte kräftiger und Trennlinien sowie Card-Kanten so
deutlich wie Bedienelemente.

## Release Notes und Neuerungen nach Updates

Unter **Verwaltung → Über KidsWallet → Release Notes** stehen die Neuerungen,
neueste Einträge zuerst. Die reine Informationsseite ist auch ohne PIN direkt erreichbar.
Beim Start erscheint das bestehende Bottom-Sheet mit den Neuerungen der aktuellen Version,
wenn diese noch nicht bestätigt wurde (auch beim ersten Start).
**Alles klar** oder **Alle Release Notes anzeigen** speichert die Bestätigung lokal;
Escape oder Android-Zurück bestätigt nicht. Nach einer Bestätigung erscheint das Sheet
bei weiteren Starts derselben Version nicht erneut.

Die gemeinsame Versionsquelle für About und Neuerungen ist `package.json` (`version`),
die Vite beim Build übernimmt. Für eine Veröffentlichung diese Version erhöhen und in
`src/data/releaseNotes.json` einen Eintrag mit derselben Version, dem Veröffentlichungsdatum
(`YYYY-MM-DD`), einer hervorgehobenen `headline` (wichtigste Neuerung) und 2–4 kurzen
`changes` ergänzen – zusammen 3–5 Highlights, formuliert für Eltern statt für Entwickler
(siehe [docs/VERSIONING.md](docs/VERSIONING.md)). Release Notes und What's New nutzen
denselben Eintrag. Texte enthalten die Übersetzungen unter `de`, `en`, `fr`, `es` und `pt`; reine Text-Einträge
werden ebenfalls unterstützt. Fehlende Übersetzungen fallen auf Englisch bzw. Deutsch zurück.
Alte Einträge bleiben im Archiv; Änderungen am Anwendungscode sind nicht erforderlich.

## Versionierung, Datenschutz und Lizenzen

KidsWallet folgt Semantic Versioning (`MAJOR.MINOR.PATCH`) und ist noch nicht öffentlich
veröffentlicht (`0.x`). Version 1.0.0 ist die erste vollständige öffentliche Version.
Regeln für MAJOR/MINOR/PATCH, die Kriterien für 1.0.0, vorbereitete Vorabversionen
(`-dev`, `-beta`, `-rc1`), der Ablauf für neue Versionen und die Herkunft der früheren
Versionen stehen in [docs/VERSIONING.md](docs/VERSIONING.md). Die Versionshistorie selbst
wird nur in `src/data/releaseNotes.json` gepflegt.

Die einzige Versionsquelle ist `package.json`:
Vite stellt sie der App bereit (About, Release Notes, What's New), und die Android-App
leitet `versionName` sowie `versionCode` in `android/app/build.gradle` daraus ab.
Die Build-Nummer ist die Anzahl der Git-Commits und lässt sich über die
Umgebungsvariable `APP_BUILD` überschreiben.

Unter **Über KidsWallet** finden sich außerdem die Datenschutzerklärung und die Liste der
verwendeten Open-Source-Komponenten. Die Liste wird beim Build automatisch aus den direkten
Abhängigkeiten in `package.json` und den installierten Paketen erzeugt
(`scripts/app-info.mjs`, virtuelles Modul `virtual:licenses`) und muss nicht gepflegt werden.
Die Seite zeigt zuerst einige „Wichtige Komponenten“ mit kurzer Erklärung; welche das sind,
legt `KEY_COMPONENTS` in `src/js/views/admin/admin-licenses-view/admin-licenses-view.ts` fest (Texte unter
`licenses.key.*`). Ein Eintrag erscheint nur, wenn das Paket in der erzeugten Liste vorkommt;
Version und Lizenz kommen immer aus der erzeugten Liste. Die vollständige Liste ist
standardmäßig eingeklappt. Kurze Erklärungen zu Lizenztypen stehen unter `licenses.types.*`.
Die Datenschutzerklärung muss angepasst werden, sobald Funktionen Daten übertragen,
zum Beispiel eine Cloud-Synchronisation. Sie beschreibt das Verhalten der App, nicht den
Hosting-Anbieter, und bleibt deshalb bei einem Anbieterwechsel gültig. Nach jeder Prüfung
Version und Datum in `src/data/privacyPolicy.json` aktualisieren (angezeigt als „Stand“).
Der Kontakt-Link stammt aus `bugs` in `package.json` (`url` und optional `email`).

## Vorschüsse

Ein Vorschuss bildet den Familienalltag ab: Dem Kind fehlt für einen Kauf ein kleiner Betrag,
ein Elternteil streckt ihn vor, und der vorgestreckte Betrag wird später aus dem Taschengeld
ausgeglichen. Es handelt sich bewusst nicht um ein Kredit- oder Schuldenmodell. Die internen
Bezeichner (`debt`, `debt_repayment`, `maxDebt` …) bleiben aus Kompatibilitätsgründen
(Datenformat, Backups) unverändert; sichtbar ist ausschließlich die Vorschuss-Sprache.

Im Kinderkonto lassen sich unter **Vorschüsse** pro Kind Vorschüsse freigeben,
ein hartes Vorschusslimit und ein Gebührenmodell festlegen. Standardmäßig sind neue Vorschüsse
deaktiviert. Das Limit umfasst den offenen Vorschuss und offene Vorschussgebühren gemeinsam. Reicht es
einschließlich der einmaligen Gebühr nicht, wird die gesamte Ausgabe ohne Teilbuchung abgelehnt.
Eine neue Vorschussgebühr entsteht erst wieder, nachdem der vorherige Vorschuss vollständig ausgeglichen wurde.

Guthaben (`child.balance`, nie negativ) und offener Vorschuss (`child.debt.principal` / `fees`) sind getrennt.
„Guthaben nach Ausgleich“ (intern Netto-Saldo) ist Guthaben minus offener Vorschuss. Bei einer Ausgabe
wird nur der fehlende Betrag als Vorschuss aufgenommen. Ein vorhandener negativer Alt-Saldo wird einmalig
durch eine sichtbare Vorschussbuchung übernommen; der Netto-Saldo bleibt unverändert. Ein offener Vorschuss
sperrt seine Vorschuss-Regeln bis zum vollständigen Ausgleich (einschließlich Gebühren).
Freigabe-Schalter, Limit, Gebührenmodell, Gebühr und automatischer Ausgleichsanteil bleiben
einsehbar, sind aber deaktiviert; eine Info-Card erklärt die Sperre. Auch die lokale API
weist das Speichern von Regeln bei offenem Vorschuss zurück. Nach vollständigem manuellem
oder automatischem Ausgleich sind die Einstellungen wieder bearbeitbar. Offene Verpflichtungen
allein sperren die Einstellungen nicht und können weiterhin unabhängig angelegt werden.

Automatisches Taschengeld wird vollständig als Einnahme gebucht. Im Modell **Automatischer Teilausgleich**
(intern weiterhin `feeModel: 'interest'`) gleicht der konfigurierte Anteil (0–100 %, centgenau gerundet)
den offenen Vorschuss aus; der Vorschuss wächst nicht. Beispiel: 5 € Vorschuss, 2,50 € Taschengeld,
10 % Ausgleichsanteil ergeben 4,75 € noch auszugleichen und 2,25 € neues Guthaben. Bei den Modellen **Keine Gebühren**
und **Feste Gebühr** werden bis zu 100 % des Taschengelds zum Ausgleich eingesetzt. Jeder Ausgleich ist auf
den offenen Vorschuss begrenzt; Gebühren werden zuerst ausgeglichen. Manuelle Einnahmen bleiben Guthaben
und können mit **Vorschuss ausgleichen** ausdrücklich eingesetzt werden.

Vorschuss (`advance`), Vorschussgebühr (`loan_fee`), Vorschussausgleich (`debt_repayment`) und Taschengeld
(`allowance`) bleiben eigene Buchungen. `groupId` verknüpft zusammengehörige Vorgänge;
`cashChange`, `principalChange`, `feeChange`, `balanceAfter` und `debtAfter` dokumentieren
die jeweiligen Auswirkungen. Ausgleichsbuchungen zum Taschengeld referenzieren zusätzlich dessen
`sourceTransactionId` und den angewendeten Prozentsatz. `financialStatus` in der lokalen API
liefert verfügbare Mittel, Vorschusskomponenten, Netto-Saldo, Regeln und Ausgleichsart
(`repaymentMode`: `percent` oder `full`) auch für eine spätere Kinderansicht.
`previewAllowanceRepayment(child, betrag)` berechnet mit derselben Logik wie die Buchung, wie
viel einer Taschengeldzahlung ausgleicht und gutgeschrieben wird. `getDebtProgress(buchungen)` liefert
für den aktuellen Vorschussvorgang (seit der offene Vorschuss zuletzt bei 0 lag) den insgesamt
vorgestreckten und den bereits ausgeglichenen Betrag. `getRepaymentProgress(kind, buchungen)` fasst das als
`{open, repaid, total, percent}` zusammen (ursprünglicher Vorschuss = offen + ausgeglichen, inkl. Vorschussgebühren).
Eine Kinderansicht wird noch nicht eingeblendet.

Übersichtsseiten zeigen nur den Zustand: Die Karte **Vorschüsse** nennt offenen Vorschuss, ursprünglichen
Vorschuss und Vorschusslimit sowie einen Fortschrittsbalken („1,80 € von 8,00 € ausgeglichen“); die Hero-Karte
zeigt nur Name und verfügbares Guthaben, offene Vorschüsse und Verpflichtungen erscheinen dort lediglich als
kleine Status-Chips („Vorschuss: 4,48 €“, „Verpflichtungen: 13,50 €“). Startseite und Wallet
verwenden dafür dieselbe Komponente: transparente Kapseln in der Schriftfarbe der Hero-Karte,
nebeneinander mit flexiblem Zeilenumbruch. Fortschrittswerte und Zusatzinfos bleiben außerhalb
der Wallet-Hero-Karte; nur die Kinderkarte der Startseite zeigt zusätzlich die aktiven Sparziele
(Anzahl, nächstgelegenes Ziel mit Fortschritt). Regeln und
Berechnungslogik stehen ausschließlich im Einstellungsdialog und in der Kontext-Hilfe. Solange ein
Vorschuss offen ist, zeigt **Vorschüsse verwalten** nur den Hinweis, dass die Regeln bis zum
vollständigen Ausgleich gesperrt sind. Der Dialog
**Vorschuss ausgleichen** bietet eine Schnellauswahl (1, 2, 5 €, „Vollständig“ = min(Guthaben, offener Vorschuss));
freie Eingabe bleibt möglich.

Auswertungen zählen Vorschuss und Ausgleich separat als Finanzierungstransfers, nicht erneut als
Einnahmen bzw. Ausgaben. Gebühren sind Ausgaben. Backups der Version 2 erhalten Regeln,
Vorschusskomponenten und Buchungsverknüpfungen; Version 1 kann weiterhin importiert werden.
Die Anwendung nutzt die lokale Datenschicht (Browser und Android), nicht die historische
Server-API.

## Verpflichtungen / Ersatzleistungen

Die eigene Wallet-Karte **Verpflichtungen** erfasst Beteiligungen eines Kindes an einem
entstandenen Schaden, etwa einem beschädigten oder verlorenen Gegenstand. Eine Verpflichtung ist
weder ein Vorschuss noch ein Darlehen. Eltern beantworten mit dem bestehenden optionalen
PIN-Schutz nur zwei Fragen: Wie hoch war der **Gesamtschaden**, und welche **Beteiligung des
Kindes** gilt? Zur Auswahl stehen 5 %, 10 %, 25 %, 50 %, 100 % oder individuell 0–100 %
(höchstens zwei Nachkommastellen). Dazu kommen ein Titel und eine optionale Beschreibung.
Das Feld **Individuelle Beteiligung** bleibt sichtbar, ist aber nur bei **Individuell**
aktiv und erforderlich. Bei festen Prozentwerten wird es nicht geprüft.

Der **zu ersetzende Betrag** = Gesamtschaden × Beteiligung wird bei jeder Eingabe live
berechnet und kaufmännisch auf Cent gerundet (50 % von 20 € = 10 €). Ergibt sich 0 € (z. B. 0 %),
wird keine Verpflichtung angelegt. Ein Tilgungssatz ist nicht konfigurierbar.

Verpflichtungen werden in `obligations` gespeichert (`id`, `childId`, `title`, `description`,
`damageAmount`, `sharePercent`, `originalAmount`, `openAmount`, `createdAt`, `completedAt`).
Mehrere offene Verpflichtungen pro Kind sind erlaubt. Die Karte zeigt die Anzahl offener
Verpflichtungen, den offenen Gesamtbetrag und eine kompakte Liste (älteste zuerst) mit Titel,
offenem Betrag, Erstelldatum und Fortschrittsbalken; „… ausgeglichen“ erscheint erst nach der
ersten Tilgung. Beschreibung, Schaden und Beteiligung bleiben gespeichert, erscheinen aber nicht
in der Übersicht. Regeln wie Vorrang und Vorschuss-Sperre erklärt die Kontext-Hilfe. Das Anlegen verändert weder Guthaben
noch Vorschüsse. Verpasste Taschengeldzahlungen werden vor dem Anlegen abgerechnet und nicht
rückwirkend angerechnet.

Jede automatische Auszahlung läuft in dieser Reihenfolge:
1. Vollständiges Taschengeld als `allowance` buchen.
2. **100 % des Taschengelds** tilgen die offenen Verpflichtungen nach FIFO (älteste zuerst),
   jeweils höchstens bis zum offenen Betrag. Pro getilgter Verpflichtung entsteht eine eigene
   `obligation_repayment`-Buchung mit Reststand.
3. Erst ein danach verbleibender Rest gleicht nach den Vorschussregeln einen offenen Vorschuss aus.
4. Was übrig bleibt, wird dem Guthaben gutgeschrieben.

Solange mindestens eine Verpflichtung offen ist, sind **keine neuen Vorschüsse** möglich
(`advancesBlockedByObligations`); ein bestehender Vorschuss bleibt unverändert. Manuelle
Einnahmen lösen keine Tilgung aus. Verpflichtungsbuchungen sind nicht editierbar. Bei 0 € wird eine
Verpflichtung automatisch abgeschlossen. Die Wallet-Karte zeigt nur offene Verpflichtungen (ohne
offene den Empty State). Abgeschlossene bleiben gespeichert und sind über „Alle Buchungen“
nachvollziehbar: Tilgungen erscheinen dort kompakt als „Verpflichtung −2,50 €“; aufklappbare Details
nennen Titel, ursprünglichen Betrag, noch offenen Betrag und Erstellungsdatum. Für jede abgeschlossene
Verpflichtung erscheint ein grüner Eintrag „Verpflichtung
abgeschlossen“. Dieser Eintrag wird aus `completedAt` abgeleitet, ist keine Buchung und fließt nicht in
Summen ein. Die Gesamtübersicht unter „Alle Buchungen“ zeigt Einnahmen, Ausgaben und Saldo sowie – falls
vorhanden – offenen Vorschuss und offene Verpflichtungen. Backups enthalten Verpflichtungen und
Tilgungsbuchungen. Verpflichtungen aus dem früheren Tilgungssatz-Modell (ohne `damageAmount`/
`sharePercent`) bleiben importierbar und werden ab sofort ebenfalls mit dem vollen Taschengeld
getilgt. Ersatzleistungen zählen in den Auswertungen als Ausgaben.

## Entwicklungsablauf & Web-Veröffentlichung

Neue Arbeit entsteht auf einem Feature-Branch (z. B. `feature/css-aufteilung`, `fix/...`) und kommt
per Pull Request nach `main`:

1. Branch anlegen, committen, pushen.
2. Jeder Push auf einen Branch startet den Workflow **CI** (`.github/workflows/ci.yml`):
   `npm ci` → `npm run typecheck` → `npm test` → `vite build` – auf Linux, also mit
   Beachtung der Groß-/Kleinschreibung von Dateinamen.
3. Pull Request nach `main` öffnen; gemergt wird erst, wenn **Typecheck, Tests & Build** grün ist.
4. Jeder Push auf `main` (also jeder Merge) führt dieselbe CI erneut aus und veröffentlicht die PWA
   anschließend auf `gh-pages` (`.github/workflows/deploy.yml`).

Die Live-Seite ist unter https://drewsrob.github.io/kidswallet/ erreichbar. Beide Workflows lassen sich
außerdem im GitHub-Reiter **Actions** manuell starten.

### Web-Updates und Offline-Cache

Vite versieht JavaScript und CSS mit Inhalts-Hashes. Der Service Worker hält den vollständigen
App-Build offline bereit. Die Registrierung in `src/js/core/pwa.ts` umgeht für Worker-Updates
den HTTP-Cache und prüft beim Start, bei Rückkehr zur App, nach erneuter Netzwerkverbindung
und stündlich, solange die App sichtbar und online ist.
Sobald ein neuer Worker übernimmt, lädt eine bereits kontrollierte Seite einmal automatisch
neu. Die Erstinstallation löst keinen zusätzlichen Reload aus. Alte App-Caches werden
bereinigt; Kinderkonten, Buchungen und Einstellungen im lokalen Speicher bleiben erhalten.
Ein automatischer Reload kann noch nicht gespeicherte Formulareingaben verwerfen.

Nach einem erfolgreichen Pages-Deployment ist kein Cache-Leeren nötig. Bei der erstmaligen
Umstellung von einer alten, bereits geöffneten App kann noch ein gewöhnliches Neuladen
notwendig sein, bis auch die neue Update-Logik geladen ist. Offline bleibt bis zur nächsten
Verbindung der zuletzt vollständig geladene Build verfügbar. Auf Android wird kein Web-Worker
registriert; dort kommen Updates weiterhin mit der APK.

`public/_headers` wird von GitHub Pages nicht ausgewertet. Das Update-Verhalten hängt deshalb
nicht von diesen Header-Regeln ab.

## Android Build

Die Android-App wird vollständig aus VS Code bzw. dem Terminal gebaut und installiert – Android Studio ist
für die tägliche Entwicklung nicht nötig.

| Befehl | Beschreibung |
|---|---|
| `npm run android:sync` | Web-App für Android bauen und mit `npx cap sync android` ins Android-Projekt übernehmen |
| `npm run android:build` | Sync und Debug-APK erstellen (`android/app/build/outputs/apk/debug/`) |
| `npm run android:install` | Debug-APK bauen und auf dem angeschlossenen Smartphone **aktualisieren** (`adb install -r`), anschließend starten |
| `npm run android:release` | Sync und **signierte** Release-APK erstellen, Signatur prüfen und nach `releases/KidsWallet-<Version>.apk` kopieren |
| `npm run android:keystore` | Einmalig den Release-Signaturschlüssel anlegen (siehe „Release-APK verteilen“) |
| `npm run android:run` | `npx cap run android` – Auswahl von Gerät oder Emulator |

Alle Befehle stehen auch als VS-Code-Tasks bereit: **Terminal → Run Task → Android …**
(„Android Install“ ist der Standard-Build-Task, `Strg+Umschalt+B`).

Täglicher Ablauf:

```bash
npm run android:install
```

### Hinweise

- **Daten bleiben erhalten:** `android:install` aktualisiert die vorhandene Installation. localStorage mit
  Kindern, Buchungen, Sparzielen, Regeln und Einstellungen bleibt bestehen. Die App wird nie automatisch
  deinstalliert – auch nicht, wenn die installierte Version mit einem anderen Schlüssel signiert wurde.
  In diesem Fall bricht das Skript ab und lässt die Installation unverändert. Ein Update erfordert denselben
  Signaturschlüssel; für Debug-Builds ist das `%USERPROFILE%\.android\debug.keystore` des Rechners, auf dem
  die installierte Version gebaut wurde.
- **Gerät:** USB-Debugging aktivieren und das Smartphone verbinden. Das Gerät wird vor dem Build geprüft.
  Bei mehreren Geräten das Ziel mit der Umgebungsvariable `ANDROID_SERIAL` festlegen. Bricht die
  ADB-Verbindung ab, startet das Skript den ADB-Server neu und versucht es noch einmal.
- **Voraussetzungen:** Android SDK (gefunden über `ANDROID_HOME`, `ANDROID_SDK_ROOT`, `android/local.properties`
  oder den Standardpfad) und JDK 21 (`JAVA_HOME`, sonst das JDK von Android Studio). `adb` muss nicht im
  `PATH` liegen.
- **Web-Build:** Die Android-Befehle bauen mit `npm run build:android` (Basis `/` statt `/kidswallet/`).
  `dist/` enthält danach den Android-Build; für die PWA vor dem Deployment erneut `npm run build` ausführen.
- **Release:** Siehe „Release-APK verteilen“ unten.
- **Maven Central:** `android/build.gradle` bezieht Maven-Central-Artefakte zuerst über `repo1.maven.org`,
  weil `repo.maven.apache.org` in manchen Netzen mit 403 antwortet.

Die Logik liegt in [`scripts/android.mjs`](scripts/android.mjs).

### Release-APK verteilen

Für die Weitergabe an andere wird die Release-APK mit einem eigenen Schlüssel signiert.

1. **Einmalig:** `npm run android:keystore` erzeugt den Schlüssel unter
   `%USERPROFILE%\.android\kidswallet-release.jks` und die Zugangsdaten in `android/keystore.properties`.
   Beide Dateien sind nicht im Repository. Das Skript überschreibt keinen vorhandenen Schlüssel.
2. **Je Version:** `npm run android:release` baut die APK, prüft die Signatur und legt sie als
   `releases/KidsWallet-<Version>.apk` ab (von Git ignoriert). Diese Datei verteilen.

Wichtig:

- **Schlüssel sichern:** Keystore und `keystore.properties` zusammen sicher aufbewahren (z. B. im
  Passwortmanager). Updates lassen sich nur mit demselben Schlüssel installieren. Geht er verloren, müssen
  alle Empfänger die App deinstallieren und verlieren dabei ihre Daten.
- **Installation:** Empfänger müssen die Installation aus unbekannten Quellen erlauben. Neue Versionen
  einfach über die vorhandene App installieren – die Daten bleiben erhalten. Dafür vor jeder Verteilung
  die Version erhöhen, da Android keine gleiche oder ältere `versionCode` akzeptiert.
- **Debug vs. Release:** `android:install` installiert weiterhin die Debug-APK (Debug-Schlüssel). Debug- und
  Release-Build lassen sich nicht gegenseitig aktualisieren; ein Wechsel erfordert Deinstallation, also
  vorher ein Backup in der App erstellen.

### Android-Startbildschirm-Widget

Nach dem Update KidsWallet einmal öffnen. Dann auf dem Startbildschirm lange drücken,
unter **Widgets → KidsWallet → Verfügbares Guthaben** ein Kind auswählen. Das Widget
belegt standardmäßig eine Spalte und eine Zeile. Je nach Launcher lässt es sich auf
zwei Spalten verbreitern. Falls ein vorhandenes Widget nach dem Update noch größer
ist, kann es verkleinert oder neu hinzugefügt werden. Für weitere Kinder lässt sich
jeweils ein eigenes Widget platzieren. Ein Tipp öffnet das zugehörige Wallet.

Das Widget zeigt Name und verfügbares Guthaben mit der Kinderfarbe. Es übernimmt
gespeicherte Änderungen direkt aus der App. Fälliges Taschengeld wird wie bisher
in der App verarbeitet, nicht durch einen Hintergrunddienst des Widgets. Das Widget
speichert nur eine lokale Ansichts-Kopie ohne Buchungen, Vorschuss- oder
Verpflichtungsdetails. In der PWA gibt es dieses Widget nicht.
