// components/help-button/help-button.ts – Info-Icon (ⓘ), das den Zweck eines Bereichs erklärt

import { getHelpTopic, helpButtonLabel } from '../../helpTopics.ts';
import { parseBlocks, render } from '../../template.ts';
import helpButtonHtml from './help-button.html?raw';

const blocks = parseBlocks(helpButtonHtml);

/**
 * @param {string} key  Hilfethema aus helpTopics.ts
 * @returns {string} HTML; geöffnet wird per Delegation in InfoDialog.js (data-help)
 */
export function helpButton(key) {
  const help = getHelpTopic(key);
  if (!help) return '';
  return render(blocks.button, { key, label: helpButtonLabel(help.title) });
}
