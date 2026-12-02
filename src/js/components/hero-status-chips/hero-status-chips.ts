import './hero-status-chips.css';
import { getFinancialStatus, toCents } from '../../domain/finance.ts';
import { t } from '../../core/i18n.ts';
import { formatCurrency } from '../../ui/utils.ts';
import { parseBlocks, render } from '../../ui/template.ts';
import chipsHtml from './hero-status-chips.html?raw';
import type { Obligation } from '../../domain/types.ts';

const blocks = parseBlocks(chipsHtml);

/** Kind mit Finanzfeldern wie für getFinancialStatus() */
type HeroChild = Parameters<typeof getFinancialStatus>[0];

/** Übersetzte Chip-Texte (Vorschuss, offene Verpflichtungen) */
export function getHeroStatusChips(
  child: HeroChild,
  currency: string,
  obligations: Pick<Obligation, 'completedAt' | 'openAmount'>[] = child.openObligations ?? [],
): string[] {
  const finance = getFinancialStatus(child);
  const total = obligations.filter(o => !o.completedAt && o.openAmount > 0)
    .reduce((sum, o) => sum + toCents(o.openAmount), 0) / 100;
  return [
    finance.advanceActive && t('wallet.chipAdvance', { amount: formatCurrency(finance.totalDebt, currency) }),
    total > 0 && t('wallet.chipObligations', { amount: formatCurrency(total, currency) }),
  ].filter(Boolean) as string[];
}

export function renderHeroStatusChips(chips: string[]): string {
  if (chips.length === 0) return '';
  return render(blocks.chips, { chips });
}
