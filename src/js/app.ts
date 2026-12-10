// app.ts – Einstiegspunkt, Hash-Router, Lifecycle

// Globale CSS-Styles – komponentenspezifisches CSS importiert die jeweilige Komponente selbst.
// Die Kaskade regeln @layer-Ebenen (Reihenfolge in index.html), nicht die Import-Reihenfolge.
import '../css/reset.css';
import '../css/tokens/typography.css';
import '../css/tokens/spacing.css';
import '../css/tokens/layout.css';
import '../css/tokens/motion.css';
import '../css/palette.css';
import '../css/theme-light.css';
import '../css/theme-dark.css';
import '../css/theme-contrast.css';
import '../css/theme-transitions.css';
import '../css/base.css';
import '../css/layout.css';
import '../css/utilities.css';
import '../css/ui/buttons.css';
import '../css/ui/cards.css';
import '../css/ui/forms.css';
import '../css/ui/progress.css';
import '../css/ui/badges.css';
import '../css/ui/divider.css';
import '../css/ui/toggle-switch.css';
import '../css/ui/finance-facts.css';
import '../css/animations.css';
import '../css/skeleton.css';

// i18n zuerst initialisieren, damit alle Views und Komponenten übersetzte Texte erhalten
import { t, translateDom, onLanguageChange, initializeLanguage, getLanguage } from './core/i18n.ts';
import { api } from './data/api.ts';
import { DomainError } from './domain/domain-error.ts';
import { getState, setState } from './core/state.ts';
import { restoreTheme } from './ui/theme.ts';
import { restoreMotion } from './ui/motion.ts';
import { resetChildTheme, applyColorTokens } from './ui/utils.ts';
import { BRAND_COLORS } from './ui/brand.ts';
import { icon } from './ui/icons.ts';
import { renderEmptyState } from './components/empty-state/empty-state.ts';
import { Toast, FLASH_KEY } from './components/toast/toast.ts';
import type { ToastType } from './components/toast/toast.ts';
import { getHelpTopic, helpButtonLabel } from './ui/helpTopics.ts';
import './components/info-dialog/info-dialog.ts';
import { dismissTopModal, rerenderKeepingFocus } from './components/modal/modal.ts';
import { resolvePinMigration } from './components/pin-prompt/pin-prompt.ts';
import { Capacitor } from '@capacitor/core';
import { registerPwa } from './core/pwa.ts';
import { skeletonHome, skeletonWallet, skeletonGoals, skeletonAdminList } from './ui/skeletons.ts';
import { parseBlocks, render } from './ui/template.ts';
import appHtml from './app.html?raw';

const blocks = parseBlocks(appHtml);

if (import.meta.env.PROD && !Capacitor.isNativePlatform()) {
  void registerPwa(import.meta.env.BASE_URL);
}

// Gemeinsame Schnittstelle aller Views (Lifecycle: render → mount → unmount)
interface View {
  render(): string | Promise<string>;
  mount?(): void;
  unmount?(): void;
}

type ViewConstructor = new (...params: string[]) => View;

interface Route {
  pattern: RegExp;
  load: () => Promise<{ default: ViewConstructor }>;
  params: (m: RegExpMatchArray) => string[];
  showHeader: boolean;
  titleKey?: string;
  help?: string;
  skeleton?: () => string;
}

// ── Router-Tabelle ─────────────────────────────────────────────────────────
const routes: Route[] = [
  {
    pattern: /^(#\/?)?$/,
    load: () => import('./views/home-view/home-view.ts'),
    params: () => [],
    showHeader: false,
    help: 'home',
    skeleton: skeletonHome,
  },
  {
    pattern: /^#\/wallet\/([^/]+)$/,
    load: () => import('./views/wallet-view/wallet-view.ts'),
    params: (m) => [getState().children.find(c => String(c.id) === m[1] || encodeURIComponent(c.id) === m[1])?.id ?? m[1]],
    showHeader: true,
    titleKey: 'navigation.wallet',
    help: 'wallet',
    skeleton: skeletonWallet,
  },
  {
    pattern: /^#\/wallet\/([^/]+)\/goals$/,
    load: () => import('./views/goals-view/goals-view.ts'),
    params: (m) => [m[1]],
    showHeader: true,
    titleKey: 'navigation.goals',
    help: 'goals',
    skeleton: skeletonGoals,
  },
  {
    pattern: /^#\/wallet\/([^/]+)\/transactions$/,
    load: () => import('./views/transactions-view/transactions-view.ts'),
    params: (m) => [m[1]],
    showHeader: true,
    titleKey: 'navigation.transactions',
    help: 'transactions',
    skeleton: skeletonAdminList,
  },
  {
    pattern: /^#\/wallet\/([^/]+)\/allowances$/,
    load: () => import('./views/allowance-view/allowance-view.ts'),
    params: (m) => [m[1]],
    showHeader: true,
    titleKey: 'navigation.allowances',
    help: 'allowances',
    skeleton: skeletonAdminList,
  },
  {
    pattern: /^#\/admin$/,
    load: () => import('./views/admin/admin-view/admin-view.ts'),
    params: () => [],
    showHeader: true,
    titleKey: 'navigation.management',
    help: 'admin',
  },
  {
    pattern: /^#\/admin\/children$/,
    load: () => import('./views/admin/admin-children-view/admin-children-view.ts'),
    params: () => [],
    showHeader: true,
    titleKey: 'navigation.children',
    help: 'children',
    skeleton: skeletonAdminList,
  },
  {
    pattern: /^#\/admin\/settings$/,
    load: () => import('./views/admin/admin-settings-view/admin-settings-view.ts'),
    params: () => [],
    showHeader: true,
    titleKey: 'navigation.settings',
    help: 'settings',
  },
  {
    pattern: /^#\/admin\/appearance$/,
    load: () => import('./views/appearance-view/appearance-view.ts'),
    params: () => [],
    showHeader: true,
    titleKey: 'navigation.appearance',
    help: 'appearance',
  },
  {
    pattern: /^#\/admin\/backup$/,
    load: () => import('./views/admin/admin-backup-view/admin-backup-view.ts'),
    params: () => [],
    showHeader: true,
    titleKey: 'navigation.backup',
    help: 'backup',
  },
  {
    pattern: /^#\/admin\/about$/,
    load: () => import('./views/admin/admin-about-view/admin-about-view.ts'),
    params: () => [],
    showHeader: true,
    titleKey: 'about.title',
  },
  {
    pattern: /^#\/admin\/about\/release-notes$/,
    load: () => import('./views/admin/admin-release-notes-view/admin-release-notes-view.ts'),
    params: () => [],
    showHeader: true,
    titleKey: 'about.releaseNotes',
  },
  {
    pattern: /^#\/admin\/about\/privacy$/,
    load: () => import('./views/admin/admin-privacy-view/admin-privacy-view.ts'),
    params: () => [],
    showHeader: true,
    titleKey: 'about.privacy',
  },
  {
    pattern: /^#\/admin\/about\/licenses$/,
    load: () => import('./views/admin/admin-licenses-view/admin-licenses-view.ts'),
    params: () => [],
    showHeader: true,
    titleKey: 'about.licenses',
  },
];

// Routentitel erst beim Anzeigen übersetzen (aktuelle Sprache)
const routeTitle = (route: Route | null): string => (route?.titleKey ? t(route.titleKey) : t('common.appName'));

// ── State ──────────────────────────────────────────────────────────────────
let currentView: View | null = null;
let currentRoute: Route | null = null;
let initialized = false;
let initFailed = false;
// Gespeicherte Daten ließen sich nicht migrieren – sie bleiben unverändert erhalten
let dataMigrationFailed = false;
const appEl = document.getElementById('app')!;
const toolbarLeftBtn = document.getElementById('toolbar-left-btn')!;
const toolbarTitle = document.getElementById('toolbar-title')!;
const sidenav = document.getElementById('app-sidenav')!;
const sidenavBackdrop = document.getElementById('sidenav-backdrop')!;
const sidenavBtnHome = document.getElementById('sidenav-btn-home')!;
const sidenavBtnAdmin = document.getElementById('sidenav-btn-admin')!;

// ── Sidenav ─────────────────────────────────────────────────────────────────
// Kein eigener Schließen-Button: geschlossen wird über Hintergrund, Escape, Android-Zurück
// oder einen Menüeintrag. Der Fokus wandert deshalb ins Menü und beim Schließen zurück.
function openSidenav(): void {
  sidenav.classList.add('open');
  sidenavBackdrop.classList.add('open');
  sidenav.setAttribute('aria-hidden', 'false');
  sidenav.removeAttribute('inert');
  toolbarLeftBtn.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
  sidenavBtnHome.focus({ preventScroll: true });
}

function closeSidenav(): void {
  const hadFocus = sidenav.contains(document.activeElement);
  sidenav.classList.remove('open');
  sidenavBackdrop.classList.remove('open');
  sidenav.setAttribute('aria-hidden', 'true');
  sidenav.setAttribute('inert', '');
  toolbarLeftBtn.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
  if (hadFocus) toolbarLeftBtn.focus({ preventScroll: true });
}

sidenavBackdrop.addEventListener('click', closeSidenav);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !e.defaultPrevented && sidenav.classList.contains('open')) closeSidenav();
});

// ── Android-Zurück-Taste ───────────────────────────────────────────────────
// Reihenfolge: offenes Sheet/Dialog (mit Rückfrage bei ungespeicherten Eingaben),
// dann Seitenmenü, dann vorherige Seite (Standardverhalten von Android).
if (Capacitor.isNativePlatform()) {
  import('@capacitor/app').then(({ App }) => {
    App.addListener('backButton', ({ canGoBack }) => {
      if (dismissTopModal()) return;
      if (sidenav.classList.contains('open')) { closeSidenav(); return; }
      if (canGoBack) history.back();
      else App.exitApp();
    });
  }).catch(err => console.error('Zurück-Taste nicht verfügbar:', err));
}
sidenavBtnHome.addEventListener('click', () => { closeSidenav(); location.hash = '#/'; });
sidenavBtnAdmin.addEventListener('click', () => { closeSidenav(); location.hash = '#/admin'; });

// ── Theme ──────────────────────────────────────────────────────────────────────────
const ACCENT_KEY = 'kidswallet-accent';
const htmlEl = document.documentElement;

// Favicon bleibt bewusst das feste Marken-Icon (public/favicon.svg), unabhängig vom Akzent
function applyAccent(hex: string): void {
  htmlEl.style.setProperty('--color-primary', hex);
  htmlEl.style.setProperty('--child-primary', hex);
  htmlEl.style.setProperty('--child-light', `color-mix(in srgb, ${hex} 15%, transparent)`);
  applyColorTokens('accent', hex);
  applyColorTokens('child', hex);
}

restoreTheme();
restoreMotion();

const _savedAccent = localStorage.getItem(ACCENT_KEY);
if (_savedAccent) applyAccent(_savedAccent);
else applyColorTokens('accent', BRAND_COLORS.accent);

// ── Splash-Screen ──────────────────────────────────────────────────────────
// Zeigt die Marke nur, bis die App bereit ist – höchstens SPLASH_MAX_MS ab Seitenstart.
const SPLASH_MAX_MS = 450;
const splashEl = document.getElementById('splash');

function hideSplash(): void {
  if (!splashEl?.isConnected || splashEl.classList.contains('splash--hidden')) return;
  splashEl.classList.add('splash--hidden');
  const remove = () => splashEl.remove();
  splashEl.addEventListener('transitionend', remove, { once: true });
  // Fallback, falls keine Transition läuft (z. B. reduzierte Bewegung)
  setTimeout(remove, 400);
}

setTimeout(hideSplash, Math.max(0, SPLASH_MAX_MS - performance.now()));

// Toolbar-Linksbutton: Burger oder Zurück
toolbarLeftBtn.addEventListener('click', () => {
  if (toolbarLeftBtn.dataset.mode === 'back') {
    history.back();
  } else {
    openSidenav();
  }
});

// Hilfe-Button: öffnet die Kontexthilfe der aktuellen Seite (Delegation über data-help, siehe InfoDialog.js)
const helpBtn = document.getElementById('btn-help');

function updateHelpButton(key: string | undefined): void {
  if (!helpBtn) return;
  const help = key && getHelpTopic(key);
  helpBtn.hidden = !help;
  if (!help) { delete helpBtn.dataset.help; return; }
  helpBtn.dataset.help = key;
  helpBtn.setAttribute('aria-label', helpButtonLabel(help.title));
  helpBtn.setAttribute('aria-haspopup', 'dialog');
}

// Toolbar passend zur Route beschriften (auch nach einem Sprachwechsel)
function updateToolbar(route: Route | null): void {
  toolbarLeftBtn.setAttribute('aria-label', t(route?.showHeader ? 'navigation.back' : 'navigation.openMenu'));
  toolbarTitle.textContent = routeTitle(route);
  updateHelpButton(route?.help);
}

// ── Navigation ─────────────────────────────────────────────────────────────
async function navigate(): Promise<void> {
  const hash = location.hash || '';

  // Route finden
  let matchedRoute: Route | null = null;
  let match: RegExpMatchArray | null = null;

  for (const route of routes) {
    const m = hash.match(route.pattern);
    if (m) {
      matchedRoute = route;
      match = m;
      break;
    }
  }

  if (!matchedRoute) {
    location.hash = '#/';
    return;
  }

  // Verwaltung sperrt sich automatisch, sobald sie verlassen wird
  if (!hash.startsWith('#/admin')) {
    setState({ adminAuthenticated: false });
  }

  // Alten View aufräumen
  if (currentView?.unmount) {
    try { currentView.unmount(); } catch (_) {}
  }

  // Farb-Theme zurücksetzen (nur wenn wir nicht in einer Kind-View sind)
  if (!matchedRoute.pattern.toString().includes('wallet')) {
    resetChildTheme();
  }

  // Toolbar-Linksbutton: Burger (Home) oder Zurück (Sub-Seite)
  if (matchedRoute.showHeader) {
    toolbarLeftBtn.dataset.mode = 'back';
    toolbarLeftBtn.innerHTML = icon('arrow-left', { size: 24 });
    toolbarLeftBtn.removeAttribute('aria-expanded');
    toolbarLeftBtn.removeAttribute('aria-controls');
  } else {
    toolbarLeftBtn.dataset.mode = 'menu';
    toolbarLeftBtn.innerHTML = icon('menu', { size: 24 });
    toolbarLeftBtn.setAttribute('aria-expanded', 'false');
    toolbarLeftBtn.setAttribute('aria-controls', 'app-sidenav');
  }
  currentRoute = matchedRoute;
  updateToolbar(matchedRoute);

  // Ladezustand – Skeleton falls vorhanden, sonst Spinner
  appEl.innerHTML = matchedRoute.skeleton
    ? matchedRoute.skeleton()
    : render(blocks.loading);

  try {
    const { default: ViewClass } = await matchedRoute.load();
    const params = matchedRoute.params(match!);
    currentView = new ViewClass(...params);

    const html = await currentView.render();
    appEl.innerHTML = html;

    if (currentView.mount) currentView.mount();
  } catch (err) {
    console.error('Navigation-Fehler:', err);
    currentView = null;
    appEl.innerHTML = renderEmptyState({
      icon: 'alert-triangle',
      tone: 'danger',
      title: t('empty.loadError.title'),
      text: t('empty.loadError.text'),
      actions: [
        { id: 'btn-retry-navigation', label: t('common.tryAgain') },
        { href: '#/', label: t('common.toHome'), icon: 'house', variant: 'secondary' },
      ],
    });
    document.getElementById('btn-retry-navigation')?.addEventListener('click', () => navigate());
  }
}

function openWidgetWallet(childId: string): void {
  const child = getState().children.find(c => String(c.id) === childId);
  const target = child ? `#/wallet/${encodeURIComponent(child.id)}` : '#/';
  if (!initialized) {
    history.replaceState(null, '', '#/');
    if (child) history.pushState(null, '', target);
  } else {
    if (sidenav.classList.contains('open')) closeSidenav();
    dismissTopModal();
    location.hash = target;
  }
}

// ── App-Initialisierung ───────────────────────────────────────────────────
async function init(): Promise<void> {
  try {
    // State laden
    const stateData = await api.getState();
    setState({ children: stateData.children, settings: stateData.settings });

    // Fällige Taschengeld-Zahlungen verarbeiten
    const result = await api.processAllowances();

    // Falls Zahlungen verarbeitet wurden, State neu laden
    if (result.changed) {
      const freshState = await api.getState();
      setState({ children: freshState.children });
    }

    if (Capacitor.getPlatform() === 'android') {
      try {
        const { initializeAndroidWidgets } = await import('./services/widget.ts');
        await initializeAndroidWidgets(getState(), openWidgetWallet);
      } catch (err) {
        console.error('Android-Widget konnte nicht initialisiert werden:', err);
      }
    }

    // Lade Seite
    window.addEventListener('hashchange', navigate);
    initialized = true;
    await navigate();
    hideSplash();
    showFlashMessage();

    // Bestandsinstallation mit früherer Standard-PIN: einmalig über den PIN-Schutz entscheiden
    if (stateData.settings.pinMigrationPending) await resolvePinMigration();
    // Versionshinweise erst nach dem ersten Rendern laden, damit sie nicht den Start verzögern
    import('./components/release-notes/release-notes.ts').then(({ showWhatsNew }) => showWhatsNew()).catch(err => {
      console.error('Release-Notes-Fehler:', err);
      Toast.error(t('releaseNotes.loadFailed'));
    });

  } catch (err) {
    console.error('Initialisierungsfehler:', err);
    initFailed = true;
    dataMigrationFailed = err instanceof DomainError && err.code === 'dataMigrationFailed';
    renderOfflineState();
    hideSplash();
  }
}

function renderOfflineState(): void {
  const key = dataMigrationFailed ? 'empty.migrationFailed' : 'empty.offline';
  appEl.innerHTML = renderEmptyState({
    icon: 'alert-triangle',
    tone: 'danger',
    title: t(`${key}.title`),
    text: t(`${key}.text`),
    actions: [{ id: 'btn-reload', label: t('common.reload') }],
  });
  document.getElementById('btn-reload')?.addEventListener('click', () => location.reload());
}

// ── Sprachwechsel ──────────────────────────────────────────────────────────
// Statische Shell neu beschriften und die aktuelle Seite in der neuen Sprache rendern.
// Seitenmenü und offene Dialoge bleiben bestehen (sie liegen außerhalb von #app).
async function handleLanguageChange(): Promise<void> {
  translateDom(document);
  if (initFailed) { renderOfflineState(); return; }
  if (!initialized) return;
  updateToolbar(currentRoute);
  const scrollY = window.scrollY;
  await rerenderKeepingFocus(() => navigate(), () => ['main h1']);
  window.scrollTo(0, scrollY);
}

// ── Einmalige Meldung nach einem Neuladen (z. B. nach dem Wiederherstellen) ──
function showFlashMessage(): void {
  const raw = sessionStorage.getItem(FLASH_KEY);
  if (!raw) return;
  sessionStorage.removeItem(FLASH_KEY);
  try {
    const { type, message } = JSON.parse(raw) as { type: ToastType; message: string };
    Toast.show(message, type);
  } catch { /* ungültige Meldung ignorieren */ }
}

async function start(): Promise<void> {
  try {
    await initializeLanguage();
  } catch (err) {
    console.error('Sprachinitialisierung fehlgeschlagen:', err);
    initFailed = true;
    document.documentElement.lang = getLanguage();
    translateDom(document);
    renderOfflineState();
    hideSplash();
    return;
  }

  translateDom(document);
  onLanguageChange(() => {
    handleLanguageChange().catch(err => console.error('Sprachwechsel-Fehler:', err));
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    await init();
  }
}

void start();
