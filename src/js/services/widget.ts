import { App } from '@capacitor/app';
import { registerPlugin } from '@capacitor/core';
import { api, onWalletDataSaved } from '../data/api-local.ts';
import { getFinancialStatus } from '../domain/finance.ts';
import { onLanguageChange } from '../core/i18n.ts';
import { getThemePreference } from '../ui/theme.ts';
import { formatCurrency, getPaletteColors } from '../ui/utils.ts';
import { cssColorToHex } from '../ui/color.ts';
import type { AppState, Child } from '../domain/types.ts';

/** Anzeige eines Kindes im Android-Widget (Farben als CSS-Farbwerte) */
interface WidgetChildSnapshot {
  id: string;
  name: string;
  balance: string;
  startColor: string;
  endColor: string;
  textColor: string | null;
}

/** Natives Widget-Plugin der Android-App */
interface KidsWalletWidgetsPlugin {
  publishSnapshot(options: { children: WidgetChildSnapshot[] }): Promise<void>;
}

const Widgets = registerPlugin<KidsWalletWidgetsPlugin>('KidsWalletWidgets');
const walletLink = 'io.github.drewsrob.kidswallet://widget/wallet?';
const reportSyncError = (err: unknown) => console.error('Android-Widget konnte nicht aktualisiert werden:', err);

export async function initializeAndroidWidgets(
  state: Pick<AppState, 'children' | 'settings'>,
  openWallet: (childId: string) => void,
): Promise<void> {
  const systemDark = matchMedia('(prefers-color-scheme: dark)');
  let lastSnapshot: string | undefined;

  async function publish(children: Child[], currency: string) {
    const preference = getThemePreference();
    const dark = preference === 'dark' || (preference === 'system' && systemDark.matches);
    const darkInk = dark ? cssColorToHex(getComputedStyle(document.documentElement).getPropertyValue('--color-text')) : null;
    const snapshot = children.map((child): WidgetChildSnapshot => {
      const { hero } = getPaletteColors(child.colorPaletteIndex);
      return {
        id: String(child.id),
        name: child.name,
        balance: formatCurrency(getFinancialStatus(child).availableBalance, currency),
        startColor: dark ? hero.startD : hero.startL,
        endColor: dark ? hero.endD : hero.endL,
        textColor: dark ? darkInk : hero.inkL,
      };
    });
    const key = JSON.stringify(snapshot);
    if (key === lastSnapshot) return;
    lastSnapshot = key;
    try {
      await Widgets.publishSnapshot({ children: snapshot });
    } catch (err) {
      if (lastSnapshot === key) lastSnapshot = undefined;
      throw err;
    }
  }

  const sync = (children: Child[], currency: string) => { publish(children, currency).catch(reportSyncError); };
  const refresh = async () => {
    const { children, settings } = await api.getState();
    await publish(children, settings.currency);
  };
  const refreshPresentation = () => { refresh().catch(reportSyncError); };
  onWalletDataSaved(sync);
  onLanguageChange(refreshPresentation);
  systemDark.addEventListener('change', refreshPresentation);
  new MutationObserver(refreshPresentation).observe(document.documentElement, {
    attributeFilter: ['data-theme'],
  });
  sync(state.children, state.settings.currency);

  let receivedLink = false;
  const handleLink = (url: string | undefined) => {
    if (!url?.startsWith(walletLink)) return;
    const childId = new URLSearchParams(url.slice(walletLink.length)).get('child');
    if (childId) {
      receivedLink = true;
      openWallet(childId);
    }
  };
  await App.addListener('appUrlOpen', ({ url }) => handleLink(url));
  const launch = await App.getLaunchUrl();
  if (!receivedLink) handleLink(launch?.url);
}
