// views/wallet-view/wallet-view.ts – Logik & State-Verwaltung (Wallet-Dashboard)
import './wallet-view.css';

import { api } from '../../data/api.ts';
import { getState } from '../../core/state.ts';
import { applyChildTheme, animateCountUp } from '../../ui/utils.ts';
import { openTransactionForm, bindTransactionEditing } from '../../components/transaction-form/transaction-form.ts';
import { openChildForm } from '../../components/child-form/child-form.ts';
import { openAllowanceForm } from '../../components/allowance-form/allowance-form.ts';
import { openGoalForm } from '../../components/goal-form/goal-form.ts';
import { openFinancialRulesForm, openDebtRepaymentForm } from '../../components/financial-rules-form/financial-rules-form.ts';
import { openObligationForm } from '../../components/obligation-form/obligation-form.ts';
import { getFinancialStatus, getRepaymentProgress, toCents } from '../../domain/finance.ts';
import { renderTransactionList, withObligationMilestones } from '../../components/transaction-list/transaction-list.ts';
import { renderChildNotFound } from '../../components/empty-state/empty-state.ts';
import { bindActivityChart, renderActivityChart, renderActivityRangeControl } from '../../components/activity-chart/activity-chart.ts';
import { bindSegmentedControl } from '../../components/segmented-control/segmented-control.ts';
import { DEFAULT_RANGE_ID } from '../../domain/stats.ts';
import { getDashboardStatuses, getGoalStatus, getNextPayout } from '../../domain/status.ts';
import { getHeroStatusChips, renderHeroStatusChips } from '../../components/hero-status-chips/hero-status-chips.ts';
import { t, getLocale } from '../../core/i18n.ts';
import { Toast } from '../../components/toast/toast.ts';
import { rerenderKeepingFocus } from '../../components/modal/modal.ts';
import { parseBlocks, render } from '../../ui/template.ts';
import walletHtml from './wallet-view.html?raw';
import type { Allowance, ChildState, Goal, Obligation, Transaction } from '../../domain/types.ts';
import type { TransactionKind } from '../../components/transaction-form/transaction-form.ts';
import type { TransactionListEntry } from '../../components/transaction-list/transaction-list.ts';

const blocks = parseBlocks(walletHtml);

interface BoundHandler {
  el: Element;
  type: string;
  fn: EventListener;
}

interface FooterButtonOptions {
  id: string;
  label: string;
  ariaLabel?: string;
  icon: string;
  disabled?: boolean;
}

// Teildaten laden; Fehler werden gemerkt und nach dem Rendern gemeldet,
// damit das Dashboard trotzdem nutzbar bleibt.
async function loadOrEmpty<T>(fn: () => Promise<T[]>, onError: () => void): Promise<T[]> {
  try { return await fn(); } catch (e) { console.error(e); onError(); return []; }
}

export default class WalletView {
  childId: string;
  child: ChildState | null | undefined;
  _handlers: BoundHandler[];
  _flashType: 'pos' | 'neg' | null;
  _activityRange: string;
  _transactions: Transaction[];
  _currency?: string;
  _loadFailed?: boolean;
  _unbindEdit?: (() => void) | null;
  _unbindRange?: (() => void) | null;

  constructor(childId: string) {
    this.childId = childId;
    this.child = null;
    this._handlers = [];
    this._flashType = null;
    // Gewählter Zeitraum bleibt beim Neu-Rendern (z. B. nach einer Buchung) erhalten
    this._activityRange = DEFAULT_RANGE_ID;
    this._transactions = [];
  }

  async render(): Promise<string> {
    const { children, settings } = getState();
    this.child = children.find(c => c.id === this.childId);

    if (!this.child) return renderChildNotFound();

    applyChildTheme(this.child.colorPaletteIndex);
    document.getElementById('toolbar-title')!.textContent = this.child.name;

    const currency = settings.currency ?? '€';
    this._loadFailed = false;
    const failed = () => { this._loadFailed = true; };
    const [transactions, goals, allowances, obligations] = await Promise.all([
      loadOrEmpty(() => api.getTransactions(this.childId), failed),
      loadOrEmpty(() => api.getGoals(this.childId), failed),
      loadOrEmpty(() => api.getAllowances(this.childId), failed),
      loadOrEmpty(() => api.getObligations(this.childId), failed),
    ]);

    const balance = this.child.balance;
    // Ziele, die am nächsten an der Erfüllung sind, zuerst
    const activeGoals = goals
      .filter(g => !g.purchasedAt)
      .sort((a, b) => a.targetAmount - b.targetAmount);

    const allowanceItem = ({ allowance, currency: cur }: { allowance: Allowance; currency: string }) =>
      render(blocks.allowanceItem, { allowance, currency: cur });

    const goalItem = ({ goal, currency: cur, balance: bal }: { goal: Goal; currency: string; balance: number }) =>
      render(blocks.goalItem, { goal, currency: cur, balance: bal, status: getGoalStatus(goal, bal, cur) });

    const formatDate = (iso: string) => new Intl.DateTimeFormat(getLocale()).format(new Date(iso));
    const obligationItem = (obligation: Obligation) => render(blocks.obligationItem, {
      obligation, currency,
      percent: Math.floor((toCents(obligation.originalAmount) - toCents(obligation.openAmount))
        / toCents(obligation.originalAmount) * 100),
      repaid: (toCents(obligation.originalAmount) - toCents(obligation.openAmount)) / 100,
      createdDate: formatDate(obligation.createdAt),
    });
    // Offene Verpflichtungen in Tilgungsreihenfolge (älteste zuerst); abgeschlossene nur im Buchungsverlauf
    const openObligations = obligations.filter(o => !o.completedAt && o.openAmount > 0)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

    const transactionList = ({ transactions: txs, currency: cur }: { transactions: TransactionListEntry[]; currency: string }) =>
      renderTransactionList(txs, cur, t('transaction.recentTitle'), { variant: 'rows', obligations });

    // Card-Fußzeile; aria-label nennt den Bereich, damit gleichlautende Buttons unterscheidbar sind
    const footerButton = ({ id, label, ariaLabel, icon: iconName, disabled = false }: FooterButtonOptions) =>
      render(blocks.footerButton, { id, label, ariaLabel, iconName, disabled });
    const cardFooter = (...items: string[]) => render(blocks.cardFooter, { content: items.filter(Boolean).join('') });
    const manageFooter = (id: string, ariaLabel: string, extra: string = '') => cardFooter(extra,
      footerButton({ id, label: t('common.manage'), ariaLabel, icon: 'settings' }));

    const activeAllowances = allowances.filter(a => a.isActive);
    const allowanceStatus = allowances.length === 0 ? null
      : activeAllowances.length === 0
        ? { tone: 'attention', icon: 'clock', text: t('allowance.paused') }
        : (next => next && { tone: 'info', icon: 'clock', text: next.text })(getNextPayout(activeAllowances));

    const statuses = getDashboardStatuses({ childId: this.childId, allowances, goals, balance });
    const finance = getFinancialStatus(this.child);
    const openObligationsTotal = openObligations.reduce((sum, o) => sum + toCents(o.openAmount), 0) / 100;
    // Hero zeigt nur das Guthaben; Vorschuss und Verpflichtungen erscheinen als knappe Status-Chips
    const heroChips = getHeroStatusChips(this.child, currency, openObligations);
    this._transactions = transactions;
    this._currency = currency;

    // „Letzte Buchungen“ zeigt nur die letzten 7 Tage (ab Mitternacht vor 6 Tagen)
    const recentSince = new Date();
    recentSince.setHours(0, 0, 0, 0);
    recentSince.setDate(recentSince.getDate() - 6);

    return render(blocks.main, {
      child: this.child,
      transactions,
      recentTransactions: withObligationMilestones(
        transactions.filter(tx => new Date(tx.date) >= recentSince),
        obligations.filter(o => o.completedAt && new Date(o.completedAt) >= recentSince),
      ),
      goals,
      activeGoals,
      allowances,
      currency,
      balance,
      allowanceItem,
      goalItem,
      transactionList,
      manageFooter,
      footerButton,
      cardFooter,
      allowanceStatus,
      statuses,
      heroChips,
      renderHeroStatusChips,
      finance,
      repayment: getRepaymentProgress(this.child, transactions),
      openObligations,
      openObligationsTotal,
      obligationItem,
      activityRangeControl: renderActivityRangeControl(this._activityRange),
      activityChart: transactions.length > 0 ? renderActivityChart(transactions, this._activityRange, currency) : '',
    });
  }

  mount(): void {
    const currency = getState().settings.currency ?? '€';
    if (this._loadFailed) {
      Toast.error(t('errors.loadFailed'), { action: { label: t('common.retry'), onClick: () => this._refresh() } });
    }
    const balanceEl = document.querySelector<HTMLElement>('.wallet-balance[data-balance]');
    if (balanceEl) {
      if (this._flashType) {
        const ft = this._flashType;
        this._flashType = null;
        balanceEl.classList.add(`wallet-balance--flash-${ft}`);
        balanceEl.addEventListener('animationend', () =>
          balanceEl.classList.remove(`wallet-balance--flash-${ft}`), { once: true });
      }
      animateCountUp(balanceEl, 0, parseFloat(balanceEl.dataset.balance!), currency);
    }

    const actions = {
      'btn-earn': () => this._book('earn'),
      'btn-spend': () => this._book('spend'),
      'btn-empty-earn': () => this._book('earn'),
      'btn-empty-spend': () => this._book('spend'),
      'btn-edit-child': () => this._editChild(),
      'btn-financial-rules': () => this._editFinancialRules(),
      'btn-repay-debt': () => this._repayDebt(),
      'btn-create-obligation': () => this._createObligation(),
      'btn-manage-allowances': () => this._manageAllowances(),
      'btn-create-allowance': () => this._createAllowance(),
      'btn-manage-goals': () => { location.hash = `#/wallet/${this.childId}/goals`; },
      'btn-create-goal': () => this._createGoal(),
    };

    for (const [id, h] of Object.entries(actions)) {
      const btn = document.getElementById(id);
      if (!btn) continue;
      btn.addEventListener('click', h);
      this._handlers.push({ el: btn, type: 'click', fn: h });
    }

    const walletSection = document.querySelector<HTMLElement>('.view-wallet');
    if (walletSection) this._unbindEdit = bindTransactionEditing(walletSection, this.childId, () => this._refresh());

    // Zeitraumwechsel: nur das Diagramm neu zeichnen, die übrige Ansicht bleibt unverändert
    const rangeEl = document.getElementById('activity-range');
    const chartEl = document.getElementById('activity-chart');
    if (rangeEl && chartEl) {
      const unbindRange = bindSegmentedControl(rangeEl, (range) => {
        this._activityRange = range;
        chartEl.innerHTML = renderActivityChart(this._transactions, range, this._currency!);
      });
      const unbindChart = bindActivityChart(chartEl);
      this._unbindRange = () => { unbindRange(); unbindChart(); };
    }
  }

  async _book(kind: TransactionKind): Promise<void> {
    if (!(await openTransactionForm(this.childId, kind))) return;
    this._flashType = kind === 'earn' ? 'pos' : 'neg';
    await this._refresh();
  }

  async _editChild() {
    if (!(await openChildForm(this.childId))) return;
    await this._refresh();
  }

  async _editFinancialRules() {
    if (await openFinancialRulesForm(this.childId)) await this._refresh();
  }

  async _repayDebt() {
    if (await openDebtRepaymentForm(this.childId)) await this._refresh();
  }

  async _createObligation() {
    if (await openObligationForm(this.childId)) await this._refresh();
  }

  _manageAllowances() {
    location.hash = `#/wallet/${this.childId}/allowances`;
  }

  async _createAllowance() {
    if (!(await openAllowanceForm(this.childId))) return;
    await this._refresh();
  }

  async _createGoal() {
    if (!(await openGoalForm(this.childId))) return;
    await this._refresh();
  }

  async _refresh() {
    if (!document.querySelector('.view-wallet')) return;
    // Wird der auslösende Button beim Neu-Rendern ersetzt (z. B. Empty-State → Liste),
    // landet der Fokus auf der gleichwertigen Aktion des neuen Zustands.
    const fallbacks: Record<string, string[]> = {
      '#btn-create-goal': ['#btn-manage-goals'],
      '#btn-create-allowance': ['#btn-manage-allowances'],
      '#btn-create-obligation': ['#obligations-card-title'],
      '#btn-empty-earn': ['#btn-earn'],
      '#btn-empty-spend': ['#btn-spend'],
    };
    await rerenderKeepingFocus(async () => {
      const html = await this.render();
      const section = document.querySelector('.view-wallet');
      if (!section) return;
      this.unmount();
      section.outerHTML = html;
      this.mount();
    }, (sel) => fallbacks[sel] ?? []);
  }

  unmount(): void {
    this._handlers.forEach(({ el, type, fn }) => el.removeEventListener(type, fn));
    this._handlers = [];
    this._unbindRange?.();
    this._unbindRange = null;
    this._unbindEdit?.();
    this._unbindEdit = null;
  }
}
