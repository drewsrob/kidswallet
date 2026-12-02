// components/transaction-list/transaction-list.ts – Wiederverwendbare Buchungsliste (Dashboard & Alle Buchungen)
import './transaction-list.css';
import { formatCurrency, formatRelativeDate, getDayNames } from '../../ui/utils.ts';
import { parseBlocks, render } from '../../ui/template.ts';
import { t, getLocale } from '../../core/i18n.ts';
import { toCents, isEditableTransaction } from '../../domain/finance.ts';
import html from './transaction-list.html?raw';
import type { AllowanceSchedule, IsoDateTime, Obligation, Transaction } from '../../domain/types.ts';

const blocks = parseBlocks(html);

interface KindStyle {
  icon: string;
  tone: 'pos' | 'neg' | 'accent';
}

// tone: pos = Statusfarbe Grün, neg = Statusfarbe Rot, accent = Akzentfarbe des Kindes
// Beschriftungen: transaction.kinds.<kind>.label / .generic
const KINDS = {
  earn:      { icon: 'plus-circle',  tone: 'pos' },
  spend:     { icon: 'minus-circle', tone: 'neg' },
  allowance: { icon: 'coin',         tone: 'accent' },
  initial:   { icon: 'gift',         tone: 'accent' },
  goal:      { icon: 'target',       tone: 'accent' },
  correction:{ icon: 'edit',         tone: 'accent' },
  advance:   { icon: 'coin',         tone: 'accent' },
  loan_fee:  { icon: 'minus-circle', tone: 'neg' },
  debt_repayment: { icon: 'exchange', tone: 'accent' },
  obligation_repayment: { icon: 'exchange', tone: 'accent' },
  obligation_completed: { icon: 'check-circle', tone: 'pos' },
} satisfies Record<string, KindStyle>;

type KindKey = keyof typeof KINDS;

// Abschluss einer Verpflichtung: reiner Verlaufseintrag (aus completedAt abgeleitet), keine Geldbewegung
const MILESTONE_TYPE = 'obligation_completed';

/** Verlaufseintrag für eine abgeschlossene Verpflichtung (keine Buchung) */
export interface ObligationMilestone extends Partial<Omit<Transaction, 'id' | 'type' | 'amount' | 'date'>> {
  id: string;
  type: typeof MILESTONE_TYPE;
  amount: number;
  date: IsoDateTime;
  obligationTitle: string;
  originalAmount: number;
}

/** Eintrag der Buchungsliste: echte Buchung oder Verlaufseintrag */
export type TransactionListEntry = Transaction | ObligationMilestone;

/**
 * Abgeschlossene Verpflichtungen als Verlaufseinträge in eine nach Datum absteigend sortierte
 * Buchungsliste einfügen – jeweils direkt über der Tilgung, mit der sie abgeschlossen wurden.
 */
export function withObligationMilestones(transactions: TransactionListEntry[], obligations: Obligation[]): TransactionListEntry[] {
  const completed = obligations.filter(o => o.completedAt);
  if (completed.length === 0) return transactions;
  const result: TransactionListEntry[] = [...transactions];
  for (const o of completed) {
    const milestone: ObligationMilestone = {
      id: `${MILESTONE_TYPE}-${o.id}`, type: MILESTONE_TYPE, amount: 0, date: o.completedAt!,
      obligationTitle: o.title, originalAmount: o.originalAmount,
    };
    let index = result.findIndex(tx => tx.type === 'obligation_repayment' && tx.obligationId === o.id && !(tx.obligationAfter! > 0));
    if (index < 0) index = result.findIndex(tx => new Date(tx.date) <= new Date(o.completedAt!));
    result.splice(index < 0 ? result.length : index, 0, milestone);
  }
  return result;
}

// Ältere Datenstände enthalten deutsche Standardtexte; sie werden wie leere Beschreibungen behandelt.
// 'grundbetrag': frühere Bezeichnung des Startguthabens
const GENERIC_DESCRIPTIONS = new Set(['', 'einnahme', 'ausgabe', 'grundbetrag', 'startguthaben', 'manuelle buchung', 'manuelle einnahme', 'manuelle ausgabe', 'taschengeld']);
const LEGACY_WEEKDAYS = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const LEGACY_ALLOWANCE = /^Taschengeld \((?:(So|Mo|Di|Mi|Do|Fr|Sa)|(\d{1,2})\. des Monats)\)$/;
const LEGACY_PURCHASE = /^Gekauft: (.+)$/;

function kindOf(tx: TransactionListEntry): KindKey {
  // Als string prüfen: 'correction' stammt aus älteren Datenständen und fehlt in TransactionType
  switch (tx.type as string) {
    case 'advance':
    case 'loan_fee':
    case 'debt_repayment':
    case 'obligation_repayment':
    case MILESTONE_TYPE: return tx.type as KindKey;
    case 'allowance':       return 'allowance';
    case 'initial':         return 'initial';
    case 'goal_purchase':
    case 'goal_allocation': return 'goal';
    case 'correction':      return 'correction';
    default:                return tx.amount < 0 ? 'spend' : 'earn';
  }
}

/** Zahltag einer Taschengeld-Buchung (neu: tx.schedule, alt: aus deutschem Text gelesen) */
function allowanceSchedule(tx: TransactionListEntry, desc: string): AllowanceSchedule | null {
  if (tx.schedule) return tx.schedule;
  const m = LEGACY_ALLOWANCE.exec(desc);
  if (!m) return null;
  return m[1] ? { frequency: 'weekly', dayOfWeek: LEGACY_WEEKDAYS.indexOf(m[1]) } : { frequency: 'monthly', dayOfMonth: Number(m[2]) };
}

function titleOf(tx: TransactionListEntry, kindKey: KindKey, desc: string): string {
  // Tilgungen bleiben im Journal knapp; der Name der Verpflichtung steht in den aufklappbaren Details
  if (kindKey === 'obligation_repayment') return t('obligations.bookingLabel');
  if (kindKey === MILESTONE_TYPE) return tx.obligationTitle || t('obligations.bookingLabel');
  if (['advance', 'loan_fee', 'debt_repayment'].includes(kindKey)) {
    return t(tx.migration ? 'finance.legacyAdvance' : `finance.types.${kindKey}`);
  }
  const generic = t(`transaction.kinds.${kindKey}.generic`);
  if (kindKey === 'allowance') {
    const s = allowanceSchedule(tx, desc);
    if (s?.frequency === 'weekly') return t('transaction.allowanceWeekly', { day: getDayNames('short')[s.dayOfWeek!] });
    if (s?.frequency === 'monthly') return t('transaction.allowanceMonthly', { day: s.dayOfMonth });
  }
  if (tx.type === 'goal_purchase' && desc) {
    return t('transaction.goalPurchase', { name: LEGACY_PURCHASE.exec(desc)?.[1] ?? desc });
  }
  return GENERIC_DESCRIPTIONS.has(desc.toLowerCase()) ? generic : desc;
}

function detailOf(tx: TransactionListEntry, kindKey: KindKey, financial: boolean, currency: string): string {
  if (kindKey === MILESTONE_TYPE) {
    return t('obligations.replacedAmount', { amount: formatCurrency((tx as ObligationMilestone).originalAmount, currency) });
  }
  if (financial && tx.debtAfter) {
    return t('finance.debtAfter', {
      amount: formatCurrency((toCents(tx.debtAfter.principal) + toCents(tx.debtAfter.fees)) / 100, currency),
    });
  }
  return tx.type === 'goal_purchase' && tx.plannedAmount
    ? t('goal.plannedPriceDetail', { amount: formatCurrency(tx.plannedAmount, currency) }) : '';
}

export interface TransactionDetailRow {
  label: string;
  value: string;
}

/** Aufklappbare Details einer Verpflichtungstilgung (Stand direkt nach dieser Tilgung). */
function obligationDetails(tx: TransactionListEntry, obligation: Obligation | undefined, currency: string): TransactionDetailRow[] {
  const rows = [
    { label: t('obligations.titleLabel'), value: tx.obligationTitle || obligation?.title },
    obligation && { label: t('obligations.detailOriginal'), value: formatCurrency(obligation.originalAmount, currency) },
    Number.isFinite(tx.obligationAfter) && { label: t('obligations.detailOpen'), value: formatCurrency(tx.obligationAfter!, currency) },
    obligation && { label: t('obligations.detailCreated'), value: new Intl.DateTimeFormat(getLocale()).format(new Date(obligation.createdAt)) },
  ];
  return rows.filter((r): r is TransactionDetailRow => !!(r && r.value));
}

/** Buchung in eine Anzeige-Struktur übersetzen (Typ, Titel, Vorzeichen, Datum). */
export function describeTransaction(tx: TransactionListEntry, currency: string, obligationsById: Map<string, Obligation> = new Map()) {
  const kindKey = kindOf(tx);
  const desc = String(tx.description ?? '').trim();
  const title = titleOf(tx, kindKey, desc);
  const financial = ['advance', 'loan_fee', 'debt_repayment'].includes(kindKey);
  const label = kindKey === 'obligation_repayment' ? t('obligations.bookingLabel')
    : kindKey === MILESTONE_TYPE ? t('obligations.completedBooking')
    : t(financial ? `finance.types.${kindKey}` : `transaction.kinds.${kindKey}.label`);
  // Typ nur zusätzlich anzeigen, wenn er nicht schon im Titel steht
  const showLabel = !title.toLowerCase().includes(label.toLowerCase());
  const negative = tx.amount < 0;

  return {
    ...KINDS[kindKey],
    label,
    title,
    showLabel,
    milestone: kindKey === MILESTONE_TYPE,
    date: tx.date,
    dateLabel: formatRelativeDate(tx.date),
    amountClass: negative ? 'amount-negative' : 'amount-positive',
    amountText: kindKey === MILESTONE_TYPE ? ''
      : `${negative ? '\u2212' : '+'}${formatCurrency(Math.abs(tx.amount), currency)}`,
    detail: detailOf(tx, kindKey, financial, currency),
    details: kindKey === 'obligation_repayment' ? obligationDetails(tx, obligationsById.get(tx.obligationId!), currency) : [],
    groupId: tx.groupId ?? '',
    transactionId: tx.id,
    editLabel: isEditableTransaction(tx as Transaction) ? t('transaction.editAction', { title }) : '',
  };
}

export type TransactionView = ReturnType<typeof describeTransaction>;

export interface TransactionListOptions {
  /** 'rows': Listenzeilen für die Einbettung in eine Card */
  variant?: 'cards' | 'rows';
  /** Verpflichtungen des Kindes für die Details von Tilgungen */
  obligations?: Obligation[];
}

export function renderTransactionList(
  transactions: TransactionListEntry[],
  currency: string,
  label: string = t('transaction.listLabel'),
  { variant = 'cards', obligations = [] }: TransactionListOptions = {},
): string {
  const obligationsById = new Map(obligations.map(o => [o.id, o]));
  const items = transactions.map(tx => describeTransaction(tx, currency, obligationsById));
  const className = variant === 'rows' ? 'transactions-list transactions-list--rows' : 'transactions-list';
  return render(blocks.transactionList, { items, label, className });
}