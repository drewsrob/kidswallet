// views/admin/admin-about-view/admin-about-view.ts – Über KidsWallet

import '../admin-about.css';
import { isAdminUnlocked } from '../../../core/security.ts';
import { t } from '../../../core/i18n.ts';
import { parseBlocks, render } from '../../../ui/template.ts';
import { icon } from '../../../ui/icons.ts';
import { brandIconSvg } from '../../../ui/brand.ts';
import { escapeHtml } from '../../../ui/utils.ts';
import { APP_VERSION, APP_BUILD, RELEASE_STAGE } from '../../../core/appMetadata.ts';
import { CURRENT_SCHEMA_VERSION } from '../../../../migrations/index.ts';
import type { ReleaseStage } from '../../../core/version.ts';
import aboutHtml from './admin-about-view.html?raw';

const blocks = parseBlocks(aboutHtml);

// Hinweis unter dem App-Namen; finale Versionen ab 1.0.0 zeigen keinen
const STAGE_NOTES: Partial<Record<ReleaseStage, string>> = { 'initial-development': 'about.preRelease', prerelease: 'about.testBuild' };

export default class AdminAboutView {
  async render(): Promise<string> {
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
      stageNote: STAGE_NOTES[RELEASE_STAGE] ? t(STAGE_NOTES[RELEASE_STAGE]!, { version: APP_VERSION }) : '',
      dataFormatVersion: CURRENT_SCHEMA_VERSION,
    });
  }
}
