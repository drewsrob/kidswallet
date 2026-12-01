import './release-notes.css';
import releases from '../../../data/releaseNotes.json';
import { APP_VERSION } from '../../appMetadata.js';
import { t, getLanguage, getLocale } from '../../i18n.js';
import { escapeHtml } from '../../utils.js';
import { icon } from '../../icons.js';
import { Modal } from '../modal/modal.js';
import { checkForReleaseUpdate, releaseChanges, releaseHeadline, sortReleases } from '../../services/ReleaseNotesService.js';

/** Shared by the archive and the What's New sheet: highlighted headline plus short changes. */
export function renderReleaseHighlights(release) {
  const language = getLanguage();
  return `<p class="release-headline">${icon('star', { size: 20, className: 'release-headline__icon' })}
      <span>${escapeHtml(releaseHeadline(release, language))}</span></p>
    <ul class="release-changes">${releaseChanges(release, language)
      .map(text => `<li>${escapeHtml(text)}</li>`).join('')}</ul>`;
}

export function renderReleaseArchive() {
  return sortReleases(releases).map(release => {
    const date = new Intl.DateTimeFormat(getLocale(), { dateStyle: 'long', timeZone: 'UTC' })
      .format(new Date(`${release.date}T00:00:00Z`));
    return `<article class="card release-card">
      <header class="release-heading">
        <h2>${escapeHtml(t('releaseNotes.version', { version: release.version }))}</h2>
        <time datetime="${escapeHtml(release.date)}">${escapeHtml(date)}</time>
      </header>
      ${renderReleaseHighlights(release)}
    </article>`;
  }).join('');
}

export async function showWhatsNew() {
  return checkForReleaseUpdate({
    version: APP_VERSION,
    releases,
    storage: localStorage,
    open: async (release, acknowledge) => {
      const result = await new Modal({
        title: escapeHtml(t('releaseNotes.welcome', { version: APP_VERSION })),
        icon: 'info',
        sheet: true,
        describeContent: true,
        content: `<div class="whats-new">
          <h3 class="release-label">${escapeHtml(t('releaseNotes.newInVersion'))}</h3>
          ${renderReleaseHighlights(release)}</div>`,
        actions: [
          { label: t('releaseNotes.gotIt'), value: 'acknowledge', variant: 'primary' },
          { label: t('releaseNotes.viewAll'), value: 'archive', variant: 'ghost' },
        ],
        submit: acknowledge,
        errorMessage: () => t('releaseNotes.saveFailed'),
      }).open();
      if (result === 'archive') location.hash = '#/admin/about/release-notes';
    },
  });
}
