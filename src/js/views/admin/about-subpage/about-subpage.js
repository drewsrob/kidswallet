// Gemeinsamer Rahmen der Unterseiten von „Über KidsWallet“ (Release Notes, Datenschutz, Lizenzen).
// Reine Informationsseiten: Sie sind ohne PIN erreichbar und zeigen keine Familiendaten.

import '../admin-about.css';
import { icon } from '../../../icons.js';
import { escapeHtml } from '../../../utils.js';

export function aboutSubpage({ id, title, icon: titleIcon = 'info', content }) {
  return `<section class="about-subpage view-section" aria-labelledby="${id}-title">
    <header class="section-header section-header--h1">
      <div class="section-header__row">
        <h1 class="section-header__title" id="${id}-title">
          ${icon(titleIcon, { size: 24, className: 'inline-icon' })}
          <span>${escapeHtml(title)}</span>
        </h1>
      </div>
    </header>
    ${content}
  </section>`;
}
