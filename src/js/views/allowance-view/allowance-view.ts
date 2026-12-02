// views/allowance-view/allowance-view.ts – Taschengeld-Regeln eines Kindes (Route: #/wallet/:id/allowances)
import './allowance-view.css';

import { api } from '../../data/api.ts';
import { getState } from '../../core/state.ts';
import { applyChildTheme, formatCurrency, formatAllowanceSchedule } from '../../ui/utils.ts';
import { confirm, rerenderKeepingFocus } from '../../components/modal/modal.ts';
import { Toast } from '../../components/toast/toast.ts';
import { confirmWithPin } from '../../components/pin-prompt/pin-prompt.ts';
import { openAllowanceForm } from '../../components/allowance-form/allowance-form.ts';
import { renderChildNotFound } from '../../components/empty-state/empty-state.ts';
import { getNextPayout } from '../../domain/status.ts';
import { describeError } from '../../core/errors.ts';
import { t } from '../../core/i18n.ts';
import { parseBlocks, render } from '../../ui/template.ts';
import allowanceViewHtml from './allowance-view.html?raw';
import type { Allowance, ChildState } from '../../domain/types.ts';

const blocks = parseBlocks(allowanceViewHtml);

interface BoundHandler {
  el: Element;
  type: string;
  fn: EventListener;
}

function allowanceStatus(allowance: Allowance) {
  if (!allowance.isActive) return { tone: 'attention', icon: 'clock', text: t('allowance.paused') };
  const next = getNextPayout([allowance]);
  return next && { tone: 'info', icon: 'clock', text: next.text };
}

export default class AllowanceView {
  childId: string;
  child: ChildState | null | undefined;
  allowances: Allowance[];
  _handlers: BoundHandler[];
  _loadFailed?: boolean;

  constructor(childId: string) {
    this.childId = childId;
    this.child = null;
    this.allowances = [];
    this._handlers = [];
  }

  async render(): Promise<string> {
    const { children, settings } = getState();
    this.child = children.find(c => c.id === this.childId);

    if (!this.child) return renderChildNotFound();

    applyChildTheme(this.child.colorPaletteIndex);
    document.getElementById('toolbar-title')!.textContent = t('allowance.toolbarTitle', { name: this.child.name });

    try {
      this.allowances = await api.getAllowances(this.childId);
    } catch (e) {
      console.error(e);
      this.allowances = [];
      this._loadFailed = true;
    }

    const currency = settings.currency ?? '€';
    const allowanceItem = ({ allowance, currency: cur }: { allowance: Allowance; currency: string }) =>
      render(blocks.allowanceItem, { allowance, currency: cur, status: allowanceStatus(allowance) });

    return render(blocks.main, { child: this.child, allowances: this.allowances, currency, allowanceItem });
  }

  mount(): void {
    if (this._loadFailed) {
      this._loadFailed = false;
      Toast.error(t('errors.loadFailed'), { action: { label: t('common.retry'), onClick: () => this._refreshAllowances() } });
    }

    for (const id of ['btn-add-allowance', 'btn-empty-add-allowance']) {
      const btn = document.getElementById(id);
      if (!btn) continue;
      const h = () => this._showAllowanceForm();
      btn.addEventListener('click', h);
      this._handlers.push({ el: btn, type: 'click', fn: h });
    }

    const list = document.getElementById('allowance-list');
    if (list) {
      const onClick = (e: Event) => {
        const btn = (e.target as HTMLElement).closest<HTMLElement>('button[data-action]');
        if (!btn) return;
        const { action, allowanceId } = btn.dataset;
        if (action === 'edit') this._showAllowanceForm(allowanceId);
        if (action === 'delete') this._deleteAllowance(allowanceId);
      };
      const onChange = (e: Event) => {
        const input = (e.target as HTMLElement).closest<HTMLInputElement>('input[data-action="toggle"]');
        if (input) this._toggleAllowance(input.dataset.allowanceId, input.checked);
      };
      list.addEventListener('click', onClick);
      list.addEventListener('change', onChange);
      this._handlers.push({ el: list, type: 'click', fn: onClick });
      this._handlers.push({ el: list, type: 'change', fn: onChange });
    }
  }

  async _showAllowanceForm(allowanceId: string | null | undefined = null): Promise<void> {
    const existing = allowanceId ? this.allowances.find(a => a.id === allowanceId) : null;
    if (await openAllowanceForm(this.childId, existing)) await this._refreshAllowances();
  }

  async _toggleAllowance(allowanceId: string | undefined, isActive: boolean): Promise<void> {
    const allowance = this.allowances.find(a => a.id === allowanceId);
    if (!allowance) return;
    // Bei Abbruch springt der Schalter beim Neu-Rendern auf den gespeicherten Stand zurück
    if (!(await confirmWithPin(isActive ? t('pin.reasons.ruleActivate') : t('pin.reasons.rulePause')))) {
      await this._refreshAllowances();
      return;
    }
    try {
      await api.updateAllowance(allowanceId!, {
        amount: allowance.amount,
        frequency: allowance.frequency,
        dayOfWeek: allowance.dayOfWeek,
        dayOfMonth: allowance.dayOfMonth,
        isActive,
      });
      allowance.isActive = isActive;
      Toast.success(isActive ? t('allowance.activated') : t('allowance.pausedToast'));
    } catch (e) {
      console.error(e);
      Toast.error(describeError(e, t('allowance.toggleFailed')), {
        action: { label: t('common.retry'), onClick: () => this._toggleAllowance(allowanceId, isActive) },
      });
    }
    // Schalter und Statushinweis (nächste Auszahlung / pausiert) mit dem gespeicherten Stand abgleichen;
    // der Fokus bleibt dabei auf dem Schalter
    await this._refreshAllowances();
  }

  async _deleteAllowance(allowanceId: string | undefined): Promise<void> {
    const allowance = this.allowances.find(a => a.id === allowanceId);
    if (!allowance) return;

    const confirmed = await confirm(
      t('allowance.deleteTitle'),
      t('allowance.deleteMessage', {
        amount: formatCurrency(allowance.amount, getState().settings.currency ?? '€'),
        schedule: formatAllowanceSchedule(allowance),
      }),
    );
    if (!confirmed) return;
    if (!(await confirmWithPin(t('pin.reasons.ruleDelete')))) return;
    await this._doDelete(allowanceId!);
  }

  async _doDelete(allowanceId: string): Promise<void> {
    try {
      await api.deleteAllowance(allowanceId);
      Toast.success(t('allowance.deleted'));
      await this._refreshAllowances();
    } catch (e) {
      console.error(e);
      Toast.error(describeError(e, t('allowance.deleteFailed')), {
        action: { label: t('common.retry'), onClick: () => this._doDelete(allowanceId) },
      });
    }
  }

  async _refreshAllowances(): Promise<void> {
    await rerenderKeepingFocus(async () => {
      const html = await this.render();
      this.unmount();
      document.getElementById('app')!.innerHTML = html;
      this.mount();
    }, () => ['#btn-add-allowance']);
  }
  unmount(): void {
    this._handlers.forEach(({ el, type, fn }) => el.removeEventListener(type, fn));
    this._handlers = [];
  }
}
