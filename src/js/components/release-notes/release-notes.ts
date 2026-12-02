import './release-notes.css';
import releases from '../../../data/releaseNotes.json';
import { APP_VERSION } from '../../core/appMetadata.ts';
import { t, getLanguage, getLocale } from '../../core/i18n.ts';
import { escapeHtml } from '../../ui/utils.ts';
import { Modal } from '../modal/modal.ts';
import { checkForReleaseUpdate, releaseChanges, releaseHeadline, sortReleases } from '../../services/ReleaseNotesService.ts';
import type { Release } from '../../services/ReleaseNotesService.ts';
import { parseBlocks, render } from '../../ui/template.ts';
import releaseNotesHtml from './release-notes.html?raw';

const blocks = parseBlocks(releaseNotesHtml);

/** Shared by the archive and the What's New sheet: highlighted headline plus short changes. */
export function renderReleaseHighlights(release: Omit<Release, 'date'>): string {
  const language = getLanguage();
  return render(blocks.highlights, {
    headline: releaseHeadline(release, language),
    changes: releaseChanges(release, language),
  });
}

export function renderReleaseArchive(): string {
  const formatter = new Intl.DateTimeFormat(getLocale(), { dateStyle: 'long', timeZone: 'UTC' });
  const entries = sortReleases(releases).map(release => ({
    version: release.version,
    isoDate: release.date,
    date: formatter.format(new Date(`${release.date}T00:00:00Z`)),
    highlights: renderReleaseHighlights(release),
  }));
  return render(blocks.archive, { entries });
}

export async function showWhatsNew(): Promise<void> {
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
        content: render(blocks.whatsNew, { highlights: renderReleaseHighlights(release) }),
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
