// components/segmented-control/segmented-control.js – Kompakte Umschaltung zwischen wenigen Optionen (z. B. 1M / 3M / 6M)
import './segmented-control.css';
import { parseBlocks, render } from '../../template.js';
import controlHtml from './segmented-control.html?raw';

const blocks = parseBlocks(controlHtml);

/**
 * @param {Object} opts
 * @param {string} opts.id
 * @param {string} opts.label                Gruppenbeschriftung für Screenreader
 * @param {{ value: string, label: string, ariaLabel?: string }[]} opts.options
 * @param {string} opts.selected
 * @returns {string} HTML
 */
export function renderSegmentedControl({ id, label, options, selected }) {
  return render(blocks.control, { id, label, options, selected });
}

/**
 * Auswahl verdrahten. onChange wird nur bei einer tatsächlichen Änderung aufgerufen.
 * @returns {() => void} Aufräumfunktion
 */
export function bindSegmentedControl(el, onChange) {
  const handler = (e) => {
    const btn = e.target.closest('.segmented__option');
    if (!btn || btn.getAttribute('aria-pressed') === 'true') return;
    for (const b of el.querySelectorAll('.segmented__option')) {
      b.setAttribute('aria-pressed', String(b === btn));
    }
    onChange(btn.dataset.value);
  };
  el.addEventListener('click', handler);
  return () => el.removeEventListener('click', handler);
}
