import { t } from '../../../core/i18n.ts';
import { renderReleaseArchive } from '../../../components/release-notes/release-notes.ts';
import { aboutSubpage } from '../about-subpage/about-subpage.ts';
import { parseBlocks, render } from '../../../ui/template.ts';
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
