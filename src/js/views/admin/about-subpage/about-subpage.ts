// Gemeinsamer Rahmen der Unterseiten von „Über KidsWallet“ (Release Notes, Datenschutz, Lizenzen).
// Reine Informationsseiten: Sie sind ohne PIN erreichbar und zeigen keine Familiendaten.

import '../admin-about.css';
import { parseBlocks, render } from '../../../ui/template.ts';
import subpageHtml from './about-subpage.html?raw';

const blocks = parseBlocks(subpageHtml);

interface AboutSubpageOptions {
  id: string;
  title: string;
  icon?: string;
  content: string;
}

export function aboutSubpage({ id, title, icon: titleIcon = 'info', content }: AboutSubpageOptions): string {
  return render(blocks.subpage, { id, title, titleIcon, content });
}
