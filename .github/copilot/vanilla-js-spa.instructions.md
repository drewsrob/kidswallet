---
applyTo: "src/js/**"
---

# KidsWallet – TypeScript SPA Patterns (ohne Framework)

Allgemeine TypeScript-Regeln (strict, `.ts`-Imports, `import type`, keine Enums) stehen in
`kidswallet-project.instructions.md`.

## Hash-Router (app.ts)

```ts
const routes = [
  { pattern: /^(#\/)?$/, load: () => import('./views/home-view/home-view.ts') },
  { pattern: /^#\/wallet\/([^/]+)$/, load: () => import('./views/wallet-view/wallet-view.ts') },
  { pattern: /^#\/wallet\/([^/]+)\/goals$/, load: () => import('./views/goals-view/goals-view.ts') },
  { pattern: /^#\/admin$/, load: () => import('./views/admin/admin-view/admin-view.ts') },
  // …
];
```

## View-Klassen-Muster (IMMER so aufbauen)

```ts
import type { Goal } from '../../types.ts';
import { parseBlocks, render } from '../../template.ts';
import exampleHtml from './example-view.html?raw';

const blocks = parseBlocks(exampleHtml);

interface Handler {
  el: EventTarget;
  type: string;
  fn: EventListener;
}

export default class ExampleView {
  childId: string;
  items: Goal[] = [];
  _handlers: Handler[] = []; // für Event-Listener Cleanup

  constructor(childId: string) {
    this.childId = childId;
  }

  async render(): Promise<string> {
    // 1. Daten laden
    // 2. Markup aus der .html-Datei mit Daten rendern – kein HTML im TS
    return render(blocks.main, { items: this.items });
  }

  mount(): void {
    // Event-Listener registrieren, immer über _addHandler()
  }

  unmount(): void {
    this._handlers.forEach(({ el, type, fn }) => el.removeEventListener(type, fn));
    this._handlers = [];
  }

  _addHandler(el: EventTarget, type: string, fn: EventListener): void {
    el.addEventListener(type, fn);
    this._handlers.push({ el, type, fn });
  }
}
```

```html
<!-- example-view.html: benannte Blöcke, ${…} wie in Template-Literals -->
<!-- @block: main -->
<section class="view-example" aria-label="${t('example.label')}">
  ${items.map(item => `<p>${escapeHtml(item.name)}</p>`).join('')}
</section>
```

## State-Management (state.ts)

```js
// Einfacher reaktiver State ohne Framework
const _state = { children: [], settings: {}, adminAuthenticated: false };
const _listeners = {};

export function getState() {
  return { ..._state };
}
export function setState(partial) {
  Object.assign(_state, partial);
  Object.keys(partial).forEach((key) =>
    _listeners[key]?.forEach((fn) => fn(_state[key])),
  );
}
export function subscribe(key, fn) {
  if (!_listeners[key]) _listeners[key] = [];
  _listeners[key].push(fn);
  return () => {
    _listeners[key] = _listeners[key].filter((l) => l !== fn);
  };
}
```

## API-Wrapper (api.ts)

```js
async function request(method, path, body) {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: "Serverfehler" }));
    throw new Error(err.message || "Unbekannter Fehler");
  }
  return res.json();
}
```

## Modal (Promise-based)

```js
const result = await new Modal({
  title: "Kind löschen?",
  content: "<p>Wirklich löschen?</p>",
  actions: [
    { label: "Abbrechen", value: "cancel", variant: "secondary" },
    { label: "Löschen", value: "confirm", variant: "danger" },
  ],
}).open();
if (result === "confirm") {
  /* ... */
}
```

## Toast-Benachrichtigungen

```ts
import { Toast } from './components/toast/toast.ts';
Toast.success(t('admin.saved'));
Toast.error(t('errors.generic'), { duration: 6000 });
```

## Kind-Farbthema setzen

```js
// utils.ts → applyChildTheme()
export function applyChildTheme(paletteIndex) {
  document.documentElement.style.setProperty(
    "--child-primary",
    `var(--palette-${paletteIndex}-primary)`,
  );
  document.documentElement.style.setProperty(
    "--child-light",
    `var(--palette-${paletteIndex}-light)`,
  );
}
export function resetChildTheme() {
  document.documentElement.style.removeProperty("--child-primary");
  document.documentElement.style.removeProperty("--child-light");
}
```

## Utilities (utils.ts)

```js
export function formatCurrency(amount, currency = "€") {
  return new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" })
    .format(amount)
    .replace("€", currency)
    .trim();
}
export function formatDate(isoString) {
  return new Date(isoString).toLocaleDateString("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}
export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
```

## Wichtige Regeln

- Markup gehört in die `.html`-Datei der View/Komponente (`<!-- @block: name -->`), nie als Template-Literal ins TS; das TS liefert nur Daten über `render(blocks.name, { … })` aus `template.ts`
- Helfer wie `t`, `icon`, `escapeHtml`, `formatCurrency` stehen in Templates global bereit (`TEMPLATE_GLOBALS` in `template.ts`); alles andere als Daten übergeben
- `render()` nie auf Modul-Ebene aufrufen (zirkuläre Imports mit `template.ts`), nur `parseBlocks()`
- Event-Listener IMMER über `_addHandler()` in mount(), nie in render()
- `escapeHtml()` für alle Nutzerdaten in Template-Literals
- Keine globalen Variablen außer in `state.ts`
- `async render()` – await für alle API-Calls, Fehler mit try/catch + Toast
- Navigation: `location.hash = '#/pfad'` (nie `location.href`)
