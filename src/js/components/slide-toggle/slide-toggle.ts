// components/slide-toggle/slide-toggle.ts – Ein/Aus-Schalter für boolesche Einstellungen

import './slide-toggle.css';
import { parseBlocks, render } from '../../ui/template.ts';
import toggleHtml from './slide-toggle.html?raw';

const blocks = parseBlocks(toggleHtml);

export interface SlideToggleOptions {
  /** HTML-ID des Toggles */
  id: string;
  /** Beschriftung für Screenreader */
  label: string;
  /** Initialer Zustand */
  checked: boolean;
  /** Deaktiviert? */
  disabled?: boolean;
}

/**
 * Erstellt einen visuellen Slide-Toggle für boolesche Einstellungen.
 * @returns HTML
 */
export function renderSlideToggle({ id, label, checked, disabled = false }: SlideToggleOptions): string {
  return render(blocks.toggle, { id, label, checked, disabled });
}

/**
 * Verbindet einen Slide-Toggle mit einer Callback-Funktion.
 * onChange wird nur bei einer echten Änderung aufgerufen.
 * @param el – Die .slide-toggle DIV
 * @returns Aufräumfunktion
 */
export function bindSlideToggle(el: HTMLElement, onChange: (checked: boolean) => void): () => void {
  const input = el.querySelector<HTMLInputElement>('.slide-toggle__input');
  if (!input) return () => {};

  const handler = () => {
    onChange(input.checked);
  };

  input.addEventListener('change', handler);
  return () => input.removeEventListener('change', handler);
}

/**
 * Setzt den checked-Zustand eines Slide-Toggles programmatisch.
 * @param el – Die .slide-toggle DIV
 */
export function setSlideToggleState(el: HTMLElement, checked: boolean): void {
  const input = el.querySelector<HTMLInputElement>('.slide-toggle__input');
  if (input) {
    input.checked = checked;
  }
}
