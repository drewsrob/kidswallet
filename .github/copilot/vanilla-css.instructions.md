---
applyTo: "src/css/**"
---

# KidsWallet – Vanilla CSS Design-System

## Design-Token-Hierarchie

Theme-unabhängige Tokens liegen in `tokens/`: `typography.css`, `spacing.css`,
`layout.css` und `motion.css`. `palette.css` enthält die Grundfarben als OKLCH-Werte
und gleichwertige Hex-Fallbacks für Browser ohne OKLCH-Unterstützung.
`theme-light.css` und `theme-dark.css` ordnen sie semantischen Farbrollen zu; Komponenten
verwenden diese Rollen statt direkter Palettenwerte. `theme-dark.css` überschreibt die
hellen Standardwerte bei Dunkel/System. `app.ts` lädt die Token-Dateien vor Palette und Themes.
Niemals Hard-coded Farben, Abstände oder Größen in anderen CSS-Dateien!
Ausnahme: Strukturelle Layout-Werte (z.B. `display: flex`).

## Dateiaufteilung

- Komponenten-/View-CSS liegt im Ordner der Komponente und wird dort per `import './<name>.css';` eingebunden.
- Globale Bausteine ohne eigene TS-Komponente (Buttons, Cards, Formulare …) liegen in `src/css/ui/`.
- `theme-transitions.css` animiert nur die bewusste Theme-Auswahl. Bei reduzierter Bewegung
  oder fehlender View-Transition-API wird sofort gewechselt; Systemänderungen bleiben rein CSS-basiert.
- Im Release-Build kann Komponenten-CSS **vor** dem globalen CSS laden (im Dev-Modus danach).
  Überschreibt eine Komponente globale Regeln, muss ihr Selektor spezifischer sein
  (z.B. `.btn.section-header__action` statt nur `.section-header__action`) – nie auf die Reihenfolge verlassen.

## Farb-Tokens in `palette.css`, `theme-light.css` und `theme-dark.css`

### Farbpaletten (8 Stück, Index 0–7)

```css
--palette-0-primary: oklch(60% 0.22 280);
--palette-0-light: oklch(94% 0.03 295); /* Lila */
--palette-5-primary: var(--palette-brand-accent);
--palette-5-light: var(--palette-brand-pastel); /* Blau */
```

Die Palette verwendet ganze Prozent, Chroma-Schritte von 0,01 und 5-Grad-Schritte
für den Farbton; Markenblau und -akzent bleiben passend zu `brand.ts` präziser.
Alle Palettenfarben müssen im sRGB-Gamut bleiben; den Hex-Fallback bei Änderungen
mitpflegen. Von TypeScript gelesene Farben sind opake, numerische OKLCH-Werte
(`oklch(L% C H)`) oder Hex-Farben. `color.ts` wandelt sie für Kontrastberechnungen
und das Android-Widget nach Hex um. `color.test.ts` prüft die Fallbacks.

### Aktives Kind-Farbschema (wird per JS auf :root gesetzt)

```css
--child-primary: var(--palette-brand-accent); /* Fallback */
--child-light: var(--palette-brand-pastel);
```

### Systemfarben

```css
/* theme-light.css */
--color-bg: var(--palette-neutral-white);
--color-surface: var(--palette-neutral-50);
--color-text: var(--palette-neutral-700);
--color-success: var(--palette-green-600);

/* theme-dark.css */
--color-bg: var(--palette-neutral-900);
--color-surface: var(--palette-neutral-850);
--color-text: var(--palette-neutral-100);
--color-success: var(--palette-green-400);
```

## Theme-unabhängige Tokens in `tokens/`

Die Dateien sind nach Verantwortung getrennt:

- `typography.css`: Schriftfamilie, Schriftgrößen, Gewichte und Zeilenhöhe
- `spacing.css`: Abstandsskala im 8pt-System
- `layout.css`: Radien, Touch-Größen, Z-Index und responsive Layoutwerte
- `motion.css`: Übergangsdauern und Easing-Werte

## Komponenten-Muster

### Buttons

```css
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-sm);
  min-height: var(--touch-min);
  padding: var(--space-sm) var(--space-lg);
  border-radius: var(--radius-full);
  font-size: var(--text-base);
  font-weight: var(--font-medium);
  border: none;
  cursor: pointer;
  transition:
    transform var(--transition-fast),
    opacity var(--transition-fast);
  text-decoration: none;
  -webkit-user-select: none;
  user-select: none;
}
.btn:active {
  transform: scale(0.96);
  opacity: 0.9;
}
.btn-primary {
  background: var(--child-primary);
  color: var(--color-text-inverse);
}
.btn-secondary {
  background: var(--color-surface);
  border: 2px solid var(--child-primary);
  color: var(--child-primary);
}
.btn-danger {
  background: var(--color-danger);
  color: var(--color-text-inverse);
}
.btn-ghost {
  background: transparent;
  color: var(--color-text);
}
.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  pointer-events: none;
}
```

### Cards

```css
.card {
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  padding: var(--space-lg);
  box-shadow: var(--shadow-md);
}
.child-card {
  background: var(--child-light);
  border-left: 4px solid var(--child-primary);
}
```

### Formularfelder

```css
.form-input {
  width: 100%;
  min-height: var(--touch-min);
  padding: var(--space-sm) var(--space-md);
  border: 2px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: var(--text-base); /* WICHTIG: >= 16px verhindert iOS-Zoom! */
  font-family: var(--font-family);
  background: var(--color-surface);
  color: var(--color-text);
  transition: border-color var(--transition);
  -webkit-appearance: none;
  appearance: none;
}
.form-input:focus {
  outline: none;
  border-color: var(--child-primary);
}
```

## Wichtige CSS-Regeln

- Alle klickbaren Elemente: `:active` State definieren
- Touch-Scrolling: `overflow-y: auto; -webkit-overflow-scrolling: touch;`
- `box-sizing: border-box` universal (im reset.css)
- Formularfelder: font-size MINDESTENS var(--text-base) ≈ 16px (iOS-Zoom-Schutz)
- Keine `hover:`-only Interaktionen (Touch hat kein Hover)
- `scroll-behavior: smooth` auf `html`
