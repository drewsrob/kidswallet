import { t } from '../../i18n.js';
import { renderReleaseArchive } from '../../components/ReleaseNotes.js';
import { aboutSubpage } from './aboutSubpage.js';

export default class AdminReleaseNotesView {
  async render() {
    return aboutSubpage({
      id: 'release-notes',
      title: t('about.releaseNotes'),
      content: `<div class="release-archive">${renderReleaseArchive()}</div>`,
    });
  }
}
