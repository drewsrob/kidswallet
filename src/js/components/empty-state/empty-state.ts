// components/empty-state/empty-state.ts – Einheitlicher leerer Zustand mit nächstem Schritt
import './empty-state.css';
import { escapeHtml } from '../../ui/utils.ts';
import { t } from '../../core/i18n.ts';
import { parseBlocks, render } from '../../ui/template.ts';
import emptyStateHtml from './empty-state.html?raw';

const blocks = parseBlocks(emptyStateHtml);

export interface EmptyStateAction {
  label: string;
  id?: string;
  action?: string;
  href?: string;
  icon?: string;
  /** Standard: 'primary' */
  variant?: 'primary' | 'secondary' | 'ghost';
  ariaLabel?: string;
}

export interface EmptyStateOptions {
  /** Icon-Key aus icons.ts */
  icon?: string;
  /** Überschrift (entfällt z.B. in Cards mit eigenem Header) */
  title?: string;
  /** Beschreibung */
  text: string;
  actions?: EmptyStateAction[];
  /** page: ganze Ansicht, inline: innerhalb einer Card (Standard: 'page') */
  variant?: 'page' | 'inline';
  /** 'danger' färbt das Icon für Fehlerzustände */
  tone?: string;
}

export function renderEmptyState({ icon, title, text, actions = [], variant = 'page', tone }: EmptyStateOptions = {} as EmptyStateOptions): string {
  const iconSize = variant === 'inline' ? 32 : 48;
  const classes = ['empty-state', `empty-state--${variant}`, tone ? `empty-state--${tone}` : '']
    .filter(Boolean).join(' ');

  return render(blocks.emptyState, { classes, iconName: icon, iconSize, title, text, actions, renderAction });
}

/** Fallback, wenn eine Kind-ID nicht (mehr) existiert. */
export function renderChildNotFound(): string {
  return renderEmptyState({
    icon: 'alert-circle',
    title: t('empty.childNotFound.title'),
    text: t('empty.childNotFound.text'),
    actions: [{ label: t('common.toHome'), href: '#/', icon: 'arrow-left' }],
  });
}

function renderAction({ label, id, action, href, icon, variant = 'primary', ariaLabel }: EmptyStateAction): string {
  const attrs = [
    `class="btn btn-${variant}"`,
    id ? `id="${escapeHtml(id)}"` : '',
    action ? `data-action="${escapeHtml(action)}"` : '',
    ariaLabel ? `aria-label="${escapeHtml(ariaLabel)}"` : '',
  ].filter(Boolean).join(' ');
  return render(href ? blocks.link : blocks.button, { attrs, href, iconName: icon, label });
}
