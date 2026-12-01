// views/admin/admin-about-view/admin-about-view.js – Über KidsWallet

import '../admin-about.css';
import { isAdminUnlocked } from '../../../security.js';
import { t } from '../../../i18n.js';
import { parseBlocks, render } from '../../../template.js';
import { icon } from '../../../icons.js';
import { brandIconSvg } from '../../../brand.js';
import { escapeHtml } from '../../../utils.js';
import { APP_VERSION, APP_BUILD, RELEASE_STAGE } from '../../../appMetadata.js';
import { BACKUP_VERSION } from '../../../services/BackupService.js';
import aboutHtml from './admin-about-view.html?raw';

const blocks = parseBlocks(aboutHtml);

// Hinweis unter dem App-Namen; finale Versionen ab 1.0.0 zeigen keinen
const STAGE_NOTES = { 'initial-development': 'about.preRelease', prerelease: 'about.testBuild' };

export default class AdminAboutView {
  async render() {
    if (!isAdminUnlocked()) {
      location.hash = '#/admin';
      return '<div></div>';
    }

    return render(blocks.layout, {
      icon,
      brandIcon: brandIconSvg({ size: 64, attrs: 'aria-hidden="true" focusable="false"' }),
      t,
      escapeHtml,
      version: APP_VERSION,
      build: APP_BUILD,
      stageNote: STAGE_NOTES[RELEASE_STAGE] ? t(STAGE_NOTES[RELEASE_STAGE], { version: APP_VERSION }) : '',
      dataFormatVersion: BACKUP_VERSION,
    });
  }
}
