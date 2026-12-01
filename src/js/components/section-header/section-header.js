// components/section-header/section-header.js – Einheitlicher Kopf für Seiten, Cards und Bereiche
//
// Aufbau:  [Symbol] Titel                     [ⓘ]
//                                        [Aktion]
// Das Info-Icon gehört fest zur Titelzeile und steht rechts außen.
// Die Aktion steht immer in einer eigenen Zeile darunter, rechtsbündig –
// so verdrängen sich Titel, Aktion und Info auf keiner Bildschirmbreite.

import { parseBlocks, render } from '../../template.js';
import sectionHeaderHtml from './section-header.html?raw';

const blocks = parseBlocks(sectionHeaderHtml);

/**
 * @typedef {Object} SectionHeaderAction
 * @property {string} id
 * @property {string} label
 * @property {string} [icon]
 * @property {string} [ariaLabel]
 * @property {'ghost'|'primary'|'secondary'} [variant='ghost']  ghost wird kompakt dargestellt
 */

/**
 * @param {Object} opts
 * @param {string} opts.title            Klartext, wird escaped
 * @param {string} [opts.id]             id der Überschrift (für aria-labelledby)
 * @param {1|2|3} [opts.level=2]         Überschriftenebene
 * @param {string} [opts.icon]           Symbol vor dem Titel
 * @param {string} [opts.subtitle]       Zusatzzeile unter dem Titel (Klartext)
 * @param {SectionHeaderAction} [opts.action]
 * @param {string} [opts.controls]       fertiges HTML (z. B. Zeitraumfilter), steht in der Aktionszeile
 * @param {string} [opts.help]           Schlüssel aus helpTopics.js → Info-Icon rechts außen
 * @param {string} [opts.className]
 * @returns {string} HTML
 */
export function sectionHeader({ title, id, level = 2, icon, subtitle, action, controls, help, className = '' }) {
  return render(blocks.header, {
    title, id, level, subtitle, action, controls, help, className, renderAction,
    tag: `h${level}`,
    iconName: icon,
    iconSize: level === 1 ? 24 : 18,
  });
}

function renderAction({ id, label, icon, ariaLabel, variant = 'ghost' }) {
  return render(blocks.action, { id, label, iconName: icon, ariaLabel, variant });
}
