// components/section-header/section-header.ts – Einheitlicher Kopf für Seiten, Cards und Bereiche
//
// Aufbau:  [Symbol] Titel                     [ⓘ]
//          Beschreibung
//                                        [Aktion]
// Das Info-Icon gehört fest zur Titelzeile und steht rechts außen.
// Die Aktion steht immer in einer eigenen Zeile darunter, rechtsbündig –
// so verdrängen sich Titel, Aktion und Info auf keiner Bildschirmbreite.

import './section-header.css';
import { parseBlocks, render } from '../../ui/template.ts';
import sectionHeaderHtml from './section-header.html?raw';

const blocks = parseBlocks(sectionHeaderHtml);

export interface SectionHeaderAction {
  id: string;
  label: string;
  icon?: string;
  ariaLabel?: string;
  /** ghost wird kompakt dargestellt (Standard: 'ghost') */
  variant?: 'ghost' | 'primary' | 'secondary';
}

export interface SectionHeaderOptions {
  /** Klartext, wird escaped */
  title: string;
  /** id der Überschrift (für aria-labelledby) */
  id?: string;
  /** Überschriftenebene (Standard: 2) */
  level?: 1 | 2 | 3;
  /** Symbol vor dem Titel */
  icon?: string;
  /** Zusatzzeile direkt unter dem Titel (Klartext) */
  subtitle?: string;
  /** id der Zusatzzeile (z. B. für aria-describedby) */
  subtitleId?: string;
  action?: SectionHeaderAction;
  /** fertiges HTML (z. B. Zeitraumfilter), steht in der Aktionszeile */
  controls?: string;
  /** Schlüssel aus helpTopics.ts → Info-Icon rechts außen */
  help?: string;
  className?: string;
}

/**
 * @returns HTML
 */
export function sectionHeader({ title, id, level = 2, icon, subtitle, subtitleId, action, controls, help, className = '' }: SectionHeaderOptions): string {
  return render(blocks.header, {
    title, id, level, subtitle, subtitleId, action, controls, help, className, renderAction,
    tag: `h${level}`,
    iconName: icon,
    iconSize: level === 1 ? 24 : 18,
  });
}

function renderAction({ id, label, icon, ariaLabel, variant = 'ghost' }: SectionHeaderAction): string {
  return render(blocks.action, { id, label, iconName: icon, ariaLabel, variant });
}
