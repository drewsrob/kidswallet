// components/info-dialog/info-dialog.ts – Kontexthilfe: kurzer Info-Dialog (mobil als Bottom-Sheet)

import './info-dialog.css';
import { Modal } from '../modal/modal.ts';
import { getHelpTopic } from '../../ui/helpTopics.ts';
import { t } from '../../core/i18n.ts';
import { parseBlocks, render } from '../../ui/template.ts';
import infoDialogHtml from './info-dialog.html?raw';

const blocks = parseBlocks(infoDialogHtml);

/**
 * Info-Dialog zu einem Bereich öffnen.
 * @param key  Hilfethema aus helpTopics.ts
 */
export function openHelp(key: string): Promise<string> {
  const help = getHelpTopic(key);
  if (!help?.paragraphs.length) return Promise.resolve('close');
  return new Modal({
    title: help.title,
    icon: help.icon,
    tone: help.tone,
    sheet: true,
    describeContent: true,
    content: render(blocks.content, { paragraphs: help.paragraphs, terms: help.terms }),
    actions: [{ label: t('help.close'), value: 'close', variant: 'primary' }],
  }).open();
}

// Alle Fragezeichen (auch in Dialogen und neu gerenderten Ansichten) per Delegation bedienen
document.addEventListener('click', (e) => {
  const btn = (e.target as Element).closest?.<HTMLElement>('[data-help]');
  if (!btn) return;
  e.preventDefault();
  openHelp(btn.dataset.help!);
});
