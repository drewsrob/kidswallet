---
applyTo: "**"
---

# KidsWallet – Projekt-Übersicht & Konventionen

## Projektbeschreibung

KidsWallet ist eine Touch-optimierte Web-App für iPad-Browser zur Verwaltung von Kinder-Taschengeld.
Eltern verwalten Wallets im PIN-geschützten Admin-Bereich. Kinder sehen ihren Kontostand, Transaktionen und Sparziele.

## Tech-Stack (STRIKT einhalten)

- **Backend:** Node.js + Express, JSON-Datei (`data/data.json`) als Datenbank
- **Frontend:** HTML5 (semantisch) + Vanilla CSS (Custom Properties) + Vanilla JS (ES Modules)
- **VERBOTEN:** Kein React, Vue, Angular, Svelte, Tailwind, Bootstrap, Sass/SCSS, jQuery, lodash oder andere Frameworks/Libraries außer Express

## Projektstruktur

```
KidsWallet/
├── package.json
├── server.js                     # Express-Backend & API
├── data/
│   └── data.json                 # Persistenz
├── public/
│   ├── index.html                # SPA-Shell
│   ├── css/
│   │   ├── reset.css
│   │   ├── variables.css         # Alle Design-Tokens
│   │   ├── base.css
│   │   ├── layout.css
│   │   ├── components.css        # Buttons, Cards, Modals, Inputs, Toast
│   │   └── views/
│   │       ├── home.css
│   │       ├── wallet.css
│   │       ├── admin.css
│   │       └── goals.css
│   └── js/
│       ├── app.ts                # Einstiegspunkt, Hash-Router
│       ├── api.ts                # fetch()-Wrapper
│       ├── state.ts              # Mini-State mit Event-Bus
│       ├── utils.ts              # Hilfsfunktionen
│       ├── finance.ts
│       ├── finance.test.js       # Tests liegen neben dem getesteten Modul
│       ├── views/                # Je View ein Ordner: <name>.js, .html, .css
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
│       └── components/           # Je Komponente ein Ordner
│           ├── modal/modal.js
│           ├── toast/toast.js
│           ├── avatar-picker/avatar-picker.js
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

- JS-Klassen: PascalCase (`WalletView`, `Modal`)
- Views/Komponenten: eigener Ordner in kebab-case; JS, HTML, CSS und Tests darin heißen wie der Ordner (`wallet-view/wallet-view.js`, `.html`, `.css`, `.test.js`)
- Übrige JS-Dateien: camelCase für Utilities
- Tests: `<modul>.test.js` direkt neben dem Modul (`node --test` findet sie automatisch)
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
