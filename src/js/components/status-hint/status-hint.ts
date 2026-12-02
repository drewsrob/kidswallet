// components/status-hint/status-hint.ts – Dezente Statushinweise (Chips) für Dashboard & Cards
import './status-hint.css';
import { t } from '../../core/i18n.ts';
import { parseBlocks, render } from '../../ui/template.ts';
import statusHintHtml from './status-hint.html?raw';
import type { StatusTone } from '../../domain/status.ts';

const blocks = parseBlocks(statusHintHtml);

const DEFAULT_ICONS: Record<StatusTone, string> = { success: 'check-circle', info: 'info', attention: 'alert-circle' };

export interface StatusHint {
  /** Standard: 'info' */
  tone?: StatusTone;
  text: string;
  /** Icon-Key aus icons.ts */
  icon?: string;
  /** macht den Hinweis zum Link */
  href?: string;
}

export function renderStatusHint({ tone = 'info', text, icon, href }: StatusHint = {} as StatusHint): string {
  return render(href ? blocks.link : blocks.span, {
    cls: `status-hint status-hint--${tone}`,
    href,
    text,
    iconName: icon || DEFAULT_ICONS[tone] || 'info',
  });
}

export function renderStatusList(statuses: StatusHint[] = [], label: string = t('common.hints')): string {
  if (!statuses.length) return '';
  return render(blocks.list, { statuses, label });
}
