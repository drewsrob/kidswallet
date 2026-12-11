// template.ts – Micro-Template-Engine für Vite ?raw HTML-Importe
//
// Verwendung in View-Dateien:
//   import rawHtml from './MyView.html?raw';
//   import { parseBlocks, render } from '../template.js';
//
//   const blocks = parseBlocks(rawHtml);
//   someEl.innerHTML = render(blocks.main, { data });
//
// In .html-Template-Dateien werden JavaScript-Template-Literal-Ausdrücke
// mit ${ ... } verwendet. Globale Hilfsfunktionen (formatCurrency, icon, …)
// stehen automatisch zur Verfügung.

import {
  formatCurrency,
  escapeHtml,
  calcPercent,
  getPaletteColors,
  formatAllowanceSchedule,
  getDayNames,
  formatRelativeDate,
} from './utils.ts';
import { icon, AVATAR_ICON_KEYS } from './icons.ts';
import { renderAvatarPicker } from '../components/avatar-picker/avatar-picker.ts';
import { renderColorPicker } from '../components/color-picker/color-picker.ts';
import { renderEmptyState } from '../components/empty-state/empty-state.ts';
import { renderStatusHint, renderStatusList } from '../components/status-hint/status-hint.ts';
import { renderStatGroup, renderPeriodStats, formatSignedCurrency } from '../components/stat-tile/stat-tile.ts';
import { t } from '../core/i18n.ts';
import { formatAmountInput } from '../domain/validation.ts';
import { helpButton } from '../components/help-button/help-button.ts';
import { sectionHeader } from '../components/section-header/section-header.ts';
import { renderCard, renderCardFooter } from '../components/card/card.ts';

// Alle Hilfsfunktionen, die in Templates ohne expliziten Import verfügbar sind.
// Sprachabhängige Werte sind Getter, damit sie bei jedem Rendern neu ermittelt werden.
const TEMPLATE_GLOBALS = {
  t,
  formatCurrency,
  escapeHtml,
  calcPercent,
  getPaletteColors,
  formatAllowanceSchedule,
  get DAY_NAMES() { return getDayNames(); },
  formatRelativeDate,
  icon,
  AVATAR_ICON_KEYS,
  renderAvatarPicker,
  renderColorPicker,
  renderEmptyState,
  renderStatusHint,
  renderStatusList,
  renderStatGroup,
  renderPeriodStats,
  formatSignedCurrency,
  formatAmountInput,
  helpButton,
  sectionHeader,
  renderCard,
  renderCardFooter,
};

/**
 * Benannte Blöcke aus einer HTML-Template-Datei extrahieren.
 * Trennlinie: <!-- @block: blockName -->
 *
 * @param html – Roher HTML-String (via ?raw import)
 * @returns Map: Blockname → Template-String
 */
export function parseBlocks(html: string): Record<string, string> {
  const blocks: Record<string, string> = {};
  const re = /<!--\s*@block:\s*(\w+)\s*-->([\s\S]*?)(?=<!--\s*@block:|$)/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(html)) !== null) {
    blocks[match[1]] = match[2].trim();
  }
  return blocks;
}

const compiled = new Map<string, (...args: unknown[]) => string>();

/**
 * Template-String mit Daten rendern.
 * Der Template-String darf JavaScript-Template-Literal-Ausdrücke enthalten.
 * Globale Helfer aus TEMPLATE_GLOBALS sind automatisch verfügbar.
 *
 * @param template – Template-String (Template-Literal-Inhalt ohne Backticks)
 * @param data – Zusätzliche Variablen, die im Template verfügbar sind
 * @returns Gerendertes HTML
 */
export function render(template: string, data: Record<string, unknown> = {}): string {
  const ctx: Record<string, unknown> = { ...TEMPLATE_GLOBALS, ...data };
  const names = Object.keys(ctx);
  // Kompilierte Templates je Template + Variablennamen wiederverwenden
  const key = `${names.join(',')}\0${template}`;
  let fn = compiled.get(key);
  if (!fn) {
    // eslint-disable-next-line no-new-func
    fn = new Function(...names, `return \`${template}\``) as (...args: unknown[]) => string;
    compiled.set(key, fn);
  }
  return fn(...Object.values(ctx));
}
