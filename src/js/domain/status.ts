// status.ts – Berechnung von Statusinformationen (nächste Auszahlung, Ziel-Status, Dashboard-Hinweise)
import { calcPercent, formatCurrency } from '../ui/utils.ts';
import { t, getLocale } from '../core/i18n.ts';
import type { Allowance, Goal } from './types.ts';

/** Für die Auszahlungsberechnung benötigte Felder einer Taschengeld-Regel */
export type PayoutAllowance = Pick<Allowance, 'isActive' | 'lastExecuted' | 'activeSince' | 'frequency' | 'dayOfWeek' | 'dayOfMonth'>;

export interface NextPayout {
  date: Date;
  inDays: number;
  dateLabel: string;
  relLabel: string;
  text: string;
}

export interface GoalStatus {
  state: 'reached' | 'almost' | 'progress';
  pct: number;
  rest: number;
  text: string;
}

export type StatusTone = 'success' | 'info' | 'attention';

/** Hinweis für Dashboard bzw. Statusliste */
export interface DashboardStatus {
  tone: StatusTone;
  icon: string;
  text: string;
  href?: string;
}

// Ab diesem Fortschritt (in %) gilt ein Ziel als „fast erreicht“
export const GOAL_ALMOST_THRESHOLD = 80;

const DAY_MS = 24 * 60 * 60 * 1000;

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function localDateStr(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function daysBetween(from: Date, to: Date): number {
  return Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / DAY_MS);
}

function isDueOn(allowance: PayoutAllowance, d: Date): boolean {
  return allowance.frequency === 'weekly'
    ? allowance.dayOfWeek === d.getDay()
    : allowance.dayOfMonth === d.getDate();
}

/**
 * Nächster Auszahlungstag einer aktiven Regel (heute zählt, solange heute noch nicht ausgezahlt wurde).
 */
export function getNextPayoutDate(allowance: PayoutAllowance | null | undefined, now: Date = new Date()): Date | null {
  if (!allowance?.isActive) return null;
  const today = startOfDay(now);
  const todayStr = localDateStr(today);
  let d = allowance.lastExecuted && allowance.lastExecuted.slice(0, 10) >= todayStr
    ? new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1)
    : today;
  if (allowance.activeSince && allowance.activeSince > localDateStr(d)) {
    const [y, m, day] = allowance.activeSince.split('-').map(Number);
    d = new Date(y, m - 1, day);
  }
  // Monatliche Regeln am 29.–31. greifen nicht in jedem Monat – daher großzügig suchen
  for (let i = 0; i < 400; i++, d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
    if (isDueOn(allowance, d)) return d;
  }
  return null;
}

/** Früheste nächste Auszahlung über alle aktiven Regeln. */
export function getNextPayout(allowances: PayoutAllowance[], now: Date = new Date()): NextPayout | null {
  const dates = allowances.map(a => getNextPayoutDate(a, now)).filter((d): d is Date => Boolean(d));
  if (!dates.length) return null;
  const date = dates.reduce((min, d) => (d < min ? d : min));
  const inDays = daysBetween(now, date);
  const dateLabel = new Intl.DateTimeFormat(getLocale(), { weekday: 'long', day: '2-digit', month: '2-digit' }).format(date);
  const relLabel = inDays === 0 ? t('format.relToday')
    : inDays === 1 ? t('format.relTomorrow')
      : t('format.relInDays', { count: inDays });
  return { date, inDays, dateLabel, relLabel, text: t('allowance.nextPayout', { date: dateLabel, relative: relLabel }) };
}

/**
 * Status eines Sparziels relativ zum Guthaben.
 */
export function getGoalStatus(goal: Pick<Goal, 'targetAmount'>, balance: number, currency: string = '€'): GoalStatus {
  const pct = Math.min(99, calcPercent(Math.min(balance, goal.targetAmount), goal.targetAmount));
  const rest = Math.max(0, +(goal.targetAmount - balance).toFixed(2));
  if (rest <= 0) return { state: 'reached', pct: 100, rest: 0, text: t('goal.reached') };
  const restLabel = formatCurrency(rest, currency);
  if (pct >= GOAL_ALMOST_THRESHOLD) return { state: 'almost', pct, rest, text: t('goal.almost', { rest: restLabel }) };
  return { state: 'progress', pct, rest, text: t('goal.remaining', { rest: restLabel }) };
}

export interface ChildCardGoal {
  count: number;
  countText: string;
  goal: Pick<Goal, 'name' | 'targetAmount'>;
  status: GoalStatus;
  progressText: string;
  summary: string;
}

/**
 * Sparziel-Zusammenfassung für die Kinderkarte: Anzahl aktiver Ziele plus das wichtigste Ziel
 * (kleinster Zielbetrag = am nächsten am Ziel).
 */
export function getChildCardGoal(
  goals: Pick<Goal, 'name' | 'targetAmount'>[] | undefined,
  balance: number,
  currency: string = '€',
): ChildCardGoal | null {
  const active = (goals ?? []).filter(g => g.targetAmount > 0);
  if (!active.length) return null;
  const goal = active.reduce((min, g) => (g.targetAmount < min.targetAmount ? g : min));
  const status = getGoalStatus(goal, balance, currency);
  const countText = t('goal.activeCount', { count: active.length });
  const progressText = status.state === 'reached' ? t('goal.reached') : t('format.percent', { value: status.pct });
  const summary = t('goal.cardSummary', { countText, name: goal.name, progress: progressText });
  return { count: active.length, countText, goal, status, progressText, summary };
}

/**
 * Wichtigste Hinweise für das Dashboard eines Kindes (nach Priorität, begrenzt).
 */
export function getDashboardStatuses({ childId, allowances, goals, balance, now = new Date(), limit = 2 }: {
  childId: string;
  allowances: PayoutAllowance[];
  goals: Pick<Goal, 'purchasedAt' | 'targetAmount' | 'name' | 'createdAt'>[];
  balance: number;
  now?: Date;
  limit?: number;
}): DashboardStatus[] {
  const statuses: DashboardStatus[] = [];
  const todayStr = localDateStr(now);

  const reached = goals.filter(g => !g.purchasedAt && balance >= g.targetAmount);
  if (reached.length) {
    statuses.push({
      tone: 'success',
      icon: 'trophy',
      text: reached.length === 1
        ? t('goal.reachedNamed', { name: reached[0].name })
        : t('goal.reachedCount', { count: reached.length }),
      href: `#/wallet/${childId}/goals`,
    });
  }

  const active = allowances.filter(a => a.isActive);
  if (active.some(a => a.lastExecuted === todayStr)) {
    statuses.push({ tone: 'success', icon: 'gift', text: t('allowance.payoutPaidToday') });
  } else {
    const next = getNextPayout(active, now);
    if (next?.inDays === 0) statuses.push({ tone: 'info', icon: 'gift', text: t('allowance.payoutToday') });
    if (next?.inDays === 1) statuses.push({ tone: 'info', icon: 'gift', text: t('allowance.payoutTomorrow') });
  }

  if (goals.length === 1 && goals[0].createdAt
      && localDateStr(new Date(goals[0].createdAt)) === todayStr) {
    statuses.push({ tone: 'info', icon: 'target',     text: t('goal.firstCreated') });
  }

  if (allowances.length === 0) {
        statuses.push({ tone: 'attention', icon: 'clock', text: t('allowance.noRule') });
  } else if (active.length === 0) {
        statuses.push({ tone: 'attention', icon: 'clock', text: t('allowance.pausedShort') });
  }

  return statuses.slice(0, limit);
}
