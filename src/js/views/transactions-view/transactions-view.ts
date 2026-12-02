// views/transactions-view/transactions-view.ts – Buchungen: Gesamtübersicht, Monatszusammenfassungen und Verlauf (Route: #/wallet/:id/transactions)
import './transactions-view.css';

import { api } from '../../data/api.ts';
import { getState } from '../../core/state.ts';
import { applyChildTheme } from '../../ui/utils.ts';
import { Toast } from '../../components/toast/toast.ts';
import { rerenderKeepingFocus } from '../../components/modal/modal.ts';
import { t, getLocale } from '../../core/i18n.ts';
import { renderTransactionList, withObligationMilestones } from '../../components/transaction-list/transaction-list.ts';
import { getFinancialStatus, toCents } from '../../domain/finance.ts';
import { renderChildNotFound } from '../../components/empty-state/empty-state.ts';
import { openTransactionForm, bindTransactionEditing } from '../../components/transaction-form/transaction-form.ts';
import { getTotals, groupByMonth } from '../../domain/stats.ts';
import { parseBlocks, render } from '../../ui/template.ts';
import transactionsHtml from './transactions-view.html?raw';
import type { Obligation, Transaction } from '../../domain/types.ts';
import type { TransactionKind } from '../../components/transaction-form/transaction-form.ts';
import type { TransactionListEntry } from '../../components/transaction-list/transaction-list.ts';

const blocks = parseBlocks(transactionsHtml);

interface BoundHandler {
  el: Element;
  type: string;
  fn: EventListener;
}

export default class TransactionsView {
  childId: string;
  _handlers: BoundHandler[];
  _loadFailed?: boolean;
  _unbindEdit?: (() => void) | null;

  constructor(childId: string) {
    this.childId = childId;
    this._handlers = [];
  }

  async render(): Promise<string> {
    const { children, settings } = getState();
    const child = children.find(c => c.id === this.childId);

    if (!child) return renderChildNotFound();

    applyChildTheme(child.colorPaletteIndex);
    const currency = settings.currency ?? '€';

    let transactions: Transaction[] = [];
    let obligations: Obligation[] = [];
    this._loadFailed = false;
    try {
      [transactions, obligations] = await Promise.all([
        api.getTransactions(this.childId), api.getObligations(this.childId),
      ]);
    } catch (e) {
      console.error(e);
      this._loadFailed = true;
    }
    transactions = [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const monthFormat = new Intl.DateTimeFormat(getLocale(), { month: 'long', year: 'numeric' });
    const totals = getTotals(transactions);
    // Abschlüsse von Verpflichtungen erscheinen im Verlauf, fließen aber nicht in die Summen ein
    const sameMonth = (iso: string, date: Date) => (d => d.getFullYear() === date.getFullYear() && d.getMonth() === date.getMonth())(new Date(iso));
    const groups = groupByMonth(transactions).map(g => ({
      ...g,
      label: monthFormat.format(g.date),
      items: withObligationMilestones(g.items, obligations.filter(o => o.completedAt && sameMonth(o.completedAt, g.date))),
    }));

    return render(blocks.main, {
      child,
      transactions,
      totals,
      finance: getFinancialStatus(child),
      openObligationsTotal: obligations.filter(o => !o.completedAt)
        .reduce((sum, o) => sum + toCents(o.openAmount), 0) / 100,
      sinceLabel: totals.since ? monthFormat.format(totals.since) : '',
      groups,
      currency,
      monthSummary: (g: (typeof groups)[number]) => render(blocks.monthSummary, { g, currency }),
      transactionList: (items: TransactionListEntry[], label: string) => renderTransactionList(items, currency, label, { obligations }),
    });
  }

  mount(): void {
    if (this._loadFailed) {
      Toast.error(t('errors.loadFailed'), { action: { label: t('common.retry'), onClick: () => this._refresh() } });
    }
    const actions = {
      'btn-empty-earn': () => this._book('earn'),
      'btn-empty-spend': () => this._book('spend'),
    };
    for (const [id, h] of Object.entries(actions)) {
      const btn = document.getElementById(id);
      if (!btn) continue;
      btn.addEventListener('click', h);
      this._handlers.push({ el: btn, type: 'click', fn: h });
    }

    const section = document.querySelector<HTMLElement>('.view-transactions');
    if (section) this._unbindEdit = bindTransactionEditing(section, this.childId, () => this._refresh());
  }

  async _book(kind: TransactionKind): Promise<void> {
    if (!(await openTransactionForm(this.childId, kind))) return;
    await this._refresh();
  }

  async _refresh(): Promise<void> {
    if (!document.querySelector('.view-transactions')) return;
    await rerenderKeepingFocus(async () => {
      const html = await this.render();
      const section = document.querySelector('.view-transactions');
      if (!section) return;
      this.unmount();
      section.outerHTML = html;
      this.mount();
    }, () => ['#transactions-page-title']);
  }

  unmount(): void {
    this._handlers.forEach(({ el, type, fn }) => el.removeEventListener(type, fn));
    this._handlers = [];
    this._unbindEdit?.();
    this._unbindEdit = null;
  }
}
