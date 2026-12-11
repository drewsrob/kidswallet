// components/chart/chart.ts – Schlichtes, abhängigkeitsfreies Diagramm (SVG) für Verläufe
//
// Aufbau: Achsen, Hilfslinien, Legende und die Screenreader-Datentabelle sind für alle
// Diagrammtypen gleich. Nur die Zeichenfläche (Plot) stammt vom jeweiligen Renderer.
// Ein neuer Typ = ein Eintrag in PLOT_RENDERERS; keine weitere Änderung nötig.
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
 * layout: 'points' = Werte liegen auf den Rändern (Linie), 'bands' = jeder Wert hat eine eigene Spalte (Balken)
 * render: svg = Inhalt der Zeichenfläche (viewBox 0–100); overlay = optionales HTML darüber
 */
interface PlotRenderer {
  layout: 'points' | 'bands';
  render: (ctx: PlotContext, opts: ChartOptions) => { svg?: string; overlay?: string };
}

const PLOT_RENDERERS: Record<string, PlotRenderer> = {
  line: { layout: 'points', render: (ctx) => ({ svg: renderLinePlot(ctx), overlay: renderLineDots(ctx) }) },
  bar: { layout: 'bands', render: (ctx, opts) => ({ overlay: renderBarPlot(ctx, opts) }) },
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
  /**
   * Fertiges HTML je Punkt. Ist es gesetzt, lassen sich die Spalten des Balkendiagramms
   * antippen und zeigen die Details unter dem Diagramm (siehe bindChart).
   */
  details?: string[];
  /** zunächst ausgewählter Punkt (Standard: letzter) */
  selected?: number;
}

/**
 * @returns HTML
 */
export function renderChart(opts: ChartOptions): string {
  const { type = 'line', label, labels, longLabels = labels, periodLabel, series, formatValue, details } = opts;
  const renderer = PLOT_RENDERERS[type];
  if (!renderer) throw new Error(`Unbekannter Diagrammtyp: ${type}`);

  const count = labels.length;
  const max = niceMax(Math.max(0, ...series.flatMap(s => s.values)));
  const ctx: PlotContext = {
    series,
    count,
    x: renderer.layout === 'bands'
      ? (i) => ((i + 0.5) / Math.max(count, 1)) * 100
      : (i) => (count <= 1 ? 50 : (i / (count - 1)) * 100),
    y: (v) => 100 - (Math.max(0, v) / max) * 100,
  };
  const interactive = type === 'bar' && !!details?.length;
  const selected = clampIndex(opts.selected ?? count - 1, count);
  const plot = renderer.render(ctx, { ...opts, selected });

  return render(blocks.chart, {
    type,
    label,
    yMax: formatValue(max),
    yHalf: formatValue(max / 2),
    plotSvg: plot.svg ?? '',
    plotOverlay: plot.overlay ?? '',
    xLabels: renderer.layout === 'bands' ? renderBandLabels(labels) : renderXLabels(labels, ctx.x),
    legend: render(blocks.legend, { series }),
    details: interactive ? render(blocks.details, { details, selected }) : '',
    dataTable: render(blocks.dataTable, { label, periodLabel, longLabels, series, formatValue }),
  });
}

/**
 * Antippbare Spalten (Balkendiagramm mit `details`) bedienbar machen.
 * Per Event-Delegation am Container – funktioniert auch, wenn das Diagramm darin neu gerendert wird.
 * @returns Funktion zum Abmelden der Listener
 */
export function bindChart(container: HTMLElement): () => void {
  const select = (band: HTMLElement, focus = false) => {
    const chart = band.closest<HTMLElement>('.chart');
    if (!chart) return;
    const index = band.dataset.chartIndex!;
    for (const b of chart.querySelectorAll<HTMLElement>('[data-chart-index]')) {
      const active = b === band;
      b.setAttribute('aria-pressed', String(active));
      b.tabIndex = active ? 0 : -1;
    }
    const tpl = chart.querySelector<HTMLTemplateElement>(`template[data-chart-detail="${index}"]`);
    const target = chart.querySelector<HTMLElement>('.chart__details-content');
    if (tpl && target) target.replaceChildren(tpl.content.cloneNode(true));
    if (focus) band.focus();
  };

  const onClick = (e: Event) => {
    const band = (e.target as Element).closest<HTMLElement>('[data-chart-index]');
    if (band && container.contains(band)) select(band);
  };

  // Pfeiltasten wechseln zwischen den Spalten (nur die gewählte Spalte ist per Tab erreichbar)
  const onKeydown = (e: KeyboardEvent) => {
    const band = (e.target as Element).closest<HTMLElement>('[data-chart-index]');
    if (!band || !container.contains(band)) return;
    const bands = [...band.parentElement!.querySelectorAll<HTMLElement>('[data-chart-index]')];
    const i = bands.indexOf(band);
    const next = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: bands.length - 1 }[e.key];
    if (next === undefined || !bands[next]) return;
    e.preventDefault();
    select(bands[next], true);
  };

  container.addEventListener('click', onClick);
  container.addEventListener('keydown', onKeydown);
  return () => {
    container.removeEventListener('click', onClick);
    container.removeEventListener('keydown', onKeydown);
  };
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

// Balken als HTML: je Punkt eine Spalte mit nebeneinanderstehenden Balken aller Reihen
function renderBarPlot({ series, count, y }: PlotContext, { labels, longLabels = labels, formatValue, details, selected }: ChartOptions): string {
  const interactive = !!details?.length;
  const bands = Array.from({ length: count }, (_, i) => ({
    index: i,
    active: i === selected,
    ariaLabel: `${longLabels[i]}: ${series.map(s => `${s.label} ${formatValue(s.values[i])}`).join(', ')}`,
    bars: series.map(s => ({ tone: s.tone, height: round(100 - y(s.values[i])), visible: s.values[i] > 0 })),
  }));
  return render(blocks.barPlot, { bands, interactive });
}

const clampIndex = (i: number, count: number): number => Math.min(Math.max(0, i), Math.max(0, count - 1));

// ── Gemeinsame Bausteine ──────────────────────────────────────────────────────

// Beschriftung je Spalte; bei vielen Spalten nur jede n-te (darf dann über die Nachbarspalten reichen)
function renderBandLabels(labels: string[]): string {
  const step = Math.ceil(labels.length / MAX_X_LABELS);
  const last = labels.length - 1;
  const cells = labels.flatMap((text, i) => {
    // Den letzten (aktuellen) Zeitraum immer beschriften; Nachbarn ggf. auslassen
    const show = i === last || (i % step === 0 && last - i >= step);
    return show ? [{ text, column: i + 1, span: step }] : [];
  });
  return render(blocks.bandLabels, { cells, count: labels.length });
}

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
