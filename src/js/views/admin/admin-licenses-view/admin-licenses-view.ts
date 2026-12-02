import licenses from 'virtual:licenses';
import type { LicenseEntry } from 'virtual:licenses';
import { t } from '../../../core/i18n.ts';
import { aboutSubpage } from '../about-subpage/about-subpage.ts';
import { parseBlocks, render } from '../../../ui/template.ts';
import licensesHtml from './admin-licenses-view.html?raw';

const blocks = parseBlocks(licensesHtml);

// Kurze Erklärungen zu besonders sichtbaren Bibliotheken. Name, Lizenz und ob der Eintrag
// erscheint, kommen weiterhin aus den automatisch erfassten Paketen (virtual:licenses).
const KEY_COMPONENTS = [
  { id: 'capacitor', name: 'Capacitor', pkg: '@capacitor/core' },
  { id: 'i18next', name: 'i18next', pkg: 'i18next' },
  { id: 'pwa', name: 'Vite PWA', pkg: 'vite-plugin-pwa' },
  { id: 'vite', name: 'Vite', pkg: 'vite' },
];

const LICENSE_TYPES: Record<string, string> = {
  'MIT': 'mit',
  'Apache-2.0': 'apache',
  'ISC': 'isc',
  'BSD-2-Clause': 'bsd',
  'BSD-3-Clause': 'bsd',
  '0BSD': 'bsd',
};

let badgeCount = 0;

function licenseBadge(license: string | null): { button: string; explanation: string } {
  const label = license ?? t('licenses.unknown');
  const id = `license-explain-${++badgeCount}`;
  const type = LICENSE_TYPES[license!] ?? (license ? 'other' : 'unknown');
  return {
    button: render(blocks.badgeButton, { id, label }),
    explanation: render(blocks.badgeExplanation, { id, type }),
  };
}

function licenseItem(name: string, detailClass: string, detail: string, license: string | null): string {
  return render(blocks.licenseItem, { name, detailClass, detail, badge: licenseBadge(license) });
}

function licenseList(entries: LicenseEntry[]): string {
  const items = entries.map(entry =>
    licenseItem(entry.name, 'license-version', t('licenses.version', { version: entry.version }), entry.license)).join('');
  return render(blocks.licenseList, { items });
}

function renderKeyComponents(): string {
  const items = KEY_COMPONENTS
    .map(component => ({ ...component, entry: licenses.find(entry => entry.name === component.pkg) }))
    .filter((component): component is typeof component & { entry: LicenseEntry } => !!component.entry)
    .map(({ id, name, entry }) => licenseItem(name, 'license-purpose', t(`licenses.key.${id}`), entry.license))
    .join('');
  if (!items) return '';
  return render(blocks.keyComponents, { items });
}

function renderFullList(): string {
  const runtime = licenses.filter(entry => entry.scope === 'runtime');
  const development = licenses.filter(entry => entry.scope === 'development');
  if (!licenses.length) return '';
  return render(blocks.fullList, {
    count: licenses.length,
    runtimeList: runtime.length ? licenseList(runtime) : '',
    developmentList: development.length ? licenseList(development) : '',
    developmentCount: development.length,
  });
}

export default class AdminLicensesView {
  async render(): Promise<string> {
    badgeCount = 0;
    return aboutSubpage({
      id: 'licenses',
      title: t('licenses.title'),
      content: render(blocks.content, { keyComponents: renderKeyComponents(), fullList: renderFullList() }),
    });
  }

  mount(): void {
    document.getElementById('licenses-title')?.closest('section')?.addEventListener('click', event => {
      const button = (event.target as Element).closest('.license-type');
      if (!button) return;
      const explanation = document.getElementById(button.getAttribute('aria-controls')!);
      const open = button.getAttribute('aria-expanded') !== 'true';
      button.setAttribute('aria-expanded', String(open));
      if (explanation) explanation.hidden = !open;
    });
  }
}
