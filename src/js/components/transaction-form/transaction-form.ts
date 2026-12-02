// components/transaction-form/transaction-form.ts – Modal für manuelle Einnahmen/Ausgaben

import { api } from '../../data/api.ts';
import { getState } from '../../core/state.ts';
import { formatCurrency, escapeHtml } from '../../ui/utils.ts';
import { Modal } from '../modal/modal.ts';
import { Toast } from '../toast/toast.ts';
import { t } from '../../core/i18n.ts';
import { describeError } from '../../core/errors.ts';
import { amountRule, dateRule, parseAmount } from '../../domain/validation.ts';
import { confirmWithPin } from '../pin-prompt/pin-prompt.ts';
import { getFinancialStatus, isEditableTransaction } from '../../domain/finance.ts';
import { parseBlocks, render } from '../../ui/template.ts';
import { renderDatePicker, mountDatePicker } from '../date-picker/date-picker.ts';
import { toIsoDay } from '../date-picker/calendar.ts';
import transactionFormHtml from './transaction-form.html?raw';
import type { Transaction } from '../../domain/types.ts';

const blocks = parseBlocks(transactionFormHtml);

const MAX_AMOUNT = 9999.99;

export type TransactionKind = 'earn' | 'spend';

/**
 * Einnahme oder Ausgabe für ein Kind erfassen.
 * @returns true, wenn erfasst wurde
 */
export async function openTransactionForm(childId: string, kind: TransactionKind): Promise<boolean> {
  const { settings, children } = getState();
  const currency = settings.currency ?? '€';
  const child = children.find(c => c.id === childId);
  if (!child) return false;

  const isSpend = kind === 'spend';
  const finance = getFinancialStatus(child);
  const readAmount = (root: ParentNode) => parseAmount(root.querySelector<HTMLInputElement>('#tx-amount')?.value).value;

  const modal = new Modal({
    title: t(`transaction.${kind}Title`),
    subtitle: t(`transaction.${kind}Subtitle`, { name: escapeHtml(child.name) }),
    icon: isSpend ? 'minus' : 'plus',
    tone: kind,
    help: kind,
    sheet: true,
    content: render(blocks.createForm, { currency, isSpend, kind, finance, balance: child.balance }),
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
      const desc = ctx.root.querySelector<HTMLInputElement>('#tx-desc')?.value?.trim() || '';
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

  const amountText = formatCurrency(modal.result as number, currency);
  Toast.success(t(isSpend ? 'transaction.spendSaved' : 'transaction.earnSaved', { amount: amountText }));
  return true;
}

/**
 * Manuell erfasste Einnahme/Ausgabe nachträglich korrigieren (dieselbe Buchung wird aktualisiert).
 * @returns true, wenn gespeichert wurde
 */
export async function openTransactionEditForm(childId: string, transactionId: string): Promise<boolean> {
  const { settings, children } = getState();
  const currency = settings.currency ?? '€';
  const child = children.find(c => c.id === childId);
  if (!child) return false;

  let transactions: Transaction[];
  try {
    transactions = await api.getTransactions(childId);
  } catch (e) {
    console.error(e);
    Toast.error(describeError(e, t('errors.loadFailed')));
    return false;
  }
  const tx = transactions.find(item => item.id === transactionId);
  if (!tx || !isEditableTransaction(tx)) return false;

  const today = toIsoDay(new Date());
  const linked = !!tx.groupId && transactions.some(other => other.id !== tx.id && other.groupId === tx.groupId);
  const isSpend = tx.amount < 0;
  const readAmount = (root: ParentNode) => parseAmount(root.querySelector<HTMLInputElement>('#tx-amount')?.value).value;

  const modal = new Modal({
    title: t('transaction.editTitle'),
    subtitle: t('transaction.editSubtitle', { name: escapeHtml(child.name) }),
    icon: 'edit',
    tone: isSpend ? 'spend' : 'earn',
    sheet: true,
    content: render(blocks.editForm, {
      currency, isSpend, linked, today, renderDatePicker,
      amount: Math.abs(tx.amount),
      description: tx.description ?? '',
      date: toIsoDay(new Date(tx.date)),
    }),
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
      const spend = ctx.root.querySelector<HTMLSelectElement>('#tx-kind')!.value === 'spend';
      const res = await api.updateTransaction(childId, tx.id, {
        amount: spend ? -amount : amount,
        description: ctx.root.querySelector<HTMLInputElement>('#tx-desc')?.value?.trim() || '',
        date: ctx.root.querySelector<HTMLButtonElement>('#tx-date')!.value,
      });
      Object.assign(child, res.child);
      return true;
    },
    errorMessage: (e) => describeError(e, t('transaction.updateFailed')),
  });

  // Das Modal-DOM existiert nach open() bereits – Datumsauswahl direkt einhängen
  const result = modal.open();
  const cleanupDate = mountDatePicker(document, 'tx-date');
  const choice = await result;
  cleanupDate();
  if (choice !== 'confirm') return false;

  Toast.success(t('transaction.updated'));
  return true;
}

/**
 * Klicks auf die Bearbeiten-Schaltflächen der Buchungsliste (delegiert) mit dem Bearbeitungsdialog verbinden.
 * @param root  Element, das die Buchungsliste enthält
 * @param onChanged  wird nach einer gespeicherten Änderung aufgerufen
 * @returns Funktion zum Entfernen des Listeners
 */
export function bindTransactionEditing(root: HTMLElement, childId: string, onChanged: () => Promise<void> | void): () => void {
  const handler = async (e: MouseEvent) => {
    const btn = (e.target as Element).closest<HTMLElement>('[data-action="edit-transaction"]');
    if (!btn || !root.contains(btn)) return;
    if (await openTransactionEditForm(childId, btn.dataset.transactionId!)) await onChanged();
  };
  root.addEventListener('click', handler);
  return () => root.removeEventListener('click', handler);
}