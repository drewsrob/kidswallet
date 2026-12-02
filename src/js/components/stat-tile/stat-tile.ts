// components/stat-tile/stat-tile.ts – Kompakte Kennzahlen (Wert + Beschriftung), z. B. Einnahmen / Ausgaben / Saldo
import './stat-tile.css';
import { formatCurrency } from '../../ui/utils.ts';
import { t } from '../../core/i18n.ts';
import { parseBlocks, render } from '../../ui/template.ts';
import statTileHtml from './stat-tile.html?raw';

const blocks = parseBlocks(statTileHtml);

const MINUS = '\u2212';

/**
 * Betrag mit Vorzeichen formatieren (+2,00 € / −1,00 € / 0,00 €).
 */
export function formatSignedCurrency(amount: number, currency: string = '€'): string {
  if (amount === 0) return formatCurrency(0, currency);
  return `${amount < 0 ? MINUS : '+'}${formatCurrency(Math.abs(amount), currency)}`;
}

export interface StatTile {
  /** bereits formatierter Wert */
  value: string;
  label: string;
  /** Standard: 'neutral' */
  tone?: 'pos' | 'neg' | 'neutral' | 'muted';
  /** hebt die Kachel dezent hervor (z. B. Saldo) */
  emphasis?: boolean;
}

export function renderStatTile({ value, label, tone = 'neutral', emphasis = false }: StatTile): string {
  return render(blocks.tile, { value, label, tone, emphasis });
}

/**
 * Gruppe von Kennzahlen mit optionaler Überschrift.
 */
export function renderStatGroup(stats: StatTile[], title?: string): string {
  return render(blocks.group, { stats, title, renderStatTile });
}

/** Standard-Kennzahlen Einnahmen / Ausgaben / Saldo für einen Zeitraum. */
export function renderPeriodStats(
  { income, expense, net }: { income: number; expense: number; net: number },
  title?: string,
  currency: string = '€',
): string {
  return renderStatGroup([
    { value: formatSignedCurrency(income, currency), label: t('dashboard.statIncome'), tone: income ? 'pos' : 'muted' },
    { value: formatSignedCurrency(-expense, currency), label: t('dashboard.statExpense'), tone: expense ? 'neg' : 'muted' },
    { value: formatSignedCurrency(net, currency), label: t('dashboard.statNet'), tone: 'neutral', emphasis: true },
  ], title);
}
