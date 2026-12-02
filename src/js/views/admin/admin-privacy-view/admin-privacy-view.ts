import { t, getLocale } from '../../../core/i18n.ts';
import { APP_CONTACT } from '../../../core/appMetadata.ts';
import policy from '../../../../data/privacyPolicy.json';
import { aboutSubpage } from '../about-subpage/about-subpage.ts';
import { parseBlocks, render } from '../../../ui/template.ts';
import privacyHtml from './admin-privacy-view.html?raw';

const blocks = parseBlocks(privacyHtml);

const SUMMARY = ['noAccounts', 'noAds', 'noTracking', 'localStorage'];
const SECTIONS = ['local', 'noTracking', 'noTransfer', 'backup', 'web', 'changes'];

const paragraphs = (text: string): string => render(blocks.paragraphs, { text });

function renderContact(): string {
  const links = [
    APP_CONTACT?.url && { href: APP_CONTACT.url, label: t('privacy.contact.repository'), external: true },
    APP_CONTACT?.email && { href: `mailto:${APP_CONTACT.email}`, label: APP_CONTACT.email, external: true },
  ].filter(Boolean);
  return render(blocks.contact, { links, paragraphs });
}

export default class AdminPrivacyView {
  async render(): Promise<string> {
    const reviewed = new Intl.DateTimeFormat(getLocale(), { dateStyle: 'long', timeZone: 'UTC' })
      .format(new Date(`${policy.reviewedDate}T00:00:00Z`));

    return aboutSubpage({
      id: 'privacy',
      title: t('about.privacy'),
      icon: 'shield',
      content: render(blocks.content, {
        summaryKeys: SUMMARY,
        sectionKeys: SECTIONS,
        paragraphs,
        contact: renderContact(),
        reviewedVersion: policy.reviewedVersion,
        reviewedDate: policy.reviewedDate,
        reviewed,
      }),
    });
  }
}
