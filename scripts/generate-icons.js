// scripts/generate-icons.js – erzeugt alle Marken-Assets aus src/js/ui/brand.ts:
// Favicon, PWA-Icons (any + maskable), Apple-Touch-Icon, Android-Launcher (Adaptive + Legacy) und Markenfarben.
// Aufruf: npm run icons
import sharp from 'sharp';
import { writeFileSync, mkdirSync, rmSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { BRAND_COLORS, brandIconSvg, androidVectorXml } from '../src/js/ui/brand.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = join(root, 'public');
const resDir = join(root, 'android', 'app', 'src', 'main', 'res');

const write = (file, content) => {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
  console.log(`✔ ${file.slice(root.length + 1)}`);
};

async function png(svg, size, file, { padding = 0, format = 'png' } = {}) {
  const inner = size - 2 * padding;
  let img = sharp(Buffer.from(svg)).resize(inner, inner);
  if (padding) img = img.extend({ top: padding, bottom: padding, left: padding, right: padding, background: { r: 0, g: 0, b: 0, alpha: 0 } });
  img = format === 'webp' ? img.webp({ lossless: true }) : img.png();
  mkdirSync(dirname(file), { recursive: true });
  await img.toFile(file);
  console.log(`✔ ${file.slice(root.length + 1)}`);
}

// ── Web / PWA / iOS ─────────────────────────────────────────────────────────
// Favicon erscheint oft in 16 px – Bildmarke daher größer im Tile
write(join(publicDir, 'favicon.svg'), `${brandIconSvg({ size: 64, markRatio: 0.84 })}\n`);

const anyIcon = brandIconSvg({ size: 512 });
// Maskable: Bildmarke vollständig im sicheren Kreis (Ø 80 %), Fläche randlos
const maskableIcon = brandIconSvg({ size: 512, shape: 'square', markRatio: 0.62 });
// iOS rundet selbst ab und erwartet ein randloses, deckendes Quadrat
const appleIcon = brandIconSvg({ size: 512, shape: 'square' });

await png(anyIcon, 192, join(publicDir, 'icon-192.png'));
await png(anyIcon, 512, join(publicDir, 'icon-512.png'));
await png(maskableIcon, 192, join(publicDir, 'icon-maskable-192.png'));
await png(maskableIcon, 512, join(publicDir, 'icon-maskable-512.png'));
await png(appleIcon, 180, join(publicDir, 'apple-touch-icon.png'));

// ── Android ─────────────────────────────────────────────────────────────────
write(join(resDir, 'values', 'kidswallet_brand.xml'), `<?xml version="1.0" encoding="utf-8"?>
<!-- Generiert von scripts/generate-icons.js aus src/js/ui/brand.ts – nicht von Hand bearbeiten. -->
<resources>
    <color name="kidswallet_brand_blue">${BRAND_COLORS.blue.toUpperCase()}</color>
</resources>
`);
write(join(resDir, 'drawable', 'ic_launch_kidswallet_foreground.xml'), androidVectorXml());
write(join(resDir, 'drawable', 'ic_launch_kidswallet_monochrome.xml'), androidVectorXml({ mono: true }));

// Legacy-Icons (Android 7.x ohne Adaptive Icons)
const DENSITIES = { mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192 };
const roundIcon = brandIconSvg({ size: 512, shape: 'circle', markRatio: 0.64 });
for (const [density, size] of Object.entries(DENSITIES)) {
  const dir = join(resDir, `mipmap-${density}`);
  const padding = Math.round(size / 24);
  await png(anyIcon, size, join(dir, 'ic_launch_kidswallet.webp'), { padding, format: 'webp' });
  await png(roundIcon, size, join(dir, 'ic_launch_kidswallet_round.webp'), { padding, format: 'webp' });
  // Frühere Bitmap-Vordergründe sind durch den Vektor in drawable/ ersetzt
  rmSync(join(dir, 'ic_launch_kidswallet_foreground.webp'), { force: true });
}

console.log('Marken-Assets generiert!');
