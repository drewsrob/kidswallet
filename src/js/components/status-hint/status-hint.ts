// components/status-hint/status-hint.ts – Dezente Statushinweise (Chips) für Dashboard & Cards
import './status-hint.css';
import { t } from '../../i18n.ts';
import { parseBlocks, render } from '../../template.ts';
import statusHintHtml from './status-hint.html?raw';

const blocks = parseBlocks(statusHintHtml);

const DEFAULT_ICONS = { success: 'check-circle', info: 'info', attention: 'alert-circle' };

/**
 * @param {Object} status
 * @param {'success'|'info'|'attention'} [status.tone='info']
 * @param {string} status.text
 * @param {string} [status.icon] – Icon-Key aus icons.ts
 * @param {string} [status.href] – macht den Hinweis zum Link
 */
export function renderStatusHint({ tone = 'info', text, icon, href } = {}) {
  return render(href ? blocks.link : blocks.span, {
    cls: `status-hint status-hint--${tone}`,
    href,
    text,
    iconName: icon || DEFAULT_ICONS[tone] || 'info',
  });
}

export function renderStatusList(statuses = [], label = t('common.hints')) {
  if (!statuses.length) return '';
  return render(blocks.list, { statuses, label });
}
