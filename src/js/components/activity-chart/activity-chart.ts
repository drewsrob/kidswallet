// components/activity-chart/activity-chart.ts – Aktivitäts-Verlauf (Einnahmen / Ausgaben) für das Kinder-Dashboard
import './activity-chart.css';
import { formatCurrency } from '../../ui/utils.ts';
import { parseBlocks, render } from '../../ui/template.ts';
import { t, getLocale } from '../../core/i18n.ts';
import { getActivitySeries, getAvailableRanges, isoWeek } from '../../domain/stats.ts';
import type { ActivityPoint, StatsTransaction } from '../../domain/stats.ts';
import { renderChart } from '../chart/chart.ts';
import { renderSegmentedControl } from '../segmented-control/segmented-control.ts';
import activityChartHtml from './activity-chart.html?raw';

export { bindChart as bindActivityChart } from '../chart/chart.ts';

const blocks = parseBlocks(activityChartHtml);

/** Zeitraumfilter [1M] [3M] [6M] für den Card-Header */
export function renderActivityRangeControl(selected: string, { premium = false }: { premium?: boolean } = {}): string {
  return renderSegmentedControl({
    id: 'activity-range',
    label: t('dashboard.activityRangeLabel'),
    selected,
    options: getAvailableRanges({ premium }).map(r => ({
      value: r.id,
      label: t(`dashboard.ranges.${r.id}.short`),
      ariaLabel: t(`dashboard.ranges.${r.id}.long`),
    })),
  });
}

/** Letzter Tag der Woche, die am `start` (Montag) beginnt */
const weekEnd = (start: Date): Date => new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6);

/**
 * Balkendiagramm über den vollständigen Zeitraum – auch Wochen/Monate ohne Buchungen erscheinen (mit 0).
 * Die Balken lassen sich antippen (bindActivityChart) und zeigen dann die Summen des Zeitraums.
 * @param opts  type: Diagrammtyp (vorbereitet für weitere Ansichten)
 */
export function renderActivityChart(
  transactions: readonly StatsTransaction[],
  rangeId: string,
  currency: string,
  { type = 'bar' }: { type?: string } = {},
): string {
  const data = getActivitySeries(transactions, rangeId);

  const locale = getLocale();
  const weekly = data.range.bucket === 'week';
  const axis = new Intl.DateTimeFormat(locale, { month: 'short' });
  const long = new Intl.DateTimeFormat(locale, weekly ? { day: 'numeric', month: 'short' } : { month: 'long', year: 'numeric' });
  const last = data.points.length - 1;

  const periodLabel = (p: ActivityPoint): string => (weekly
    ? t('dashboard.chartWeek', { week: isoWeek(p.start), range: long.formatRange(p.start, weekEnd(p.start)) })
    : long.format(p.start));
  const longLabels = data.points.map(periodLabel);

  const details = data.points.map((p, i) => {
    const notes = [p.count > 0 ? t('dashboard.chartTransactions', { count: p.count }) : t('dashboard.chartNoTransactions')];
    if (p.advances) notes.push(t('dashboard.chartAdvances', { amount: formatCurrency(p.advances, currency) }));
    if (p.repayments) notes.push(t('dashboard.chartRepayments', { amount: formatCurrency(p.repayments, currency) }));
    return render(blocks.detail, { title: longLabels[i], count: p.count, totals: p, notes, currency });
  });

  // Vorauswahl: der jüngste Zeitraum mit Buchungen
  const lastActive = data.points.findLastIndex(p => p.count > 0);

  return renderChart({
    type,
    label: t('dashboard.chartLabel', { range: t(`dashboard.ranges.${data.range.id}.long`) }),
    periodLabel: t('dashboard.chartPeriod'),
    // Achse: kurze Kalenderwoche – der genaue Datumsbereich steht in den Details (Antippen)
    labels: data.points.map(p => (weekly ? t('dashboard.chartWeekShort', { week: isoWeek(p.start) }) : axis.format(p.start))),
    longLabels,
    series: [
      { id: 'income', label: t('dashboard.statIncome'), tone: 'pos', values: data.points.map(p => p.income) },
      { id: 'expense', label: t('dashboard.statExpense'), tone: 'neg', values: data.points.map(p => p.expense) },
    ],
    formatValue: (v) => formatCurrency(v, currency),
    details,
    selected: lastActive >= 0 ? lastActive : last,
  });
}
