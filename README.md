# KidsWallet

Taschengeld-Verwaltung für Kinder – Vanilla JavaScript, Vite und Capacitor (PWA und Android-App).

## Entwicklung

```bash
npm install
npm run dev        # Dev-Server: http://localhost:5173/kidswallet/
npm run build      # Web-Build (PWA) nach dist/
npm test          # Finanzregeln, Buchungen, Migration und Backups
npm run icons      # App-Icons (PWA, iOS, Android) aus src/js/brand.js neu erzeugen
```

## Markenidentität

Markenfarben und Wallet-Bildmarke sind zentral in [`src/js/brand.js`](src/js/brand.js)
definiert. Daraus entstehen Favicon, PWA- und Apple-Touch-Icon, das Android-Launcher-Icon
(inkl. monochromer Variante), der Splash-Screen und das Logo in Sidenav und „Über
KidsWallet“. Nach Änderungen an `brand.js` einmal `npm run icons` ausführen.
Die Markenfarbe ist unabhängig von der Nutzer- und Kinderfarbe.

Unter **Verwaltung → Darstellung** werden Farbschema und Akzentfarbe sofort übernommen
und lokal gespeichert, auch bei einer frei gewählten Farbe. Ein zusätzlicher
Speichern-Schritt ist nicht nötig.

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

KidsWallet ist noch nicht offiziell veröffentlicht und nutzt daher Vorabversionen (`0.x`).
Die Entwicklung begann Ende März 2026. Der erste Build wurde am 01.04.2026 auf dem Branch
`gh-pages` veröffentlicht (Commits `a004c45` und `1c92dcc`); dessen Hilfeseite dokumentiert
den damaligen Funktionsumfang. Die Quellcode-Historie auf `main` startet erst mit dem Import
am 27.11.2026. Die Versionen bis 0.6 sind deshalb eine nachträgliche, lückenlose
Interpretation: Die belegten Funktionsblöcke wurden plausibel auf einzelne Versionen verteilt.

| Version | Datum | Inhalt | Grundlage |
|---------|-------|--------|-----------|
| 0.1.0 | 2026-04-01 | Erste Version: Kinderkonten, Taschengeld-Regeln, Ausgaben, Sparziele, PIN, Hilfe, Web-App | Build auf `gh-pages` |
| 0.2.0 | 2026-04-02 | Android-App mit App-Icon, Icon-Korrektur, Dunkelmodus, Akzentfarbe, Währungssymbol | `gh-pages`-Build und Android-Projekt im Backup |
| 0.3.0 | 2026-11-25 | Neues Design: Startseite, Bottom Sheets, Mobile-Optimierung | Überarbeitung vor dem Import |
| 0.4.0 | 2026-11-25 | Buchungsseite, Sparziel-Symbole, Farbschema hell/dunkel/System | Überarbeitung vor dem Import |
| 0.5.0 | 2026-11-26 | Kontext-Hilfe, fünf Sprachen, optionaler selbst gewählter PIN | Überarbeitung vor dem Import |
| 0.6.0 | 2026-11-26 | Datensicherung und Wiederherstellung | Überarbeitung vor dem Import |
| 0.7.0 | 2026-11-27 | Aktivitätsdiagramm und Monatsübersicht der Buchungen | Git |
| 0.8.0 | 2026-11-27 | Vorschüsse, Sparziel-Kauf zum tatsächlichen Preis, Statusschalter für Taschengeld | Git |
| 0.9.0 | 2026-11-30 | Verpflichtungen, bearbeitbare Buchungen, Über KidsWallet mit Release Notes, Datenschutz und Lizenzen | Git |
| 0.10.0 | 2026-12-01 | Kürzere Release Notes, Datenschutz-Zusammenfassung und Kontakt, verständliche Lizenzseite | Git |
| 0.11.0 | 2026-12-01 | Ruhigere Formulare ohne Layout-Sprünge, gesperrte Vorschuss-Regeln bei offenem Vorschuss, einheitliche Status-Chips | Git |
| 0.12.0 | 2026-12-01 | Android-Widget für das verfügbare Guthaben eines Kindes | Git |
| 0.13.0 | 2026-12-01 | Neue Markenidentität: Wallet-App-Icon, KidsWallet-Blau, kurzer Splash-Screen, Sidenav mit Markenbereich | Git |
| 0.13.1 | 2026-12-01 | Fehlerbehebungen: Akzentfarbe ohne Speichern-Button, individuelle Beteiligung bei Verpflichtungen nur bei „Individuell“ erforderlich | Git |

Mit dem ersten öffentlichen Release folgt 1.0.0. Strategie, Kriterien für 1.0.0 und der
Ablauf für neue Versionen stehen in [docs/VERSIONING.md](docs/VERSIONING.md).
Die einzige Versionsquelle ist `package.json`:
Vite stellt sie der App bereit, und die Android-App leitet `versionName` sowie
`versionCode` (`major·10000 + minor·100 + patch`) in `android/app/build.gradle` daraus ab.
Die Build-Nummer ist die Anzahl der Git-Commits und lässt sich über die
Umgebungsvariable `APP_BUILD` überschreiben.

Unter **Über KidsWallet** finden sich außerdem die Datenschutzerklärung und die Liste der
verwendeten Open-Source-Komponenten. Die Liste wird beim Build automatisch aus den direkten
Abhängigkeiten in `package.json` und den installierten Paketen erzeugt
(`scripts/app-info.mjs`, virtuelles Modul `virtual:licenses`) und muss nicht gepflegt werden.
Die Seite zeigt zuerst einige „Wichtige Komponenten“ mit kurzer Erklärung; welche das sind,
legt `KEY_COMPONENTS` in `src/js/views/admin/AdminLicensesView.js` fest (Texte unter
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
der Hero-Karten. Regeln und
Berechnungslogik stehen ausschließlich im Einstellungsdialog und in der Kontext-Hilfe. Der Dialog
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

## Web-Veröffentlichung

Jeder Push auf `main` baut die PWA per GitHub Actions und veröffentlicht sie auf `gh-pages`.
Die Live-Seite ist unter https://drewsrob.github.io/kidswallet/ erreichbar. Der Workflow lässt sich
außerdem im GitHub-Reiter **Actions** manuell starten.

## Android Build

Die Android-App wird vollständig aus VS Code bzw. dem Terminal gebaut und installiert – Android Studio ist
für die tägliche Entwicklung nicht nötig.

| Befehl | Beschreibung |
|---|---|
| `npm run android:sync` | Web-App für Android bauen und mit `npx cap sync android` ins Android-Projekt übernehmen |
| `npm run android:build` | Sync und Debug-APK erstellen (`android/app/build/outputs/apk/debug/`) |
| `npm run android:install` | Debug-APK bauen und auf dem angeschlossenen Smartphone **aktualisieren** (`adb install -r`), anschließend starten |
| `npm run android:release` | Sync und Release-APK erstellen (`android/app/build/outputs/apk/release/`, unsigniert) |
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
- **Release:** Die Release-APK ist unsigniert. Für die Verteilung muss sie mit einem eigenen Keystore
  signiert werden.
- **Maven Central:** `android/build.gradle` bezieht Maven-Central-Artefakte zuerst über `repo1.maven.org`,
  weil `repo.maven.apache.org` in manchen Netzen mit 403 antwortet.

Die Logik liegt in [`scripts/android.mjs`](scripts/android.mjs).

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
