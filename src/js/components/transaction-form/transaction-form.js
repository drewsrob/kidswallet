// components/transaction-form/transaction-form.js – Modal für manuelle Einnahmen/Ausgaben

import { api } from '../../api.js';
import { getState } from '../../state.js';
import { formatCurrency, escapeHtml } from '../../utils.js';
import { Modal } from '../modal/modal.js';
import { Toast } from '../toast/toast.js';
import { t } from '../../i18n.js';
import { describeError } from '../../errors.js';
import { amountRule, dateRule, parseAmount, formatAmountInput } from '../../validation.js';
import { confirmWithPin } from '../pin-prompt/pin-prompt.js';
import { getFinancialStatus, isEditableTransaction } from '../../finance.js';

const MAX_AMOUNT = 9999.99;

/**
 * Einnahme oder Ausgabe für ein Kind erfassen.
 * @param {string} childId
 * @param {'earn'|'spend'} kind
 * @returns {Promise<boolean>} true, wenn erfasst wurde
 */
export async function openTransactionForm(childId, kind) {
  const { settings, children } = getState();
  const currency = settings.currency ?? '€';
  const child = children.find(c => c.id === childId);
  if (!child) return false;

  const isSpend = kind === 'spend';
  const finance = getFinancialStatus(child);
  const readAmount = (root) => parseAmount(root.querySelector('#tx-amount')?.value).value;

  const modal = new Modal({
    title: t(`transaction.${kind}Title`),
    subtitle: t(`transaction.${kind}Subtitle`, { name: escapeHtml(child.name) }),
    icon: isSpend ? 'minus' : 'plus',
    tone: kind,
    help: kind,
    sheet: true,
    content: /* html */`
      <div class="form-group form-group--primary">
        <label class="form-label" for="tx-amount">${t('transaction.amountLabel', { currency: escapeHtml(currency) })}</label>
        <div class="input-affix">
          <input class="form-input form-input--amount" id="tx-amount" type="text" inputmode="decimal"
            enterkeyhint="done" aria-required="true" placeholder="${formatAmountInput(0)}" autocomplete="off"
            ${isSpend ? 'aria-describedby="tx-amount-hint"' : ''}>
          <span class="input-affix__unit" aria-hidden="true">${escapeHtml(currency)}</span>
        </div>
        ${isSpend
          ? `<p class="form-hint" id="tx-amount-hint">${t('transaction.available', { amount: `<strong>${formatCurrency(child.balance, currency)}</strong>` })}
              ${finance.allowAdvances && finance.advancesBlocked
                ? t('finance.blockedByObligations')
                : t('finance.borrowingAvailable', { amount: formatCurrency(finance.remainingAdvance, currency) })}</p>`
          : ''}
      </div>
      <div class="form-group">
        <label class="form-label" for="tx-desc">${t('transaction.descriptionLabel')} <span class="form-optional">(${t('common.optional')})</span></label>
        <input class="form-input" id="tx-desc" type="text" enterkeyhint="done"
          maxlength="60" placeholder="${t(`transaction.${kind}Placeholder`)}" autocomplete="off">
      </div>
    `,
    actions: [
      { label: t('common.cancel'), value: 'cancel', variant: 'secondary' },
      { label: t('common.record'), value: 'confirm', variant: 'primary', pin: true },
    ],
    fields: {
      'tx-amount': amountRule({ max: MAX_AMOUNT, currency }),
    },
    submit: async (_value, ctx) => {
      if (!(await confirmWithPin(isSpend ? t('pin.reasons.spend') : t('pin.reasons.earn')))) return false;
      const amt = readAmount(ctx.root);
      // Ohne Beschreibung wird nichts Sprachabhängiges gespeichert – die Liste zeigt dann einen allgemeinen Titel
      const desc = ctx.root.querySelector('#tx-desc')?.value?.trim() || '';
      const res = await api.addTransaction(childId, {
        amount: isSpend ? -amt : amt,
        type: 'manual',
        description: desc,
      });
      Object.assign(child, res.child);
      return amt;
    },
    errorMessage: (e) => describeError(e, t('transaction.bookingFailed')),
  });

  if (await modal.open() !== 'confirm') return false;

  const amountText = formatCurrency(modal.result, currency);
  Toast.success(t(isSpend ? 'transaction.spendSaved' : 'transaction.earnSaved', { amount: amountText }));
  return true;
}

const localDay = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

/**
 * Manuell erfasste Einnahme/Ausgabe nachträglich korrigieren (dieselbe Buchung wird aktualisiert).
 * @param {string} childId
 * @param {string} transactionId
 * @returns {Promise<boolean>} true, wenn gespeichert wurde
 */
export async function openTransactionEditForm(childId, transactionId) {
  const { settings, children } = getState();
  const currency = settings.currency ?? '€';
  const child = children.find(c => c.id === childId);
  if (!child) return false;

  let transactions;
  try {
    transactions = await api.getTransactions(childId);
  } catch (e) {
    console.error(e);
    Toast.error(describeError(e, t('errors.loadFailed')));
    return false;
  }
  const tx = transactions.find(item => item.id === transactionId);
  if (!tx || !isEditableTransaction(tx)) return false;

  const today = localDay(new Date());
  const linked = !!tx.groupId && transactions.some(other => other.id !== tx.id && other.groupId === tx.groupId);
  const isSpend = tx.amount < 0;
  const readAmount = (root) => parseAmount(root.querySelector('#tx-amount')?.value).value;

  const modal = new Modal({
    title: t('transaction.editTitle'),
    subtitle: t('transaction.editSubtitle', { name: escapeHtml(child.name) }),
    icon: 'edit',
    tone: isSpend ? 'spend' : 'earn',
    sheet: true,
    content: /* html */`
      <div class="form-group">
        <label class="form-label" for="tx-kind">${t('transaction.kindLabel')}</label>
        <select class="form-select" id="tx-kind"${linked ? ' disabled' : ''}>
          <option value="earn"${isSpend ? '' : ' selected'}>${t('transaction.kinds.earn.label')}</option>
          <option value="spend"${isSpend ? ' selected' : ''}>${t('transaction.kinds.spend.label')}</option>
        </select>
      </div>
      <div class="form-group form-group--primary">
        <label class="form-label" for="tx-amount">${t('transaction.amountLabel', { currency: escapeHtml(currency) })}</label>
        <div class="input-affix">
          <input class="form-input form-input--amount" id="tx-amount" type="text" inputmode="decimal"
            enterkeyhint="done" aria-required="true" autocomplete="off"
            value="${formatAmountInput(Math.abs(tx.amount))}"${linked ? ' disabled aria-describedby="tx-locked-hint"' : ''}>
          <span class="input-affix__unit" aria-hidden="true">${escapeHtml(currency)}</span>
        </div>
        ${linked ? `<p class="form-hint" id="tx-locked-hint">${t('transaction.amountLocked')}</p>` : ''}
      </div>
      <div class="form-group">
        <label class="form-label" for="tx-desc">${t('transaction.descriptionLabel')} <span class="form-optional">(${t('common.optional')})</span></label>
        <input class="form-input" id="tx-desc" type="text" enterkeyhint="done" maxlength="60"
          value="${escapeHtml(tx.description ?? '')}" autocomplete="off">
      </div>
      <div class="form-group">
        <label class="form-label" for="tx-date">${t('transaction.dateLabel')}</label>
        <input class="form-input" id="tx-date" type="date" max="${today}" aria-required="true"
          value="${localDay(new Date(tx.date))}">
      </div>
    `,
    actions: [
      { label: t('common.cancel'), value: 'cancel', variant: 'secondary' },
      { label: t('common.save'), value: 'confirm', variant: 'primary', pin: true },
    ],
    fields: {
      'tx-amount': amountRule({ max: MAX_AMOUNT, currency }),
      'tx-date': dateRule({ max: today }),
    },
    submit: async (_value, ctx) => {
      if (!(await confirmWithPin(t('pin.reasons.transactionEdit')))) return false;
      const amount = readAmount(ctx.root);
      const spend = ctx.root.querySelector('#tx-kind').value === 'spend';
      const res = await api.updateTransaction(childId, tx.id, {
        amount: spend ? -amount : amount,
        description: ctx.root.querySelector('#tx-desc')?.value?.trim() || '',
        date: ctx.root.querySelector('#tx-date').value,
      });
      Object.assign(child, res.child);
      return true;
    },
    errorMessage: (e) => describeError(e, t('transaction.updateFailed')),
  });

  if (await modal.open() !== 'confirm') return false;

  Toast.success(t('transaction.updated'));
  return true;
}

/**
 * Klicks auf die Bearbeiten-Schaltflächen der Buchungsliste (delegiert) mit dem Bearbeitungsdialog verbinden.
 * @param {HTMLElement} root  Element, das die Buchungsliste enthält
 * @param {string} childId
 * @param {() => Promise<void>|void} onChanged  wird nach einer gespeicherten Änderung aufgerufen
 * @returns {() => void} Funktion zum Entfernen des Listeners
 */
export function bindTransactionEditing(root, childId, onChanged) {
  const handler = async (e) => {
    const btn = e.target.closest('[data-action="edit-transaction"]');
    if (!btn || !root.contains(btn)) return;
    if (await openTransactionEditForm(childId, btn.dataset.transactionId)) await onChanged();
  };
  root.addEventListener('click', handler);
  return () => root.removeEventListener('click', handler);
}