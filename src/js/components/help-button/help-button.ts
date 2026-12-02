// components/help-button/help-button.ts – Info-Icon (ⓘ), das den Zweck eines Bereichs erklärt

import './help-button.css';
import { getHelpTopic, helpButtonLabel } from '../../ui/helpTopics.ts';
import { parseBlocks, render } from '../../ui/template.ts';
import helpButtonHtml from './help-button.html?raw';

const blocks = parseBlocks(helpButtonHtml);

/**
 * @param key  Hilfethema aus helpTopics.ts
 * @returns HTML; geöffnet wird per Delegation in InfoDialog.js (data-help)
 */
export function helpButton(key: string): string {
  const help = getHelpTopic(key);
  if (!help) return '';
  return render(blocks.button, { key, label: helpButtonLabel(help.title) });
}
