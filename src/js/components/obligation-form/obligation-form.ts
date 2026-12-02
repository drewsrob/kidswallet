import { api } from '../../data/api.ts';
import { getState, setState } from '../../core/state.ts';
import { calculateObligationAmount } from '../../domain/finance.ts';
import { t } from '../../core/i18n.ts';
import { describeError } from '../../core/errors.ts';
import { escapeHtml, formatCurrency } from '../../ui/utils.ts';
import { amountRule, parseAmount, requiredRule } from '../../domain/validation.ts';
import { Modal, clearFieldError } from '../modal/modal.ts';
import { confirmWithPin } from '../pin-prompt/pin-prompt.ts';
import { Toast } from '../toast/toast.ts';
import { renderSegmentedControl, bindSegmentedControl } from '../segmented-control/segmented-control.ts';
import { parseBlocks, render } from '../../ui/template.ts';
import obligationFormHtml from './obligation-form.html?raw';
import type { ParsedAmount } from '../../domain/validation.ts';
import type { AppState } from '../../domain/types.ts';

const blocks = parseBlocks(obligationFormHtml);

const SHARE_OPTIONS = ['5', '10', '25', '50', '100', 'custom'];
const MAX_DAMAGE = 99999;

type ShareValue = Pick<ParsedAmount, 'value'> & Partial<Pick<ParsedAmount, 'empty' | 'error'>>;

interface ObligationReading {
  selected: string;
  /** null = unvollständig */
  amount: number | null;
  damageAmount?: number;
  sharePercent?: number;
}

const isValidShare = (parsed: ShareValue) => !parsed.empty && !parsed.error && parsed.value >= 0 && parsed.value <= 100;

/** Liest Schaden und Beteiligung und berechnet daraus den zu ersetzenden Betrag (null = unvollständig). */
function readObligation(root: ParentNode): ObligationReading {
  const segmentControl = root.querySelector('#obligation-share-buttons');
  const selected = segmentControl?.querySelector<HTMLElement>('[aria-pressed="true"]')?.dataset.value ?? '50';
  const share: ShareValue = selected === 'custom'
    ? parseAmount(root.querySelector<HTMLInputElement>('#obligation-share-custom')!.value) : { value: Number(selected) };
  const damage = parseAmount(root.querySelector<HTMLInputElement>('#obligation-damage')!.value);
  if (!isValidShare(share) || damage.empty || damage.error || damage.value <= 0 || damage.value > MAX_DAMAGE) {
    return { selected, amount: null };
  }
  return {
    selected, damageAmount: damage.value, sharePercent: share.value,
    amount: calculateObligationAmount(damage.value, share.value),
  };
}

export async function openObligationForm(childId: string): Promise<boolean> {
  const { children, settings } = getState();
  const child = children.find(c => c.id === childId);
  if (!child) {
    Toast.error(t('errors.childNotFound'));
    return false;
  }
  const currency = settings.currency ?? '€';
  const shareRule = (raw: string | null | undefined) => (isValidShare(parseAmount(raw)) ? '' : t('obligations.invalidShare'));
  const modal = new Modal({
    title: t('obligations.create'), subtitle: escapeHtml(child.name),
    icon: 'list', help: 'obligations', sheet: true,
    content: render(blocks.form, { currency }),
    fields: {
      'obligation-title': requiredRule(t('obligations.titleRequired')),
      'obligation-damage': amountRule({ max: MAX_DAMAGE, currency }),
      'obligation-share-custom': shareRule,
    },
    actions: [
      { label: t('common.cancel'), value: 'cancel', variant: 'secondary' },
      { label: t('common.create'), value: 'create', variant: 'primary', pin: true },
    ],
    validate: (value, ctx) => value !== 'create' || readObligation(ctx.root).amount !== 0,
    submit: async (_value, ctx) => {
      if (!(await confirmWithPin(t('obligations.create')))) return false;
      const read = (id: string) => ctx.root.querySelector<HTMLInputElement | HTMLTextAreaElement>(`#${id}`)!.value;
      const { damageAmount, sharePercent } = readObligation(ctx.root);
      await api.createObligation(childId, {
        title: read('obligation-title'), description: read('obligation-description'), damageAmount, sharePercent,
      });
      return api.getState();
    },
    errorMessage: error => describeError(error, t('obligations.saveFailed')),
  });
  const result = modal.open();
  const root = document.getElementById('obligation-title')!.closest<HTMLElement>('.modal-overlay')!;
  const createButton = root.querySelector<HTMLButtonElement>('.modal-actions [data-value="create"]');
  
  // Segment Control initialisieren
  const shareControl = root.querySelector('#obligation-share-control')!;
  shareControl.innerHTML = renderSegmentedControl({
    id: 'obligation-share-buttons',
    label: t('obligations.share'),
    options: SHARE_OPTIONS.map(value => ({
      value,
      label: value === 'custom' ? t('obligations.custom') : `${value}%`,
      ariaLabel: value === 'custom' ? t('obligations.custom') : `${value} ${t('common.percent')}`,
    })),
    selected: '50',
  });
  
  const segmentedControl = root.querySelector<HTMLElement>('#obligation-share-buttons')!;
  const update = () => {
    const selected = segmentedControl.querySelector<HTMLElement>('[aria-pressed="true"]')!.dataset.value;
    const customInput = root.querySelector<HTMLInputElement>('#obligation-share-custom')!;
    customInput.disabled = selected !== 'custom';
    customInput.setAttribute('aria-required', String(!customInput.disabled));
    if (customInput.disabled) clearFieldError(root, customInput.id);
    updateDisplay();
  };
  
  const updateDisplay = () => {
    const { amount } = readObligation(root);
    root.querySelector('#obligation-result')!.textContent = amount === null ? '–' : formatCurrency(amount, currency);
    root.querySelector('#obligation-result-hint')!.textContent = amount === 0 ? t('obligations.nothingToReplace') : '';
    if (createButton) createButton.disabled = amount === 0;
  };
  
  const unbindShareControl = bindSegmentedControl(segmentedControl, update);
  root.addEventListener('input', updateDisplay);
  update();
  
  const action = await result;
  root.removeEventListener('input', updateDisplay);
  unbindShareControl();
  if (action !== 'create') return false;
  setState(modal.result as Partial<AppState>);
  Toast.success(t('obligations.created'));
  return true;
}
