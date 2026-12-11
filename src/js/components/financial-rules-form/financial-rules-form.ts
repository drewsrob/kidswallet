import './financial-rules-form.css';
import { api } from '../../data/api.ts';
import { getState, setState } from '../../core/state.ts';
import { DEFAULT_FINANCIAL_RULES, getFinancialStatus } from '../../domain/finance.ts';
import { t } from '../../core/i18n.ts';
import { describeError } from '../../core/errors.ts';
import { escapeHtml, formatCurrency } from '../../ui/utils.ts';
import { amountRule, parseAmount } from '../../domain/validation.ts';
import { Modal } from '../modal/modal.ts';
import { confirmWithPin } from '../pin-prompt/pin-prompt.ts';
import { Toast } from '../toast/toast.ts';
import { renderSlideToggle, bindSlideToggle } from '../slide-toggle/slide-toggle.ts';
import { parseBlocks, render } from '../../ui/template.ts';
import financialRulesFormHtml from './financial-rules-form.html?raw';
import type { ChildWithStatus, FeeModel } from '../../domain/types.ts';

const blocks = parseBlocks(financialRulesFormHtml);

function updateChild(child: ChildWithStatus): void {
  setState({ children: getState().children.map(c => c.id === child.id ? { ...c, ...child } : c) });
}

export async function openFinancialRulesForm(childId: string): Promise<boolean> {
  const { children, settings } = getState();
  const child = children.find(c => c.id === childId);
  if (!child) return false;
  const rules = child.financialRules ?? DEFAULT_FINANCIAL_RULES;
  const status = getFinancialStatus(child);
  const currency = settings.currency ?? '€';
  if (status.advanceActive) {
    // Solange ein Vorschuss läuft, sind die Regeln gesperrt – der Dialog zeigt nur den Hinweis
    await new Modal({
      title: t('finance.title'),
      subtitle: escapeHtml(child.name),
      icon: 'shield', help: 'finance', sheet: true,
      content: render(blocks.rulesLocked),
      actions: [{ label: t('common.close'), value: 'close', variant: 'secondary' }],
    }).open();
    return false;
  }
  const numericField = (id: string, label: string, value: number, unit: string) => render(blocks.numericField, { id, label, value, unit });
  const modal = new Modal({
    title: t('finance.title'),
    subtitle: escapeHtml(child.name),
    icon: 'shield', help: 'finance', sheet: true,
    content: render(blocks.rulesForm, {
      rules, currency, numericField, advancesBlocked: status.advancesBlocked,
    }),
    actions: [
      { label: t('common.cancel'), value: 'cancel', variant: 'secondary' },
      { label: t('common.save'), value: 'save', variant: 'primary', pin: true },
    ],
    validate: (_value, ctx) => {
      if (!ctx.root.querySelector<HTMLInputElement>('#finance-toggle .slide-toggle__input')!.checked) return true;
      const model = ctx.root.querySelector<HTMLSelectElement>('#finance-model')!.value;
      const fields: [id: string, max: number, allowZero: boolean][] = [['finance-limit', 99999, false]];
      if (model === 'fixed') fields.push(['finance-fee', 99999, true]);
      if (model === 'interest') fields.push(['finance-percent', 100, true]);
      let ok = true;
      for (const [id, max, allowZero] of fields) {
        const { value, empty, error } = parseAmount(ctx.root.querySelector<HTMLInputElement>(`#${id}`)!.value);
        if (empty || error || value > max || (!allowZero && value === 0)) {
          ctx.fieldError(id, t('finance.invalidValue', { max }));
          ok = false;
        }
      }
      return ok;
    },
    submit: async (_value, ctx) => {
      if (!(await confirmWithPin(t('finance.pinReason')))) return false;
      const allowAdvances = ctx.root.querySelector<HTMLInputElement>('#finance-toggle .slide-toggle__input')!.checked;
      const feeModel = ctx.root.querySelector<HTMLSelectElement>('#finance-model')!.value as FeeModel;
      const read = (id: string) => parseAmount(ctx.root.querySelector<HTMLInputElement>(`#${id}`)!.value).value;
      return api.updateFinancialRules(childId, {
        ...rules, allowAdvances,
        ...(allowAdvances ? {
          maxDebt: read('finance-limit'), feeModel,
          fixedFee: feeModel === 'fixed' ? read('finance-fee') : rules.fixedFee,
          repaymentPercent: feeModel === 'interest' ? read('finance-percent') : rules.repaymentPercent,
        } : {}),
      });
    },
    errorMessage: e => describeError(e, t('finance.saveFailed')),
  });
  const result = modal.open();
  const root = document.getElementById('finance-toggle')!.closest<HTMLElement>('.modal-overlay')!;
  
  // Slide Toggle initialisieren
  const toggleContainer = root.querySelector('#finance-toggle')!;
  toggleContainer.innerHTML = renderSlideToggle({
    id: 'finance-enabled-toggle',
    label: t('finance.allowAdvances'),
    checked: rules.allowAdvances,
  });
  
  const toggleElement = root.querySelector<HTMLElement>('#finance-enabled-toggle')!;
  // Felder bleiben immer sichtbar (kein Layout-Sprung); nicht zutreffende werden nur deaktiviert.
  const updateFieldStates = () => {
    const isEnabled = root.querySelector<HTMLInputElement>('#finance-toggle .slide-toggle__input')!.checked;
    const model = root.querySelector<HTMLSelectElement>('#finance-model')!.value;
    root.querySelector<HTMLFieldSetElement>('#finance-options')!.disabled = !isEnabled;
    root.querySelector<HTMLInputElement>('#finance-fee')!.disabled = model !== 'fixed';
    root.querySelector<HTMLInputElement>('#finance-percent')!.disabled = model !== 'interest';
  };
  
  const unbindToggle = bindSlideToggle(toggleElement, updateFieldStates);
  updateFieldStates();
  
  const onChange = (e: Event) => {
    if ((e.target as Element).id === 'finance-model') updateFieldStates();
  };
  root.addEventListener('change', onChange);
  
  const action = await result;
  unbindToggle();
  root.removeEventListener('change', onChange);
  if (action !== 'save') return false;
  updateChild(modal.result as ChildWithStatus);
  Toast.success(t('finance.saved'));
  return true;
}

export async function openDebtRepaymentForm(childId: string): Promise<boolean> {
  const { children, settings } = getState();
  const child = children.find(c => c.id === childId);
  if (!child) return false;
  const status = getFinancialStatus(child);
  const max = Math.min(status.availableBalance, status.totalDebt);
  const currency = settings.currency ?? '€';
  const quick = [...[1, 2, 5].map(amount => ({ amount, label: formatCurrency(amount, currency) })),
    { amount: max, label: t('finance.repayFull') }];
  const modal = new Modal({
    title: t('finance.repay'), icon: 'exchange', help: 'finance', sheet: true,
    content: render(blocks.repaymentForm, { currency, quick, max }),
    fields: { 'repayment-amount': amountRule({ max, currency }) },
    actions: [
      { label: t('common.cancel'), value: 'cancel', variant: 'secondary' },
      { label: t('common.record'), value: 'repay', variant: 'primary', pin: true },
    ],
    submit: async (_value, ctx) => {
      if (!(await confirmWithPin(t('finance.repay')))) return false;
      return api.repayDebt(childId, { amount: parseAmount(ctx.root.querySelector<HTMLInputElement>('#repayment-amount')!.value).value });
    },
    errorMessage: e => describeError(e, t('transaction.bookingFailed')),
  });
  const result = modal.open();
  const input = document.getElementById('repayment-amount') as HTMLInputElement;
  const buttons = [...input.parentElement!.querySelectorAll<HTMLElement>('[data-repay-amount]')];
  const syncPressed = () => buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.repayAmount === input.value)));
  input.parentElement!.addEventListener('click', (e) => {
    const button = (e.target as Element).closest<HTMLElement>('[data-repay-amount]');
    if (!button) return;
    input.value = button.dataset.repayAmount!;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  input.addEventListener('input', syncPressed);
  if (await result !== 'repay') return false;
  updateChild((modal.result as { child: ChildWithStatus }).child);
  Toast.success(t('finance.repaid'));
  return true;
}
