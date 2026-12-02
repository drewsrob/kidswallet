import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BRAND_COLORS } from './brand.ts';
import { cssColorToHex, hexToHsl, hslToHex } from './color.ts';

const css = readFileSync(new URL('../../css/palette.css', import.meta.url), 'utf8');
const [palette, fallback] = css.split('@supports not (color: oklch(0% 0 0))');
const colors = (source: string, value: string): Map<string, string> =>
  new Map([...source.matchAll(new RegExp(`(--palette-[\\w-]+):\\s*(${value})`, 'gi'))]
    .map(([, name, color]) => [name, color]));
const oklch = colors(palette, 'oklch\\([^)]*\\)');

function luminance(color: string): number {
  const hex = cssColorToHex(color);
  const [r, g, b] = [1, 3, 5].map(index => {
    const channel = parseInt(hex.slice(index, index + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

test('opaque palette colors convert to sRGB hex for contrast and native widgets', () => {
  assert.equal(cssColorToHex('#AbC'), '#aabbcc');
  assert.equal(cssColorToHex('#118ab2'), '#118ab2');
  assert.equal(cssColorToHex('oklch(59.2278% 0.112009 227.973)'), '#118ab2');
  assert.equal(cssColorToHex('oklch(0.597343 0.2237 279.769deg)'), '#6c63ff');
  assert.equal(cssColorToHex('oklch(95.8796% 0.008588 247.915)'), '#edf2f7');
});

test('invalid, transparent and out-of-sRGB colors are not silently converted', () => {
  assert.throws(() => cssColorToHex('not-a-color'), /Unsupported opaque CSS color/);
  assert.throws(() => cssColorToHex('oklch(50% 0.1 200 / 0.5)'), /Unsupported opaque CSS color/);
  assert.throws(() => cssColorToHex(`oklch(50% 0.1 ${'9'.repeat(400)})`), /Invalid OKLCH color/);
  assert.throws(() => cssColorToHex(`oklch(50% ${'9'.repeat(150)} 200)`), /outside the sRGB gamut/);
  assert.throws(() => cssColorToHex('oklch(70% 0.4 150)'), /outside the sRGB gamut/);
});

test('HSL conversion preserves representative RGB colors and hue wraparound', () => {
  for (const color of ['#000000', '#ffffff', '#808080', '#ff0000', '#00ff00', '#0000ff', '#118ab2', '#abcdef']) {
    assert.equal(hslToHex(hexToHsl(color)), color);
  }
  assert.equal(hslToHex(hexToHsl('  abc  ')), '#aabbcc');
  assert.equal(hslToHex([0, 1, 0.5]), '#ff0000');
  assert.equal(hslToHex([1, 1, 0.5]), '#ff0000');
  assert.equal(hslToHex([2 / 3, 1, 0]), '#000000');
  assert.equal(hslToHex([2 / 3, 1, 1]), '#ffffff');
  assert.equal(hslToHex([2 / 3, 1, 0.5]), '#0000ff');
});

test('every OKLCH palette color matches its browser fallback', () => {
  assert.ok(fallback, 'The palette must contain an OKLCH feature-detection fallback');
  const hex = colors(fallback, '#[0-9a-f]{6}\\b');

  assert.ok(oklch.size > 0);
  assert.deepEqual([...oklch.keys()].sort(), [...hex.keys()].sort());
  for (const [name, color] of oklch) {
    assert.equal(cssColorToHex(color), hex.get(name)?.toLowerCase(), name);
  }
});

test('palette brand colors match the fixed icon and default accent colors', () => {
  for (const [name, expected] of [['blue', BRAND_COLORS.blue], ['accent', BRAND_COLORS.accent]]) {
    const color = oklch.get(`--palette-brand-${name}`);
    assert.ok(color, name);
    assert.equal(cssColorToHex(color), expected, name);
  }
});

test('rounded theme colors retain WCAG AA text contrast', () => {
  const pairs = [
    ['neutral-white', 'brand-blue'],
    ['neutral-white', 'brand-fill-light'],
    ['neutral-900', 'brand-fill-dark'],
    ['brand-text-light', 'neutral-50'],
    ['brand-text-dark', 'neutral-800'],
    ['neutral-600', 'neutral-50'],
    ['neutral-100', 'neutral-800'],
    ['neutral-white', 'green-600'],
    ['green-950', 'green-500'],
    ['red-950', 'red-500'],
    ['red-700', 'red-50'],
    ['amber-700', 'amber-50'],
    ['blue-700', 'blue-50'],
  ];
  for (const [foreground, background] of pairs) {
    const text = oklch.get(`--palette-${foreground}`);
    const surface = oklch.get(`--palette-${background}`);
    assert.ok(text && surface, `${foreground} / ${background}`);
    const a = luminance(text), b = luminance(surface);
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    assert.ok(ratio >= 4.5, `${foreground} / ${background}: ${ratio.toFixed(2)}:1`);
  }
});
