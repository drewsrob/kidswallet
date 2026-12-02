import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { fileURLToPath } from 'node:url';
import { readPackage, readBuildInfo, readContact, collectLicenses } from './scripts/app-info.mjs';
import { BRAND_COLORS, brandIconSvg } from './src/js/ui/brand.ts';
import { androidVersionCode } from './src/js/core/version.ts';

const rootDir = fileURLToPath(new URL('.', import.meta.url));
const pkg = readPackage(rootDir);
const { version } = pkg;
// Bricht den Build bei einer Version ab, die nicht dem Schema aus docs/VERSIONING.md folgt
androidVersionCode(version);
const { build } = readBuildInfo(rootDir);

// Stellt die Liste der Open-Source-Komponenten als `virtual:licenses` bereit
const LICENSES_ID = 'virtual:licenses';
function openSourceLicenses() {
  return {
    name: 'kidswallet-licenses',
    resolveId: id => (id === LICENSES_ID ? `\0${LICENSES_ID}` : null),
    load: id => (id === `\0${LICENSES_ID}`
      ? `export default ${JSON.stringify(collectLicenses(rootDir))};` : null),
  };
}

const isAndroid = process.env.BUILD_TARGET === 'android';

// Ersetzt <!--brand-icon:css-klasse--> in index.html durch das Marken-Icon aus src/js/ui/brand.ts
function brandIcon() {
  return {
    name: 'kidswallet-brand-icon',
    // <!--brand-icon:klasse--> = App-Icon mit Kachel; <!--brand-icon:klasse:none--> = nur die Bildmarke
    transformIndexHtml: html => html.replace(/<!--brand-icon:([\w-]+)(?::(none))?-->/g, (_, className, shape = 'rounded') =>
      brandIconSvg({ size: 64, shape, markRatio: shape === 'none' ? 1 : undefined, attrs: `class="${className}" aria-hidden="true" focusable="false"` })),
  };
}
const base = isAndroid ? '/' : '/kidswallet/';
const iconBase = isAndroid ? '' : '/kidswallet';

// Farbschema „System“: Jede Regel mit [data-theme="dark"] erhält direkt dahinter eine Kopie in
// @media (prefers-color-scheme: dark), die greift, solange nicht ausdrücklich „Hell“ gewählt ist.
// So bleiben die dunklen Styles einmalig gepflegt, die Umschaltung erledigt der Browser per CSS.
const DARK_SELECTOR = '[data-theme="dark"]';
// :where() hält die Spezifität identisch zu [data-theme="dark"] (eine Pseudoklasse = ein Attribut)
const SYSTEM_DARK_SELECTOR = ':root:where(:not([data-theme]), [data-theme="system"])';

function systemColorScheme() {
  return {
    postcssPlugin: 'kidswallet-system-color-scheme',
    Once(root, { AtRule }) {
      root.walkRules((rule) => {
        if (!rule.selector.includes(DARK_SELECTOR)) return;
        const selectors = rule.selectors
          .filter((s) => s.includes(DARK_SELECTOR))
          .map((s) => s.replaceAll(DARK_SELECTOR, SYSTEM_DARK_SELECTOR));
        const media = new AtRule({ name: 'media', params: '(prefers-color-scheme: dark)' });
        media.append(rule.clone({ selectors }));
        rule.after(media);
      });
    },
  };
}
systemColorScheme.postcss = true;

export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(version),
    __APP_BUILD__: JSON.stringify(build),
    __APP_CONTACT__: JSON.stringify(readContact(pkg)),
  },
  // Projekt-Root: index.html liegt im Root-Verzeichnis
  root: '.',

  // Base-URL: '/' für Android, '/kidswallet/' für GitHub Pages
  base,

  // Quell-Verzeichnis für Assets (öffentliche statische Dateien)
  publicDir: 'public',

  plugins: [
    openSourceLicenses(),
    brandIcon(),
    VitePWA({
      registerType: 'autoUpdate',
      // Capacitor liefert die Dateien offline aus der APK. Alte Android-Worker müssen sich abmelden.
      selfDestroying: isAndroid,
      // Registrierung, Update-Prüfung und Reload übernimmt core/pwa.ts.
      injectRegister: false,
      manifestFilename: 'manifest.json',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-192.png', 'icon-maskable-512.png'],
      manifest: {
        name: 'KidsWallet – Taschengeld',
        short_name: 'KidsWallet',
        description: 'Taschengeld-Verwaltung für Kinder',
        // Browser-Startbildschirm der installierten PWA: KidsWallet-Blau + Icon + Name
        theme_color: BRAND_COLORS.blue,
        background_color: BRAND_COLORS.blue,
        display: 'standalone',
        orientation: 'portrait',
        lang: 'de',
        start_url: base,
        scope: base,
        id: base,
        icons: [
          {
            src: `${iconBase}/icon-192.png`,
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: `${iconBase}/icon-512.png`,
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: `${iconBase}/icon-maskable-192.png`,
            sizes: '192x192',
            type: 'image/png',
            purpose: 'maskable',
          },
          {
            src: `${iconBase}/icon-maskable-512.png`,
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // Offline-First: App läuft vollständig ohne Netzwerk
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        navigateFallback: 'index.html',
        globPatterns: ['**/*.{js,css,html,svg,png,ico}'],
        runtimeCaching: [],
      },
    }),
  ],

  css: {
    postcss: { plugins: [systemColorScheme()] },
  },

  server: {
    port: 5173,
  },

  build: {
    // Ausgabe-Verzeichnis für Produktion
    outDir: 'dist',
    emptyOutDir: true,
  },
});

