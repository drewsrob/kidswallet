import { t } from '../../../i18n.js';
import { renderReleaseArchive } from '../../../components/release-notes/release-notes.js';
import { aboutSubpage } from '../about-subpage/about-subpage.js';
import { parseBlocks, render } from '../../../template.js';
import releaseNotesHtml from './admin-release-notes-view.html?raw';

const blocks = parseBlocks(releaseNotesHtml);

export default class AdminReleaseNotesView {
  async render() {
    return aboutSubpage({
      id: 'release-notes',
      title: t('about.releaseNotes'),
      content: render(blocks.content, { archive: renderReleaseArchive() }),
    });
  }
}
