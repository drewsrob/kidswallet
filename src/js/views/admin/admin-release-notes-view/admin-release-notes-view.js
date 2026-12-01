import { t } from '../../../i18n.js';
import { renderReleaseArchive } from '../../../components/release-notes/release-notes.js';
import { aboutSubpage } from '../about-subpage/about-subpage.js';

export default class AdminReleaseNotesView {
  async render() {
    return aboutSubpage({
      id: 'release-notes',
      title: t('about.releaseNotes'),
      content: `<div class="release-archive">${renderReleaseArchive()}</div>`,
    });
  }
}
