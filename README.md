# KidsWallet

Taschengeld-Verwaltung für Kinder – Vanilla JavaScript, Vite und Capacitor (PWA und Android-App).

## Entwicklung

```bash
npm install
npm run dev        # Dev-Server: http://localhost:5173/kidswallet/
npm run build      # Web-Build (PWA) nach dist/
npm test          # Finanzregeln, Buchungen, Migration und Backups
```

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
bleibt auch nach dem Abschalten neuer Vorschüsse bestehen. Ein aktives Limit kann nicht unter den
offenen Vorschuss abgesenkt werden.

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
kleine Status-Chips („Vorschuss: 4,48 €“, „Verpflichtungen: 13,50 €“). Regeln und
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
