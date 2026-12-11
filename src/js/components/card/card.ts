// components/card/card.ts – Einheitliche Card für Dashboard, Einstellungen und Listen
//
// Aufbau:  ┌─────────────────────────────────┐
//          │ [Symbol] Titel             [ⓘ] │  ← sectionHeader (optional)
//          │ Beschreibung                    │
//          │                    [Steuerung] │
//          │ Inhalt                          │
//          ├────────────────┬────────────────┤
//          │   Aktion       │   Aktion       │  ← Fußleiste (optional)
//          └────────────────┴────────────────┘
//
// Erklärtexte gehören in subtitle, Buttons ausschließlich in footer –
// so sehen alle Cards gleich aus. Formular-Buttons senden über die Option form ab.

import './card.css';
import { parseBlocks, render } from '../../ui/template.ts';
import { escapeHtml } from '../../ui/utils.ts';
import { sectionHeader } from '../section-header/section-header.ts';
import type { SectionHeaderOptions } from '../section-header/section-header.ts';
import cardHtml from './card.html?raw';

const blocks = parseBlocks(cardHtml);

export interface CardFooterAction {
  /** Beschriftung (HTML erlaubt, z. B. fertig übersetzter Text) */
  label: string;
  id?: string;
  /** Symbol vor der Beschriftung */
  icon?: string;
  /** Symbol nach der Beschriftung (z. B. Pfeil bei Links) */
  iconEnd?: string;
  /** Mit href wird ein Link statt eines Buttons erzeugt */
  href?: string;
  /** Nennt den Bereich, damit gleichlautende Aktionen („Verwalten“) unterscheidbar sind; HTML-escaped übergeben */
  ariaLabel?: string;
  disabled?: boolean;
  /** submit zusammen mit form: sendet das Formular im Card-Inhalt ab */
  type?: 'button' | 'submit';
  /** id des Formulars, das der Button absendet */
  form?: string;
  tone?: 'danger';
  className?: string;
  /** data-*-Attribute, z. B. { action: 'edit', 'goal-id': id } */
  data?: Record<string, string>;
}

/** Ausgeblendete Aktionen dürfen als false/null in der Liste stehen */
export type CardFooterItem = CardFooterAction | false | null | undefined;

export interface CardOptions extends Omit<SectionHeaderOptions, 'title' | 'level' | 'className'> {
  /** Titel im Kopfbereich; ohne Titel entfällt der Kopf */
  title?: string;
  /** Inhalt (fertiges HTML) */
  body?: string;
  footer?: CardFooterItem[];
  /** Standard: section (mit aria-labelledby auf den Titel) */
  tag?: 'section' | 'div' | 'article' | 'li';
  className?: string;
  /** id des Card-Elements selbst (die Option id gehört zur Überschrift) */
  elementId?: string;
  /** zusätzliche data-*-Attribute des Card-Elements */
  data?: Record<string, string>;
  /** Inline-Style, z. B. Farbvariablen der Hero-Card */
  style?: string;
}

const dataAttrs = (data: Record<string, string> = {}): string =>
  Object.entries(data).map(([k, v]) => ` data-${k}="${escapeHtml(v)}"`).join('');

/**
 * Card mit optionalem Kopf (Symbol, Titel, Hilfe, Beschreibung, Steuerung), Inhalt und Fußleiste.
 * @returns HTML
 */
export function renderCard({
  title, id, icon, help, subtitle, subtitleId, action, controls,
  body = '', footer = [], tag = 'section', className = '', elementId, data, style,
}: CardOptions): string {
  return render(blocks.card, {
    tag, className, elementId, body,
    attrs: dataAttrs(data) + (style ? ` style="${escapeHtml(style)}"` : ''),
    labelledBy: title && id && (tag === 'section' || tag === 'article') ? id : '',
    header: title ? sectionHeader({ title, id, icon, help, subtitle, subtitleId, action, controls }) : '',
    footer: renderCardFooter(footer),
  });
}

/**
 * Fußleiste mit gleich breiten Aktionen, die bis an den Card-Rand reicht.
 * Auch für Cards mit eigenem Aufbau (z. B. Sparziel-Karten) nutzbar.
 * @returns HTML; leer, wenn keine Aktion sichtbar ist
 */
export function renderCardFooter(actions: CardFooterItem[], { className = '' }: { className?: string } = {}): string {
  const items = actions.filter((a): a is CardFooterAction => !!a);
  if (items.length === 0) return '';
  return render(blocks.footer, { className, content: items.map(renderFooterAction).join('') });
}

function renderFooterAction({ label, id, icon, iconEnd, href, ariaLabel, disabled = false, type = 'button', form, tone, className = '', data }: CardFooterAction): string {
  return render(blocks.action, {
    label, id, href, ariaLabel, disabled, type, form, tone, className,
    tag: href ? 'a' : 'button',
    iconName: icon,
    iconEndName: iconEnd,
    attrs: dataAttrs(data),
  });
}
