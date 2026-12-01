import './hero-status-chips.css';
import { getFinancialStatus, toCents } from '../../finance.js';
import { t } from '../../i18n.js';
import { formatCurrency } from '../../utils.js';
import { parseBlocks, render } from '../../template.js';
import chipsHtml from './hero-status-chips.html?raw';

const blocks = parseBlocks(chipsHtml);

export function getHeroStatusChips(child, currency, obligations = child.openObligations ?? []) {
  const finance = getFinancialStatus(child);
  const total = obligations.filter(o => !o.completedAt && o.openAmount > 0)
    .reduce((sum, o) => sum + toCents(o.openAmount), 0) / 100;
  return [
    finance.advanceActive && t('wallet.chipAdvance', { amount: formatCurrency(finance.totalDebt, currency) }),
    total > 0 && t('wallet.chipObligations', { amount: formatCurrency(total, currency) }),
  ].filter(Boolean);
}

export function renderHeroStatusChips(chips) {
  if (chips.length === 0) return '';
  return render(blocks.chips, { chips });
}
