// components/chart/chart.ts – Schlichtes, abhängigkeitsfreies Diagramm (SVG) für Verläufe
//
// Aufbau: Achsen, Hilfslinien, Legende und die Screenreader-Datentabelle sind für alle
// Diagrammtypen gleich. Nur die Zeichenfläche (Plot) stammt vom jeweiligen Renderer.
// Ein neuer Typ (z. B. 'bar') = eine Funktion in PLOT_RENDERERS; keine weitere Änderung nötig.
import './chart.css';
import { parseBlocks, render } from '../../ui/template.ts';
import chartHtml from './chart.html?raw';

const blocks = parseBlocks(chartHtml);

export interface ChartSeries {
  id: string;
  label: string;
  /** Farbe aus der Palette (Grün / Rot / Akzentfarbe) */
  tone: 'pos' | 'neg' | 'accent';
  values: number[];
}

export interface PlotContext {
  series: ChartSeries[];
  /** Anzahl der Punkte je Reihe */
  count: number;
  /** Position in % (0–100) von links */
  x: (i: number) => number;
  /** Position in % (0–100) von oben */
  y: (v: number) => number;
}

/**
 * svg: Inhalt der Zeichenfläche (viewBox 0–100); overlay: optionales HTML darüber
 */
const PLOT_RENDERERS: Record<string, (ctx: PlotContext) => { svg: string; overlay?: string }> = {
  line: (ctx) => ({ svg: renderLinePlot(ctx), overlay: renderLineDots(ctx) }),
};

export const CHART_TYPES = Object.freeze(Object.keys(PLOT_RENDERERS));

const MAX_X_LABELS = 6;

export interface ChartOptions {
  /** siehe CHART_TYPES (Standard: 'line') */
  type?: string;
  /** Beschreibung des Diagramms (Screenreader) */
  label: string;
  /** Kurzbeschriftung je Punkt (x-Achse) */
  labels: string[];
  /** ausführliche Beschriftung je Punkt (Datentabelle) */
  longLabels?: string[];
  /** Spaltenkopf der Datentabelle */
  periodLabel: string;
  series: ChartSeries[];
  formatValue: (v: number) => string;
}

/**
 * @returns HTML
 */
export function renderChart({ type = 'line', label, labels, longLabels = labels, periodLabel, series, formatValue }: ChartOptions): string {
  const renderPlot = PLOT_RENDERERS[type];
  if (!renderPlot) throw new Error(`Unbekannter Diagrammtyp: ${type}`);

  const count = labels.length;
  const max = niceMax(Math.max(0, ...series.flatMap(s => s.values)));
  const ctx: PlotContext = {
    series,
    count,
    x: (i) => (count <= 1 ? 50 : (i / (count - 1)) * 100),
    y: (v) => 100 - (Math.max(0, v) / max) * 100,
  };
  const plot = renderPlot(ctx);

  return render(blocks.chart, {
    type,
    label,
    yMax: formatValue(max),
    yHalf: formatValue(max / 2),
    plotSvg: plot.svg,
    plotOverlay: plot.overlay ?? '',
    xLabels: renderXLabels(labels, ctx.x),
    legend: render(blocks.legend, { series }),
    dataTable: render(blocks.dataTable, { label, periodLabel, longLabels, series, formatValue }),
  });
}

// ── Plot-Renderer ─────────────────────────────────────────────────────────────

function renderLinePlot({ series, x, y }: PlotContext): string {
  const lines = series.map(s => ({
    tone: s.tone,
    points: s.values.map((v, i) => `${round(x(i))},${round(y(v))}`).join(' '),
  }));
  return render(blocks.linePlot, { lines });
}

// Punkte als HTML, damit sie trotz verzerrter SVG-Fläche rund bleiben
function renderLineDots({ series, x, y }: PlotContext): string {
  const dots = series.flatMap(s => s.values.map((v, i) => ({ tone: s.tone, left: round(x(i)), top: round(y(v)) })));
  return render(blocks.lineDots, { dots });
}

// ── Gemeinsame Bausteine ──────────────────────────────────────────────────────

function renderXLabels(labels: string[], x: (i: number) => number): string {
  const step = Math.ceil(labels.length / MAX_X_LABELS);
  const last = labels.length - 1;
  const visible = labels.flatMap((text, i) => {
    // Den letzten (aktuellen) Punkt immer beschriften; Nachbarn ggf. auslassen, damit nichts überlappt
    const show = i === last || (i % step === 0 && last - i >= step);
    if (!show) return [];
    const align = labels.length > 1 && i === 0 ? ' chart__x-label--start' : i === last && labels.length > 1 ? ' chart__x-label--end' : '';
    return [{ text, align, left: round(x(i)) }];
  });
  return render(blocks.xLabels, { labels: visible });
}

/** Runde Obergrenze für die y-Achse (1, 2, 2,5, 5 × 10ⁿ), damit Hilfslinien glatte Werte zeigen. */
function niceMax(value: number): number {
  if (value <= 0) return 1;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  // Bei 10 × magnitude ist die Bedingung immer erfüllt
  const step = [1, 2, 2.5, 5, 10].find(f => f * magnitude >= value)!;
  return step * magnitude;
}

const round = (n: number): number => Math.round(n * 100) / 100;
