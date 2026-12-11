---
applyTo: "**"
---

# KidsWallet – Projekt-Übersicht & Konventionen

## Projektbeschreibung

KidsWallet ist eine Touch-optimierte Web-App für iPad-Browser zur Verwaltung von Kinder-Taschengeld.
Eltern verwalten Wallets im PIN-geschützten Admin-Bereich. Kinder sehen ihren Kontostand, Transaktionen und Sparziele.

## Tech-Stack (STRIKT einhalten)

- **Backend:** Node.js + Express, JSON-Datei (`data/data.json`) als Datenbank
- **Frontend:** HTML5 (semantisch) + Vanilla CSS (Custom Properties) + TypeScript (`strict`, ES Modules, ohne Framework)
- **VERBOTEN:** Kein React, Vue, Angular, Svelte, Tailwind, Bootstrap, Sass/SCSS, jQuery, lodash oder andere Frameworks/Libraries außer Express

## Projektstruktur

```
KidsWallet/
├── package.json
├── server.js                     # Express-Backend & API
├── data/
│   └── data.json                 # Persistenz
├── index.html                   # SPA-Shell
├── public/                      # Statische Icons und Hosting-Dateien
├── docs/                        # Aktuelle Dokumentation; archive/ für historische Berichte
├── src/
│   ├── migrations/               # Schema-Versionierung: Runner (index.ts) + migrateVnToVm.ts (docs/schema.md)
│   ├── css/                      # Nur globale Styles (Import-Reihenfolge in app.ts!)
│   │   ├── reset.css
│   │   ├── tokens/
│   │   │   ├── typography.css    # Schriftfamilie, -größen und -gewichte
│   │   │   ├── spacing.css       # Abstandsskala
│   │   │   ├── layout.css        # Radien, Größen, Z-Index und responsive Layoutwerte
│   │   │   └── motion.css        # Übergangsdauern und Easing-Werte
│   │   ├── palette.css           # Grundfarben und Kinderpaletten
│   │   ├── theme-light.css       # Helle Farben und Standard-Farbwerte
│   │   ├── theme-dark.css        # Token-Overrides für [data-theme="dark"]
│   │   ├── theme-transitions.css # Animation bei bewusster Theme-Auswahl
│   │   ├── base.css              # Element-Defaults (body, h1–h6, hr …)
│   │   ├── layout.css            # App-Shell: Toolbar, Sidenav, Container
│   │   ├── utilities.css         # Grid-/Flex-/Abstands-Helfer, .sr-only
│   │   ├── animations.css
│   │   ├── skeleton.css
│   │   └── ui/                   # Wiederverwendbare Bausteine ohne eigene TS-Komponente
│   │       ├── buttons.css
│   │       ├── cards.css
│   │       ├── forms.css         # Inputs, Selects, PIN-Eingabe, Fehlermeldungen
│   │       ├── progress.css
│   │       ├── badges.css
│   │       ├── divider.css
│   │       ├── toggle-switch.css
│   │       └── finance-facts.css
│   └── js/
│       ├── app.ts                # Einstiegspunkt, Hash-Router
│       ├── app.html              # Router- und Shell-Templates
│       ├── core/                 # Metadaten, Version, Sprache, State, Sicherheit, PWA
│       ├── data/                 # api.ts und api-local.ts (lokale Datenschicht)
│       ├── domain/               # types.ts, finance.ts, Validierung, Status, Statistik
│       ├── ui/                   # Gemeinsame Marke, Farben, Theme, Templates und Helfer
│       ├── services/             # Backup, Release Notes, Dateitransfer und Widget
│       ├── views/                # Je View ein Ordner: <name>.ts, .html, .css
│       │   ├── home-view/
│       │   │   ├── home-view.ts
│       │   │   ├── home-view.html
│       │   │   └── home-view.css
│       │   ├── wallet-view/
│       │   ├── goals-view/
│       │   └── admin/
│       │       ├── admin.css     # Gemeinsame Admin-Styles
│       │       ├── admin-view/
│       │       ├── admin-children-view/
│       │       └── admin-settings-view/
│       └── components/           # Je Komponente ein Ordner: <name>.ts, .html, .css, .test.ts
│           ├── modal/
│           │   ├── modal.ts      # importiert './modal.css' als ersten Import
│           │   └── modal.css
│           ├── toast/
│           ├── avatar-picker/avatar-picker.ts
│           └── transaction-list/
│               ├── transaction-list.ts
│               ├── transaction-list.html
│               └── transaction-list.css
└── .github/copilot/
    ├── kidswallet-project.instructions.md     (diese Datei)
    ├── kidswallet-data-model.instructions.md
    ├── vanilla-js-spa.instructions.md
    └── vanilla-css.instructions.md
```

## Konventionen

### Benennung

- Klassen: PascalCase (`WalletView`, `Modal`)
- Views/Komponenten: eigener Ordner in kebab-case; TS, HTML, CSS und Tests darin heißen wie der Ordner (`wallet-view/wallet-view.ts`, `.html`, `.css`, `.test.ts`)
- Übrige TS-Dateien: camelCase für Utilities
- Tests: `<modul>.test.ts` direkt neben dem Modul (`npm test` findet sie automatisch)
- Tooling (`vite.config.js`, `scripts/`, `server.js`) bleibt JavaScript

### TypeScript

- `strict` ist Pflicht; `npm run typecheck` muss fehlerfrei sein (der Build prüft das ebenfalls)
- Relative Imports immer mit Endung `.ts`; reine Typ-Importe mit `import type`
- Nur entfernbare Syntax (`erasableSyntaxOnly`): keine `enum`s, `namespace`s oder Parameter-Properties – Node führt die Tests per Type-Stripping aus
- Datenmodell-Typen kommen aus `src/js/domain/types.ts`; Eingabe-Typen der API aus `src/js/data/api-local.ts`
- Kein `any`; lieber `unknown` mit Narrowing, `querySelector<HTMLInputElement>()` für DOM-Zugriffe
- CSS-Klassen: kebab-case (`.wallet-header`, `.btn-primary`)
- CSS Custom Properties: `--kebab-case`

### HTML

- Semantische Elemente überall: `<main>`, `<header>`, `<nav>`, `<section>`, `<article>`, `<footer>`, `<dialog>` wo sinnvoll
- ARIA-Attribute für Modals und interaktive Elemente
- `lang="de"` auf `<html>`

### Sprache

- Alle UI-Texte auf Deutsch
- Kommentare im Code auf Deutsch oder Englisch (konsistent innerhalb einer Datei)

### Touch-Optimierung (iPad)

- Alle klickbaren Elemente: min. 48×48px
- Formularfelder: font-size min. 16px (verhindert iOS-Auto-Zoom)
- Keine Hover-only Interaktionen
- Scrollbare Bereiche: `-webkit-overflow-scrolling: touch`

### Sicherheit

- PIN niemals als Klartext speichern (SHA-256 Hash)
- Alle Server-Inputs validieren (Länge, Typ, Format)
- Keine HTML-Injektion: Nutzereingaben escapen

### Start

```bash
npm install
npm start
# → http://localhost:3000
# Kein PIN voreingestellt – PIN-Schutz optional unter Verwaltung → Einstellungen
```
