// components/empty-state/empty-state.ts – Einheitlicher leerer Zustand mit nächstem Schritt
import './empty-state.css';
import { escapeHtml } from '../../utils.ts';
import { t } from '../../i18n.ts';
import { parseBlocks, render } from '../../template.ts';
import emptyStateHtml from './empty-state.html?raw';

const blocks = parseBlocks(emptyStateHtml);

/**
 * @param {Object} opts
 * @param {string} [opts.icon]   – Icon-Key aus icons.ts
 * @param {string} [opts.title]  – Überschrift (entfällt z.B. in Cards mit eigenem Header)
 * @param {string} opts.text     – Beschreibung
 * @param {Array<{label: string, id?: string, action?: string, href?: string, icon?: string,
 *   variant?: 'primary'|'secondary'|'ghost', ariaLabel?: string}>} [opts.actions]
 * @param {'page'|'inline'} [opts.variant='page'] – page: ganze Ansicht, inline: innerhalb einer Card
 * @param {string} [opts.tone] – 'danger' färbt das Icon für Fehlerzustände
 */
export function renderEmptyState({ icon, title, text, actions = [], variant = 'page', tone } = {}) {
  const iconSize = variant === 'inline' ? 32 : 48;
  const classes = ['empty-state', `empty-state--${variant}`, tone ? `empty-state--${tone}` : '']
    .filter(Boolean).join(' ');

  return render(blocks.emptyState, { classes, iconName: icon, iconSize, title, text, actions, renderAction });
}

/** Fallback, wenn eine Kind-ID nicht (mehr) existiert. */
export function renderChildNotFound() {
  return renderEmptyState({
    icon: 'alert-circle',
    title: t('empty.childNotFound.title'),
    text: t('empty.childNotFound.text'),
    actions: [{ label: t('common.toHome'), href: '#/', icon: 'arrow-left' }],
  });
}

function renderAction({ label, id, action, href, icon, variant = 'primary', ariaLabel }) {
  const attrs = [
    `class="btn btn-${variant}"`,
    id ? `id="${escapeHtml(id)}"` : '',
    action ? `data-action="${escapeHtml(action)}"` : '',
    ariaLabel ? `aria-label="${escapeHtml(ariaLabel)}"` : '',
  ].filter(Boolean).join(' ');
  return render(href ? blocks.link : blocks.button, { attrs, href, iconName: icon, label });
}
