// Gemeinsamer Rahmen der Unterseiten von „Über KidsWallet“ (Release Notes, Datenschutz, Lizenzen).
// Reine Informationsseiten: Sie sind ohne PIN erreichbar und zeigen keine Familiendaten.

import '../admin-about.css';
import { parseBlocks, render } from '../../../template.ts';
import subpageHtml from './about-subpage.html?raw';

const blocks = parseBlocks(subpageHtml);

export function aboutSubpage({ id, title, icon: titleIcon = 'info', content }) {
  return render(blocks.subpage, { id, title, titleIcon, content });
}
