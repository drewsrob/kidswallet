// brand.ts – Markenidentität: Farben und Wallet-Symbol als einzige Quelle für
// App-Icon, PWA-Icons, Favicon, Splash-Screen, Android-Launcher und Widgets.
// Wird im Browser und von scripts/generate-icons.js (Node) verwendet – daher ohne DOM-Abhängigkeiten.

export const BRAND_NAME = 'KidsWallet';

export const BRAND_COLORS = {
  // KidsWallet-Blau = Verlaufsende der blauen Hero-Card (heroGradient('#118ab2').endL); Weiß darauf ≥ 4.5:1
  blue: '#107fa4',
  // Standard-Akzent der Oberfläche (Palette „Blau“), aus dem die Hero-Cards abgeleitet werden
  accent: '#118ab2',
  wallet: '#082c4a',
  strap: '#155f8c',
  billLight: '#bfeaff',
  billTeal: '#4fd8d0',
  ink: '#ffffff',
};

export type BrandColor = keyof typeof BRAND_COLORS;

interface Point {
  x: number;
  y: number;
}

/** Rechteck mit Radius; „tab“ ist nur links abgerundet */
interface RectShape {
  type: 'rect' | 'tab';
  x: number;
  y: number;
  w: number;
  h: number;
  r: number;
  rotate?: number;
}

interface CircleShape {
  type: 'circle';
  cx: number;
  cy: number;
  r: number;
}

type Shape = RectShape | CircleShape;

interface MarkPart {
  part: string;
  fill: BrandColor;
  mono: number;
  shape: Shape;
}

/** Ein Pfad der Bildmarke (für SVG und Android-VectorDrawable) */
export interface MarkPath {
  d: string;
  fill: string;
  alpha: number;
  evenOdd?: boolean;
}

// ── Geometrie (Entwurfsraster 100 × 100) ────────────────────────────────────
// Nur flächige Formen, keine Linien – bleibt auch in 16–48 px erkennbar.
const MARK: MarkPart[] = [
  { part: 'billBack',  fill: 'billTeal',  mono: 0.55, shape: { type: 'rect', x: 14, y: 17, w: 52, h: 34, r: 6, rotate: -12 } },
  { part: 'billFront', fill: 'billLight', mono: 0.8,  shape: { type: 'rect', x: 34, y: 12, w: 52, h: 34, r: 6, rotate: 9 } },
  { part: 'wallet',    fill: 'wallet',    mono: 1,    shape: { type: 'rect', x: 8, y: 38, w: 84, h: 50, r: 13 } },
  { part: 'strap',     fill: 'strap',     mono: 1,    shape: { type: 'tab',  x: 58, y: 53, w: 34, h: 22, r: 11 } },
  { part: 'button',    fill: 'billLight', mono: 1,    shape: { type: 'circle', cx: 75, cy: 64, r: 5.5 } },
];
// Optischer Mittelpunkt der Bildmarke im Entwurfsraster (die schwere Wallet-Fläche liegt unten)
const MARK_CENTER = { x: 50, y: 51.5 };

const fmt = (n: number): string => String(Math.round(n * 100) / 100);

function transformer({ scale, cx, cy, rotate = 0, pivot }: { scale: number; cx: number; cy: number; rotate?: number; pivot?: Point }): (x: number, y: number) => [number, number] {
  const rad = (rotate * Math.PI) / 180;
  const cos = Math.cos(rad), sin = Math.sin(rad);
  return (x, y) => {
    let px = x, py = y;
    if (rotate) {
      // Bei Drehung ist immer ein Drehpunkt angegeben
      const dx = x - pivot!.x, dy = y - pivot!.y;
      px = pivot!.x + dx * cos - dy * sin;
      py = pivot!.y + dx * sin + dy * cos;
    }
    return [cx + (px - MARK_CENTER.x) * scale, cy + (py - MARK_CENTER.y) * scale];
  };
}

/** Pfad aus Linien und Kreisbögen; Drehung/Skalierung erhalten Kreisbögen (gleichmäßige Skalierung). */
function shapePath(shape: Shape, scale: number, cx: number, cy: number): string {
  if (shape.type === 'circle') {
    const tf = transformer({ scale, cx, cy });
    const [x, y] = tf(shape.cx, shape.cy);
    const r = fmt(shape.r * scale);
    return `M${fmt(x - shape.r * scale)},${fmt(y)}A${r},${r} 0 1 0 ${fmt(x + shape.r * scale)},${fmt(y)}A${r},${r} 0 1 0 ${fmt(x - shape.r * scale)},${fmt(y)}Z`;
  }
  const { x, y, w, h, r } = shape;
  const tf = transformer({ scale, cx, cy, rotate: shape.rotate, pivot: { x: x + w / 2, y: y + h / 2 } });
  const rr = fmt(r * scale);
  const p = (px: number, py: number) => tf(px, py).map(fmt).join(',');
  const arc = (px: number, py: number) => `A${rr},${rr} 0 0 1 ${p(px, py)}`;
  // „tab“: links abgerundet, rechts bündig mit der Wallet-Kante
  const rightRound = shape.type === 'rect';
  return [
    `M${p(x + r, y)}`,
    rightRound ? `L${p(x + w - r, y)}${arc(x + w, y + r)}` : `L${p(x + w, y)}`,
    rightRound ? `L${p(x + w, y + h - r)}${arc(x + w - r, y + h)}` : `L${p(x + w, y + h)}`,
    `L${p(x + r, y + h)}${arc(x, y + h - r)}`,
    `L${p(x, y + r)}${arc(x + r, y)}Z`,
  ].join('');
}

function insetShape(shape: RectShape, d: number): RectShape {
  return { ...shape, x: shape.x - d, y: shape.y - d, w: shape.w + d, h: shape.h + 2 * d, r: shape.r + d };
}

/**
 * Pfade der Bildmarke.
 *   size = Kantenlänge der Zeichenfläche, markSize = Breite der 100er-Entwurfsfläche darin.
 */
export function markPaths({ size, markSize, mono = false }: { size: number; markSize: number; mono?: boolean }): MarkPath[] {
  const scale = markSize / 100;
  const c = size / 2;
  const path = (shape: Shape) => shapePath(shape, scale, c, c);
  if (!mono) {
    return MARK.map(({ fill, shape }) => ({ d: path(shape), fill: BRAND_COLORS[fill], alpha: 1 }));
  }
  // Einfarbig (Android Themed Icons): Tiefe über Deckkraft, Lasche als Aussparung mit Fuge
  const byPart: Record<string, MarkPart> = Object.fromEntries(MARK.map(m => [m.part, m]));
  const strapGap: RectShape = { ...insetShape(byPart.strap.shape as RectShape, 3), type: 'tab' };
  return [
    { d: path(byPart.billBack.shape), fill: '#000000', alpha: byPart.billBack.mono },
    { d: path(byPart.billFront.shape), fill: '#000000', alpha: byPart.billFront.mono },
    { d: path(byPart.wallet.shape) + path(strapGap), fill: '#000000', alpha: 1, evenOdd: true },
    { d: path(byPart.strap.shape) + path(byPart.button.shape), fill: '#000000', alpha: 1, evenOdd: true },
  ];
}

function svgPaths(paths: MarkPath[]): string {
  return paths.map(({ d, fill, alpha, evenOdd }) =>
    `<path d="${d}" fill="${fill}"${alpha < 1 ? ` fill-opacity="${alpha}"` : ''}${evenOdd ? ' fill-rule="evenodd"' : ''}/>`).join('');
}

/**
 * App-Icon als SVG (Fläche in KidsWallet-Blau + Wallet).
 *   markRatio = Breite der Bildmarke relativ zur Fläche.
 */
export function brandIconSvg({ size = 512, shape = 'rounded', markRatio = 0.74, attrs = 'xmlns="http://www.w3.org/2000/svg"' }: {
  size?: number;
  shape?: 'rounded' | 'square' | 'circle' | 'none';
  markRatio?: number;
  attrs?: string;
} = {}): string {
  const bg = {
    rounded: `<rect width="${size}" height="${size}" rx="${fmt(size * 0.225)}" fill="${BRAND_COLORS.blue}"/>`,
    square: `<rect width="${size}" height="${size}" fill="${BRAND_COLORS.blue}"/>`,
    circle: `<circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="${BRAND_COLORS.blue}"/>`,
    none: '',
  }[shape];
  const mark = svgPaths(markPaths({ size, markSize: size * markRatio }));
  return `<svg ${attrs} viewBox="0 0 ${size} ${size}">${bg}${mark}</svg>`;
}

/**
 * Android-VectorDrawable (108 dp, Adaptive-Icon-Vordergrund). Die Bildmarke bleibt in der
 * sicheren Zone (Kreis Ø 66 dp), damit keine Launcher-Maske sie anschneidet.
 */
export function androidVectorXml({ mono = false }: { mono?: boolean } = {}): string {
  const paths = markPaths({ size: 108, markSize: 62, mono });
  const body = paths.map(({ d, fill, alpha, evenOdd }) => [
    '    <path',
    `        android:fillColor="${mono ? '#FFFFFFFF' : fill.toUpperCase()}"`,
    alpha < 1 ? `        android:fillAlpha="${alpha}"` : null,
    evenOdd ? '        android:fillType="evenOdd"' : null,
    `        android:pathData="${d}" />`,
  ].filter(Boolean).join('\n')).join('\n');
  return `<?xml version="1.0" encoding="utf-8"?>
<!-- Generiert von scripts/generate-icons.js aus src/js/ui/brand.ts – nicht von Hand bearbeiten. -->
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
${body}
</vector>
`;
}
