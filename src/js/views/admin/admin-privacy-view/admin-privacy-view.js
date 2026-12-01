import { t, getLocale } from '../../../i18n.js';
import { escapeHtml } from '../../../utils.js';
import { icon } from '../../../icons.js';
import { APP_CONTACT } from '../../../appMetadata.js';
import policy from '../../../../data/privacyPolicy.json';
import { aboutSubpage } from '../about-subpage/about-subpage.js';

const SUMMARY = ['noAccounts', 'noAds', 'noTracking', 'localStorage'];
const SECTIONS = ['local', 'noTracking', 'noTransfer', 'backup', 'web', 'changes'];

const paragraphs = text => text.split('\n').map(p => `<p>${escapeHtml(p)}</p>`).join('');

function renderContact() {
  const links = [
    APP_CONTACT?.url && { href: APP_CONTACT.url, label: t('privacy.contact.repository'), external: true },
    APP_CONTACT?.email && { href: `mailto:${APP_CONTACT.email}`, label: APP_CONTACT.email, external: true },
  ].filter(Boolean);
  const list = links.length ? `<div class="about-links-list privacy-contact-links">${links.map(link =>
    `<a class="about-link" href="${escapeHtml(link.href)}" target="_blank" rel="noopener noreferrer">
        <span>${escapeHtml(link.label)}</span>
        <span class="about-link-icon" aria-hidden="true">${icon('external-link', { size: 20 })}</span>
      </a>`).join('')}</div>` : '';
  return `<article class="card about-prose">
      <h2>${escapeHtml(t('privacy.contact.title'))}</h2>
      ${paragraphs(t(links.length ? 'privacy.contact.text' : 'privacy.contact.unavailable'))}
      ${list}
    </article>`;
}

export default class AdminPrivacyView {
  async render() {
    const summary = SUMMARY.map(key => `<li>${icon('check', { size: 18, className: 'privacy-summary__icon' })}
        <span>${escapeHtml(t(`privacy.summary.${key}`))}</span></li>`).join('');
    const sections = SECTIONS.map(key => `<article class="card about-prose">
        <h2>${escapeHtml(t(`privacy.${key}.title`))}</h2>
        ${paragraphs(t(`privacy.${key}.text`))}
      </article>`).join('');
    const reviewed = new Intl.DateTimeFormat(getLocale(), { dateStyle: 'long', timeZone: 'UTC' })
      .format(new Date(`${policy.reviewedDate}T00:00:00Z`));

    return aboutSubpage({
      id: 'privacy',
      title: t('about.privacy'),
      icon: 'shield',
      content: `<div class="card about-prose">
          <p>${escapeHtml(t('privacy.intro'))}</p>
          <ul class="privacy-summary" aria-label="${escapeHtml(t('privacy.summary.label'))}">${summary}</ul>
        </div>
        ${sections}
        ${renderContact()}
        <p class="about-muted">${escapeHtml(t('privacy.asOf', { version: policy.reviewedVersion }))}<br>
          <time datetime="${escapeHtml(policy.reviewedDate)}">${escapeHtml(reviewed)}</time></p>`,
    });
  }
}
