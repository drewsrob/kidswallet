// components/symbol-picker/symbol-picker.ts – Durchsuchbare, kategorisierte Symbolauswahl
//
// Skaliert auf beliebig viele Symbole: Suche (Name, Synonyme, Kategorie),
// einklappbare Kategorien, Pfeiltasten-Navigation und dauerhaft sichtbare Auswahl.

import './symbol-picker.css';
import { icon } from '../../ui/icons.ts';
import { t } from '../../core/i18n.ts';
import {
  GOAL_SYMBOLS, GOAL_SYMBOL_CATEGORIES, DEFAULT_GOAL_SYMBOL,
  getGoalSymbol, matchesGoalSymbol, getSymbolName, getCategoryName,
} from '../../ui/goalSymbols.ts';
import type { GoalSymbol } from '../../ui/goalSymbols.ts';
import { parseBlocks, render } from '../../ui/template.ts';
import symbolPickerHtml from './symbol-picker.html?raw';

const blocks = parseBlocks(symbolPickerHtml);

function renderOption(symbol: GoalSymbol, selected: string): string {
  return render(blocks.option, {
    symbolId: symbol.id,
    isSel: symbol.id === selected,
    name: getSymbolName(symbol.id),
  });
}

export interface SymbolPickerOptions {
  /** ID-Präfix (Standard 'symbol-picker') */
  id?: string;
  /** aktuell gewähltes Symbol */
  selected?: string;
  /** sichtbare Feldbezeichnung */
  label?: string;
}

/**
 * Symbolauswahl als HTML-String rendern
 */
export function renderSymbolPicker({ id = 'symbol-picker', selected = DEFAULT_GOAL_SYMBOL, label = t('goal.iconLabel') }: SymbolPickerOptions = {}): string {
  const current = (getGoalSymbol(selected) ?? getGoalSymbol(DEFAULT_GOAL_SYMBOL))!;

  const groups = GOAL_SYMBOL_CATEGORIES.map(categoryId => {
    const items = GOAL_SYMBOLS.filter(s => s.category === categoryId);
    if (!items.length) return '';
    return render(blocks.group, {
      categoryId,
      categoryName: getCategoryName(categoryId),
      count: items.length,
      options: items.map(s => renderOption(s, current.id)).join(''),
    });
  }).join('');

  return render(blocks.picker, {
    id, label, groups,
    currentId: current.id,
    currentName: getSymbolName(current.id),
  });
}

/**
 * Interaktion der Symbolauswahl aktivieren
 * @param container Element aus renderSymbolPicker
 */
export function mountSymbolPicker(container: HTMLElement | null, onChange?: (id: string) => void): void {
  if (!container) return;
  // Struktur stammt aus symbol-picker.html – die Elemente sind garantiert vorhanden
  const search = container.querySelector<HTMLInputElement>('.symbol-picker__input')!;
  const list = container.querySelector<HTMLElement>('.symbol-picker__list')!;
  const groups = [...container.querySelectorAll<HTMLDetailsElement>('.symbol-group')];
  const buttons = [...container.querySelectorAll<HTMLButtonElement>('.symbol-option')];
  const empty = container.querySelector<HTMLElement>('[data-empty]')!;
  const status = container.querySelector<HTMLElement>('[data-status]')!;
  const currentIcon = container.querySelector<HTMLElement>('[data-current-icon]')!;
  const currentName = container.querySelector<HTMLElement>('[data-current-name]')!;
  let searching = false;

  const applyFilter = (query: string) => {
    const active = query.trim() !== '';
    // Beim Start einer Suche den Auf-/Zuklapp-Zustand merken und danach wiederherstellen
    if (active && !searching) groups.forEach(g => { g.dataset.userOpen = String(g.open); });

    let total = 0;
    groups.forEach(group => {
      let visible = 0;
      group.querySelectorAll<HTMLButtonElement>('.symbol-option').forEach(btn => {
        const match = matchesGoalSymbol(getGoalSymbol(btn.dataset.symbol!)!, query);
        btn.hidden = !match;
        if (match) visible++;
      });
      total += visible;
      group.hidden = visible === 0;
      group.querySelector('[data-count]')!.textContent = t('goal.symbolGroupCount', { count: visible });
      if (active && visible) group.open = true;
      if (!active && searching) group.open = group.dataset.userOpen !== 'false';
    });

    empty.hidden = total > 0;
    status.textContent = active ? (total ? t('goal.symbolResults', { count: total }) : t('goal.symbolNoResults')) : '';
    searching = active;
  };

  const select = (id: string, { focus = false }: { focus?: boolean } = {}) => {
    const symbol = getGoalSymbol(id);
    if (!symbol) return;
    container.dataset.selected = id;
    buttons.forEach(btn => {
      const on = btn.dataset.symbol === id;
      btn.classList.toggle('selected', on);
      btn.setAttribute('aria-pressed', String(on));
    });
    currentIcon.innerHTML = icon(id, { size: 18 });
    currentName.textContent = t('goal.symbolSelected', { name: getSymbolName(id) });

    if (search.value) { search.value = ''; applyFilter(''); }
    const btn = buttons.find(b => b.dataset.symbol === id);
    const group = btn?.closest<HTMLDetailsElement>('details');
    if (group && !group.open) group.open = true;
    if (focus) btn?.focus({ preventScroll: true });
    btn?.scrollIntoView({ block: 'nearest' });
    onChange?.(id);
  };

  search.addEventListener('input', () => applyFilter(search.value));

  search.addEventListener('keydown', (e) => {
    // Escape leert zuerst die Suche, statt den Dialog zu schließen
    if (e.key === 'Escape' && search.value) {
      e.preventDefault();
      search.value = '';
      applyFilter('');
      return;
    }
    // Enter übernimmt den ersten Treffer, statt den Dialog abzusenden
    if (e.key === 'Enter' && search.value.trim()) {
      e.preventDefault();
      const first = buttons.find(b => !b.hidden);
      if (first) select(first.dataset.symbol!, { focus: true });
      return;
    }
    if (e.key === 'ArrowDown') {
      const first = buttons.find(b => !b.hidden && b.offsetParent !== null);
      if (first) { e.preventDefault(); first.focus(); }
    }
  });

  list.addEventListener('click', (e) => {
    const btn = (e.target as Element).closest<HTMLButtonElement>('.symbol-option');
    if (btn) select(btn.dataset.symbol!, { focus: true });
  });

  // Pfeiltasten: links/rechts der Reihe nach, hoch/runter zur nächstgelegenen Zeile
  list.addEventListener('keydown', (e) => {
    const btn = (e.target as Partial<Element>).closest?.<HTMLButtonElement>('.symbol-option');
    if (!btn || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) return;
    const visible = buttons.filter(b => !b.hidden && b.offsetParent !== null);
    const i = visible.indexOf(btn);
    let next: HTMLButtonElement | null | undefined = null;

    if (e.key === 'ArrowLeft') next = visible[i - 1];
    else if (e.key === 'ArrowRight') next = visible[i + 1];
    else if (e.key === 'Home') next = visible[0];
    else if (e.key === 'End') next = visible[visible.length - 1];
    else {
      const r = btn.getBoundingClientRect();
      const down = e.key === 'ArrowDown';
      const candidates = visible.filter(b => {
        const br = b.getBoundingClientRect();
        return down ? br.top > r.top + 4 : br.top < r.top - 4;
      });
      if (!candidates.length) {
        if (!down) { e.preventDefault(); search.focus(); }
        return;
      }
      const rowTop = down
        ? Math.min(...candidates.map(b => b.getBoundingClientRect().top))
        : Math.max(...candidates.map(b => b.getBoundingClientRect().top));
      const row = candidates.filter(b => Math.abs(b.getBoundingClientRect().top - rowTop) < 4);
      next = row.reduce((best, b) =>
        Math.abs(b.getBoundingClientRect().left - r.left) < Math.abs(best.getBoundingClientRect().left - r.left) ? b : best);
    }

    if (next) {
      e.preventDefault();
      next.focus();
      next.scrollIntoView({ block: 'nearest' });
    }
  });
}
