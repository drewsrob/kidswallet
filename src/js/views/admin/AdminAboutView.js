// views/admin/AdminAboutView.js – Über KidsWallet

import './AdminAbout.css';
import { isAdminUnlocked } from '../../security.js';
import { t } from '../../i18n.js';
import { parseBlocks, render } from '../../template.js';
import { icon } from '../../icons.js';
import { brandIconSvg } from '../../brand.js';
import { escapeHtml } from '../../utils.js';
import { APP_VERSION, APP_BUILD, IS_PRE_RELEASE } from '../../appMetadata.js';
import { BACKUP_VERSION } from '../../services/BackupService.js';
import aboutHtml from './AdminAboutView.html?raw';

const blocks = parseBlocks(aboutHtml);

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
      isPreRelease: IS_PRE_RELEASE,
      dataFormatVersion: BACKUP_VERSION,
    });
  }
}
