// components/info-dialog/info-dialog.js – Kontexthilfe: kurzer Info-Dialog (mobil als Bottom-Sheet)

import { Modal } from '../modal/modal.js';
import { getHelpTopic } from '../../helpTopics.js';
import { t } from '../../i18n.js';
import { parseBlocks, render } from '../../template.js';
import infoDialogHtml from './info-dialog.html?raw';

const blocks = parseBlocks(infoDialogHtml);

/**
 * Info-Dialog zu einem Bereich öffnen.
 * @param {string} key  Hilfethema aus helpTopics.js
 */
export function openHelp(key) {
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
  const btn = e.target.closest?.('[data-help]');
  if (!btn) return;
  e.preventDefault();
  openHelp(btn.dataset.help);
});
