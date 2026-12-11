// stats.ts – Statistik-Grundlage: aggregiert Buchungen für Diagramme und Übersichten
//
// Alle Beträge werden intern in Cent summiert (keine Rundungsfehler bei vielen Buchungen)
// und erst bei der Ausgabe in Währungseinheiten umgerechnet.
// Ergebnisse werden je Buchungsliste (Array-Referenz) zwischengespeichert: Ein Wechsel des
// Zeitraums oder erneutes Abfragen derselben Liste rechnet nichts doppelt.
//
// Erweiterbarkeit (z. B. Premium): weitere Zeiträume in STATS_RANGES ergänzen und mit
// `premium: true` markieren – getAvailableRanges() blendet sie ohne Freischaltung aus.

import { isFinancingTransfer } from './finance.ts';
import type { Transaction } from './types.ts';

export type StatsBucket = 'week' | 'month';

export interface StatsRange {
  id: string;
  /** Länge des Zeitraums */
  months: number;
  /** Auflösung der Diagrammpunkte */
  bucket: StatsBucket;
  /** Anzahl der Kalenderwochen (aktuelle eingeschlossen) bei Wochenauflösung */
  weeks?: number;
  premium?: boolean;
}

/** Für die Statistik benötigte Felder einer Buchung */
export type StatsTransaction = Pick<Transaction, 'amount' | 'type' | 'date'>;

/** Summen eines Zeitraums in Währungseinheiten */
export interface PeriodTotals {
  income: number;
  expense: number;
  net: number;
  count: number;
  advances: number;
  fees: number;
  repayments: number;
}

export interface MonthGroup<T extends StatsTransaction = Transaction> extends PeriodTotals {
  key: string;
  date: Date;
  items: T[];
}

export interface ActivityPoint extends PeriodTotals {
  start: Date;
}

export interface ActivitySeries {
  range: StatsRange;
  points: ActivityPoint[];
  income: number;
  expense: number;
  count: number;
}

/** Zwischensummen in Cent */
interface PeriodCents {
  income: number;
  expense: number;
  count: number;
  advances: number;
  fees: number;
  repayments: number;
}

interface MonthCents extends PeriodCents {
  key: string;
}

interface StatsIndex {
  months: Map<string, MonthCents>;
  total: PeriodCents;
  oldest: Date | null;
}

export const STATS_RANGES: StatsRange[] = [
  { id: '1m', months: 1, bucket: 'week', weeks: 5 },
  { id: '3m', months: 3, bucket: 'month' },
  { id: '6m', months: 6, bucket: 'month' },
];

export const DEFAULT_RANGE_ID = '1m';

/** Zeiträume, die angeboten werden (Premium-Zeiträume nur mit Freischaltung). */
export function getAvailableRanges({ premium = false }: { premium?: boolean } = {}): StatsRange[] {
  return STATS_RANGES.filter(r => premium || !r.premium);
}

export function getRange(id: string | null | undefined): StatsRange {
  return STATS_RANGES.find(r => r.id === id) ?? STATS_RANGES.find(r => r.id === DEFAULT_RANGE_ID)!;
}

// ── Hilfsfunktionen ───────────────────────────────────────────────────────────

const toCents = (amount: unknown): number => Math.round(Number(amount) * 100) || 0;
const fromCents = (cents: number): number => cents / 100;

const monthKey = (d: Date): string => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

function startOfWeek(d: Date): Date {
  // Woche beginnt am Montag
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7));
}

function startOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

function addBucket(d: Date, bucket: StatsBucket): Date {
  return bucket === 'week'
    ? new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7)
    : new Date(d.getFullYear(), d.getMonth() + 1, 1);
}

const startOfBucket = (d: Date, bucket: StatsBucket): Date => (bucket === 'week' ? startOfWeek(d) : startOfMonth(d));

/** Kalenderwoche nach ISO 8601 (die Woche mit dem ersten Donnerstag des Jahres ist KW 1) */
export function isoWeek(d: Date): number {
  const thursday = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate() + 3 - ((d.getDay() + 6) % 7)));
  const firstOfYear = Date.UTC(thursday.getUTCFullYear(), 0, 1);
  return Math.floor((thursday.getTime() - firstOfYear) / 86_400_000 / 7) + 1;
}

function periodOut({ income, expense, count, advances = 0, fees = 0, repayments = 0 }: {
  income: number; expense: number; count: number; advances?: number; fees?: number; repayments?: number;
}): PeriodTotals {
  return {
    income: fromCents(income), expense: fromCents(expense), net: fromCents(income - expense), count,
    advances: fromCents(advances), fees: fromCents(fees), repayments: fromCents(repayments),
  };
}

const emptyPeriod = (): PeriodCents => ({ income: 0, expense: 0, count: 0, advances: 0, fees: 0, repayments: 0 });

function accumulate(period: PeriodCents, tx: StatsTransaction): void {
  const cents = toCents(tx.amount);
  period.count++;
  if (tx.type === 'advance') period.advances += cents;
  if (tx.type === 'debt_repayment') period.repayments -= cents;
  if (tx.type === 'loan_fee') period.fees -= cents;
  if (isFinancingTransfer(tx)) return;
  if (cents >= 0) period.income += cents; else period.expense -= cents;
}
// ── Cache ─────────────────────────────────────────────────────────────────────

const cache = new WeakMap<readonly StatsTransaction[], { index?: StatsIndex; series: Map<string, ActivitySeries> }>();

function entryFor(transactions: readonly StatsTransaction[]) {
  let entry = cache.get(transactions);
  if (!entry) cache.set(transactions, (entry = { series: new Map() }));
  return entry;
}

/**
 * Ein einziger Durchlauf über alle Buchungen: Summen je Monat, Gesamtsummen, älteste Buchung.
 * Einnahmen = positive Beträge, Ausgaben = negative Beträge (als positiver Wert).
 */
function buildIndex(transactions: readonly StatsTransaction[]): StatsIndex {
  const months = new Map<string, MonthCents>();
  const total = emptyPeriod();
  let oldest: Date | null = null;

  for (const tx of transactions) {
    const date = new Date(tx.date);
    if (Number.isNaN(date.getTime())) continue;
    const key = monthKey(date);
    let m = months.get(key);
    if (!m) months.set(key, (m = { key, ...emptyPeriod() }));
    for (const p of [m, total]) {
      accumulate(p, tx);
    }
    if (!oldest || date < oldest) oldest = date;
  }
  return { months, total, oldest };
}

function indexFor(transactions: readonly StatsTransaction[]): StatsIndex {
  const entry = entryFor(transactions);
  entry.index ??= buildIndex(transactions);
  return entry.index;
}

// ── Öffentliche Auswertungen ──────────────────────────────────────────────────

/** Summen über alle Buchungen seit Bestehen des Kontos. */
export function getTotals(transactions: readonly StatsTransaction[]): PeriodTotals & { since: Date | null } {
  const { total, oldest } = indexFor(transactions);
  return { ...periodOut(total), since: oldest };
}

/**
 * Buchungen nach Kalendermonat gruppieren – neueste Monate zuerst, inkl. Monatssummen.
 * Die Reihenfolge der Buchungen innerhalb eines Monats bleibt erhalten.
 */
export function groupByMonth<T extends StatsTransaction>(transactions: readonly T[]): MonthGroup<T>[] {
  const { months } = indexFor(transactions);
  const groups = new Map<string, MonthGroup<T>>();
  for (const tx of transactions) {
    const date = new Date(tx.date);
    if (Number.isNaN(date.getTime())) continue;
    const key = monthKey(date);
    let g = groups.get(key);
    if (!g) {
      g = { key, date: startOfMonth(date), ...periodOut(months.get(key)!), items: [] };
      groups.set(key, g);
    }
    g.items.push(tx);
  }
  return [...groups.values()].sort((a, b) => b.date.getTime() - a.date.getTime());
}

/**
 * Verlauf von Einnahmen und Ausgaben für einen Zeitraum (aggregiert je Woche bzw. Monat).
 * Der Zeitraum wird immer vollständig geliefert – Wochen bzw. Monate ohne Buchungen
 * erscheinen mit Nullwerten, damit die Achse stets den gewählten Zeitraum zeigt.
 */
export function getActivitySeries(transactions: readonly StatsTransaction[], rangeId: string, now: Date = new Date()): ActivitySeries {
  const range = getRange(rangeId);
  const entry = entryFor(transactions);
  // Tagesgenau zwischenspeichern, damit sich die Werte über Mitternacht korrekt verschieben
  const cacheKey = `${range.id}|${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
  const cached = entry.series.get(cacheKey);
  if (cached) return cached;

  const { months } = indexFor(transactions);
  const { bucket } = range;
  // Monate: aktueller plus (months − 1) Vormonate; Wochen: aktuelle plus (weeks − 1) Vorwochen
  const currentWeek = startOfWeek(now);
  const rangeStart = bucket === 'month'
    ? new Date(now.getFullYear(), now.getMonth() - range.months + 1, 1)
    : new Date(currentWeek.getFullYear(), currentWeek.getMonth(), currentWeek.getDate() - 7 * ((range.weeks ?? 5) - 1));
  const end = addBucket(startOfBucket(now, bucket), bucket);

  // Erst Cent-Summen, am Ende per periodOut() in Währungseinheiten umgerechnet
  const points: (PeriodCents & { start: Date })[] = [];
  for (let d = rangeStart; d < end; d = addBucket(d, bucket)) {
    points.push({ start: d, ...emptyPeriod() });
  }

  if (bucket === 'month') {
    // Monatswerte direkt aus dem Index – unabhängig von der Anzahl der Buchungen
    for (const p of points) {
      const m = months.get(monthKey(p.start));
      if (m) Object.assign(p, m, { start: p.start });
    }
  } else if (points.length) {
    const from = points[0].start;
    const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
    for (const tx of transactions) {
      const date = new Date(tx.date);
      if (!(date >= from) || date >= end) continue;
      // Sommer-/Winterzeit verschiebt um max. eine Stunde – Index per Rundung stabil
      const i = Math.floor((startOfWeek(date).getTime() - from.getTime() + WEEK_MS / 2) / WEEK_MS);
      const p = points[i];
      if (!p) continue;
      accumulate(p, tx);
    }
  }

  let income = 0, expense = 0, count = 0;
  for (const p of points) {
    income += p.income; expense += p.expense; count += p.count;
    Object.assign(p, periodOut(p));
  }

  const result: ActivitySeries = {
    range,
    points: points as ActivityPoint[],
    income: fromCents(income),
    expense: fromCents(expense),
    count,
  };
  entry.series.set(cacheKey, result);
  return result;
}
