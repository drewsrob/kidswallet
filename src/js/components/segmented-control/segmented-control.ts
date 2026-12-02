// components/segmented-control/segmented-control.ts – Kompakte Umschaltung zwischen wenigen Optionen (z. B. 1M / 3M / 6M)
import './segmented-control.css';
import { parseBlocks, render } from '../../ui/template.ts';
import controlHtml from './segmented-control.html?raw';

const blocks = parseBlocks(controlHtml);

export interface SegmentedOption {
  value: string;
  label: string;
  ariaLabel?: string;
}

export interface SegmentedControlOptions {
  id: string;
  /** Gruppenbeschriftung für Screenreader */
  label: string;
  options: SegmentedOption[];
  selected: string;
}

/**
 * @returns HTML
 */
export function renderSegmentedControl({ id, label, options, selected }: SegmentedControlOptions): string {
  return render(blocks.control, { id, label, options, selected });
}

/**
 * Auswahl verdrahten. onChange wird nur bei einer tatsächlichen Änderung aufgerufen.
 * @returns Aufräumfunktion
 */
export function bindSegmentedControl(el: HTMLElement, onChange: (value: string) => void): () => void {
  const handler = (e: MouseEvent) => {
    const btn = (e.target as Element).closest<HTMLElement>('.segmented__option');
    if (!btn || btn.getAttribute('aria-pressed') === 'true') return;
    for (const b of el.querySelectorAll('.segmented__option')) {
      b.setAttribute('aria-pressed', String(b === btn));
    }
    onChange(btn.dataset.value!);
  };
  el.addEventListener('click', handler);
  return () => el.removeEventListener('click', handler);
}
