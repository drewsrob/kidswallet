import { App } from '@capacitor/app';
import { registerPlugin } from '@capacitor/core';
import { api, onWalletDataSaved } from '../api-local.js';
import { getFinancialStatus } from '../finance.js';
import { onLanguageChange } from '../i18n.js';
import { getThemePreference } from '../theme.js';
import { formatCurrency, getPaletteColors } from '../utils.js';

const Widgets = registerPlugin('KidsWalletWidgets');
const walletLink = 'io.github.drewsrob.kidswallet://widget/wallet?';
const reportSyncError = err => console.error('Android-Widget konnte nicht aktualisiert werden:', err);

export async function initializeAndroidWidgets(state, openWallet) {
  const systemDark = matchMedia('(prefers-color-scheme: dark)');
  let lastSnapshot;

  async function publish(children, currency) {
    const preference = getThemePreference();
    const dark = preference === 'dark' || (preference === 'system' && systemDark.matches);
    const darkInk = dark ? getComputedStyle(document.documentElement).getPropertyValue('--color-text').trim() : null;
    const snapshot = children.map(child => {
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

  const sync = (children, currency) => { publish(children, currency).catch(reportSyncError); };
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
  const handleLink = url => {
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
