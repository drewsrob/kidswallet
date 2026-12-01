import licenses from 'virtual:licenses';
import { t } from '../../../i18n.js';
import { escapeHtml } from '../../../utils.js';
import { icon } from '../../../icons.js';
import { aboutSubpage } from '../about-subpage/about-subpage.js';

// Kurze Erklärungen zu besonders sichtbaren Bibliotheken. Name, Lizenz und ob der Eintrag
// erscheint, kommen weiterhin aus den automatisch erfassten Paketen (virtual:licenses).
const KEY_COMPONENTS = [
  { id: 'capacitor', name: 'Capacitor', pkg: '@capacitor/core' },
  { id: 'i18next', name: 'i18next', pkg: 'i18next' },
  { id: 'pwa', name: 'Vite PWA', pkg: 'vite-plugin-pwa' },
  { id: 'vite', name: 'Vite', pkg: 'vite' },
];

const LICENSE_TYPES = {
  'MIT': 'mit',
  'Apache-2.0': 'apache',
  'ISC': 'isc',
  'BSD-2-Clause': 'bsd',
  'BSD-3-Clause': 'bsd',
  '0BSD': 'bsd',
};

let badgeCount = 0;

function licenseBadge(license) {
  const label = license ?? t('licenses.unknown');
  const id = `license-explain-${++badgeCount}`;
  const type = LICENSE_TYPES[license] ?? (license ? 'other' : 'unknown');
  return {
    button: `<button type="button" class="license-type" aria-expanded="false" aria-controls="${id}"
        title="${escapeHtml(t('licenses.explainHint'))}">${escapeHtml(label)}</button>`,
    explanation: `<p class="license-explain" id="${id}" hidden>${escapeHtml(t(`licenses.types.${type}`))}</p>`,
  };
}

function licenseList(entries) {
  return `<ul class="license-list">${entries.map(entry => {
    const badge = licenseBadge(entry.license);
    return `<li class="license-item">
      <div class="license-row">
        <span class="license-info">
          <span class="license-name">${escapeHtml(entry.name)}</span>
          <span class="license-version">${escapeHtml(t('licenses.version', { version: entry.version }))}</span>
        </span>
        ${badge.button}
      </div>
      ${badge.explanation}
    </li>`;
  }).join('')}</ul>`;
}

function renderKeyComponents() {
  const items = KEY_COMPONENTS
    .map(component => ({ ...component, entry: licenses.find(entry => entry.name === component.pkg) }))
    .filter(component => component.entry)
    .map(({ id, name, entry }) => {
      const badge = licenseBadge(entry.license);
      return `<li class="license-item">
        <div class="license-row">
          <span class="license-info">
            <span class="license-name">${escapeHtml(name)}</span>
            <span class="license-purpose">${escapeHtml(t(`licenses.key.${id}`))}</span>
          </span>
          ${badge.button}
        </div>
        ${badge.explanation}
      </li>`;
    }).join('');
  if (!items) return '';
  return `<article class="card about-prose">
      <h2>${escapeHtml(t('licenses.key.title'))}</h2>
      <ul class="license-list">${items}</ul>
    </article>`;
}

function renderFullList() {
  const runtime = licenses.filter(entry => entry.scope === 'runtime');
  const development = licenses.filter(entry => entry.scope === 'development');
  if (!licenses.length) return '';
  return `<details class="card license-details">
      <summary class="license-summary">
        <span class="license-summary__label">
          <span class="license-summary__show">${escapeHtml(t('licenses.showAll'))}</span>
          <span class="license-summary__hide">${escapeHtml(t('licenses.hideAll'))}</span>
          <span class="about-muted">${escapeHtml(t('licenses.count', { count: licenses.length }))}</span>
        </span>
        ${icon('chevron-down', { size: 20, className: 'license-summary__icon' })}
      </summary>
      <div class="license-details__body about-prose">
        ${runtime.length ? `<section>
          <h2>${escapeHtml(t('licenses.runtime.title'))}</h2>
          <p class="about-muted">${escapeHtml(t('licenses.runtime.text'))}</p>
          ${licenseList(runtime)}
        </section>` : ''}
        ${development.length ? `<details class="license-dev">
          <summary class="license-summary license-summary--minor">
            <span>${escapeHtml(t('licenses.development.title'))}
              <span class="about-muted">(${development.length})</span></span>
            ${icon('chevron-down', { size: 18, className: 'license-summary__icon' })}
          </summary>
          <p class="about-muted">${escapeHtml(t('licenses.development.text'))}</p>
          ${licenseList(development)}
        </details>` : ''}
      </div>
    </details>`;
}

export default class AdminLicensesView {
  async render() {
    badgeCount = 0;
    return aboutSubpage({
      id: 'licenses',
      title: t('licenses.title'),
      content: `<div class="card about-prose">${t('licenses.intro').split('\n').map(p => `<p>${escapeHtml(p)}</p>`).join('')}</div>
        ${renderKeyComponents()}
        ${renderFullList()}
        <p class="license-thanks">${icon('heart', { size: 18, className: 'license-thanks__icon' })}
          <span>${escapeHtml(t('licenses.thanks'))}</span></p>`,
    });
  }

  mount() {
    document.getElementById('licenses-title')?.closest('section')?.addEventListener('click', event => {
      const button = event.target.closest('.license-type');
      if (!button) return;
      const explanation = document.getElementById(button.getAttribute('aria-controls'));
      const open = button.getAttribute('aria-expanded') !== 'true';
      button.setAttribute('aria-expanded', String(open));
      if (explanation) explanation.hidden = !open;
    });
  }
}
