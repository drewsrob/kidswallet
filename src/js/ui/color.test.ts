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

function contrastRatio(a: string, b: string): number {
  const x = luminance(a), y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** Theme-Tokens (ohne @supports-/@media-Varianten) je Theme zu sRGB-Hex auflösen. */
function themeTokens(): [string, (name: string) => string][] {
  const declarations = (source: string): Map<string, string> =>
    new Map([...source.matchAll(/(--[\w-]+):\s*([^;]+);/g)]
      .map(([, name, value]) => [name, value.trim()]));
  const base = (file: string): string =>
    readFileSync(new URL(`../../css/${file}`, import.meta.url), 'utf8').split('@supports')[0];
  const light = base('theme-light.css'), dark = base('theme-dark.css');
  return [['light', light], ['dark', light + dark]].map(([theme, source]) => {
    const tokens = new Map([...declarations(palette), ...declarations(source)]);
    const resolve = (name: string): string => {
      const value = tokens.get(name);
      assert.ok(value, name);
      const reference = /^var\((--[\w-]+)\)$/.exec(value);
      return reference ? resolve(reference[1]) : cssColorToHex(value);
    };
    return [theme, resolve];
  });
}

async function colorUtils() {
  // utils imports i18n, which sets the document language when loaded.
  const original = Object.getOwnPropertyDescriptor(globalThis, 'document');
  Object.defineProperty(globalThis, 'document', {
    configurable: true, value: { documentElement: { lang: 'de' } },
  });
  try {
    return await import('./utils.ts');
  } finally {
    if (original) Object.defineProperty(globalThis, 'document', original);
    else Reflect.deleteProperty(globalThis, 'document');
  }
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
    ['brand-text-light', 'neutral-200'],
    ['brand-text-dark', 'neutral-800'],
    ['neutral-600', 'neutral-200'],
    ['neutral-100', 'neutral-800'],
    ['neutral-white', 'green-600'],
    ['green-950', 'green-500'],
    ['red-950', 'red-500'],
    ['red-700', 'red-50'],
    ['amber-700', 'amber-50'],
    ['blue-700', 'blue-50'],
    ...['green-700', 'red-700', 'amber-700', 'blue-700'].map(text => [text, 'neutral-200']),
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

test('black or white ink reaches AA even at the mid-tone contrast boundary', async () => {
  const { inkOn } = await colorUtils();
  for (const color of ['#777777', '#767676', '#808080', '#000000', '#ffffff', '#6d65fe']) {
    assert.ok(contrastRatio(inkOn(color), color) >= 4.5, color);
  }
});

test('hero gradients and translucent details retain AA for palettes and custom colors', async () => {
  const { heroGradient } = await colorUtils();
  const mix = (a: string, b: string, share: number): string => {
    const channels = [1, 3, 5].map(index =>
      Math.round(parseInt(a.slice(index, index + 2), 16) * share
        + parseInt(b.slice(index, index + 2), 16) * (1 - share)));
    return '#' + channels.map(channel => channel.toString(16).padStart(2, '0')).join('');
  };
  const samples = ['#000000', '#333333', '#777777', '#ffffff', '#0000ff', '#ff0000',
    '#118ab2', ...[...oklch].filter(([name]) => /--palette-\d-primary/.test(name))
      .map(([, color]) => cssColorToHex(color))];
  for (const color of samples) {
    const hero = heroGradient(color);
    for (const [start, end, ink, overlay] of [
      [hero.startL, hero.endL, hero.inkL, hero.overlayL],
      [hero.startD, hero.endD, '#edf2f8', '#000000'],
    ]) {
      for (let step = 0; step <= 10; step++) {
        const background = mix(start, end, step / 10);
        for (const opacity of [0, 0.08, 0.25, 0.35]) {
          const ratio = contrastRatio(ink, mix(overlay, background, opacity));
          assert.ok(ratio >= 4.5, `${color}, ${ink}, detail ${opacity}: ${ratio.toFixed(2)}:1`);
        }
      }
    }
  }
});

test('filled status components keep AA fallback pairs in both themes and action states', () => {
  for (const [theme, resolve] of themeTokens()) {
    const pairs = [
      ['--child-on-fill', '--child-fill'],
      ['--accent-on-fill', '--accent-fill'],
      ['--color-on-success', '--color-success'],
      ['--color-on-danger', '--color-danger'],
      ['--color-on-info', '--color-info'],
      ['--color-on-warning', '--color-warning-text'],
      ...['earn', 'spend'].flatMap(action => ['', '-hover', '-active']
        .map(state => [`--action-${action}-ink`, `--action-${action}-bg${state}`])),
    ];
    for (const [ink, background] of pairs) {
      const ratio = contrastRatio(resolve(ink), resolve(background));
      assert.ok(ratio >= 4.5, `${theme} ${ink} / ${background}: ${ratio.toFixed(2)}:1`);
    }
  }
});

test('cards stand out from the page and controls reach 3:1 non-text contrast', () => {
  for (const [theme, resolve] of themeTokens()) {
    const card = contrastRatio(resolve('--color-surface'), resolve('--color-bg'));
    assert.ok(card >= 1.2, `${theme} card / page: ${card.toFixed(2)}:1`);
    // Schalterknöpfe sind weiß (toggle-switch) bzw. --color-surface (slide-toggle).
    for (const background of ['--color-bg', '--color-surface', '--color-surface-raised', '--palette-neutral-white']) {
      const ratio = contrastRatio(resolve('--color-control-border'), resolve(background));
      assert.ok(ratio >= 3, `${theme} --color-control-border / ${background}: ${ratio.toFixed(2)}:1`);
    }
  }
});

test('contrast-color() only derives inks whose surface does not change on hover or press', () => {
  for (const file of ['theme-light.css', 'theme-dark.css']) {
    const supports = readFileSync(new URL(`../../css/${file}`, import.meta.url), 'utf8')
      .split('@supports').slice(1).join('');
    // contrast-color() sieht nur die Grundfläche; Hover/Active-Flächen bräuchten eine andere Schrift.
    assert.doesNotMatch(supports, /--action-[\w-]*ink\s*:/, file);
  }
});
