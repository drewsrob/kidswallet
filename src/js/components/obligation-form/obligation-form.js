import { api } from '../../api.js';
import { getState, setState } from '../../state.js';
import { calculateObligationAmount } from '../../finance.js';
import { t } from '../../i18n.js';
import { describeError } from '../../errors.js';
import { escapeHtml, formatCurrency } from '../../utils.js';
import { amountRule, parseAmount, requiredRule } from '../../validation.js';
import { Modal, clearFieldError } from '../modal/modal.js';
import { confirmWithPin } from '../pin-prompt/pin-prompt.js';
import { Toast } from '../toast/toast.js';
import { renderSegmentedControl, bindSegmentedControl } from '../segmented-control/segmented-control.js';

const SHARE_OPTIONS = ['5', '10', '25', '50', '100', 'custom'];
const MAX_DAMAGE = 99999;

const isValidShare = parsed => !parsed.empty && !parsed.error && parsed.value >= 0 && parsed.value <= 100;

/** Liest Schaden und Beteiligung und berechnet daraus den zu ersetzenden Betrag (null = unvollständig). */
function readObligation(root) {
  const segmentControl = root.querySelector('#obligation-share-buttons');
  const selected = segmentControl?.querySelector('[aria-pressed="true"]')?.dataset.value ?? '50';
  const share = selected === 'custom'
    ? parseAmount(root.querySelector('#obligation-share-custom').value) : { value: Number(selected) };
  const damage = parseAmount(root.querySelector('#obligation-damage').value);
  if (!isValidShare(share) || damage.empty || damage.error || damage.value <= 0 || damage.value > MAX_DAMAGE) {
    return { selected, amount: null };
  }
  return {
    selected, damageAmount: damage.value, sharePercent: share.value,
    amount: calculateObligationAmount(damage.value, share.value),
  };
}

export async function openObligationForm(childId) {
  const { children, settings } = getState();
  const child = children.find(c => c.id === childId);
  if (!child) {
    Toast.error(t('errors.childNotFound'));
    return false;
  }
  const currency = settings.currency ?? '€';
  const shareRule = raw => (isValidShare(parseAmount(raw)) ? '' : t('obligations.invalidShare'));
  const modal = new Modal({
    title: t('obligations.create'), subtitle: escapeHtml(child.name),
    icon: 'list', help: 'obligations', sheet: true,
    content: `
      <div class="form-group">
        <label class="form-label" for="obligation-title">${t('obligations.titleLabel')}</label>
        <input class="form-input" id="obligation-title" maxlength="60" aria-required="true"
          placeholder="${t('obligations.titlePlaceholder')}">
      </div>
      <div class="form-group">
        <label class="form-label" for="obligation-description">${t('obligations.descriptionLabel')} (${t('common.optional')})</label>
        <textarea class="form-input" id="obligation-description" maxlength="500" rows="2"></textarea>
      </div>
      <div class="form-group">
        <label class="form-label" for="obligation-damage">${t('obligations.damageAmount')}</label>
        <div class="input-affix">
          <input class="form-input" id="obligation-damage" type="text" inputmode="decimal" aria-required="true" autocomplete="off">
          <span class="input-affix__unit" aria-hidden="true">${escapeHtml(currency)}</span>
        </div>
      </div>
      <fieldset class="finance-options">
        <legend class="form-label">${t('obligations.share')}</legend>
        <div id="obligation-share-control"></div>
      </fieldset>
      <div class="form-group">
        <label class="form-label" for="obligation-share-custom">${t('obligations.customShare')}</label>
        <div class="input-affix">
          <input class="form-input" id="obligation-share-custom" type="text" inputmode="decimal" aria-required="false" autocomplete="off" disabled>
          <span class="input-affix__unit" aria-hidden="true">%</span>
        </div>
        <p class="form-hint">${t('obligations.shareHint')}</p>
      </div>
      <p class="form-hint">${t('obligations.resultHint')}</p>
      <dl class="finance-facts obligation-result" aria-live="polite">
        <div class="finance-facts__primary">
          <dt>${t('obligations.amountToReplace')}</dt>
          <dd id="obligation-result">–</dd>
        </div>
      </dl>
      <p class="form-hint" id="obligation-result-hint" role="status"></p>`,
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
      const read = id => ctx.root.querySelector(`#${id}`).value;
      const { damageAmount, sharePercent } = readObligation(ctx.root);
      await api.createObligation(childId, {
        title: read('obligation-title'), description: read('obligation-description'), damageAmount, sharePercent,
      });
      return api.getState();
    },
    errorMessage: error => describeError(error, t('obligations.saveFailed')),
  });
  const result = modal.open();
  const root = document.getElementById('obligation-title').closest('.modal-overlay');
  const createButton = root.querySelector('.modal-actions [data-value="create"]');
  
  // Segment Control initialisieren
  const shareControl = root.querySelector('#obligation-share-control');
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
  
  const segmentedControl = root.querySelector('#obligation-share-buttons');
  const update = () => {
    const selected = segmentedControl.querySelector('[aria-pressed="true"]').dataset.value;
    const customInput = root.querySelector('#obligation-share-custom');
    customInput.disabled = selected !== 'custom';
    customInput.setAttribute('aria-required', String(!customInput.disabled));
    if (customInput.disabled) clearFieldError(root, customInput.id);
    updateDisplay();
  };
  
  const updateDisplay = () => {
    const { amount } = readObligation(root);
    root.querySelector('#obligation-result').textContent = amount === null ? '–' : formatCurrency(amount, currency);
    root.querySelector('#obligation-result-hint').textContent = amount === 0 ? t('obligations.nothingToReplace') : '';
    if (createButton) createButton.disabled = amount === 0;
  };
  
  const unbindShareControl = bindSegmentedControl(segmentedControl, update);
  root.addEventListener('input', updateDisplay);
  update();
  
  const action = await result;
  root.removeEventListener('input', updateDisplay);
  unbindShareControl();
  if (action !== 'create') return false;
  setState(modal.result);
  Toast.success(t('obligations.created'));
  return true;
}
