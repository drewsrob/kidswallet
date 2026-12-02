// components/color-picker/color-picker.ts – Farbpaletten-Auswahl (8 Farben)

import './color-picker.css';
import { t } from '../../core/i18n.ts';
import { parseBlocks, render } from '../../ui/template.ts';
import pickerHtml from './color-picker.html?raw';

const blocks = parseBlocks(pickerHtml);

export interface Palette {
  index: number;
  nameKey: string;
}

/** Farbpaletten-Definitionen (Name über symbols.colors.<nameKey>) */
export const PALETTES: Palette[] = [
  { index: 0, nameKey: 'purple' },
  { index: 1, nameKey: 'coral' },
  { index: 2, nameKey: 'green' },
  { index: 3, nameKey: 'orange' },
  { index: 4, nameKey: 'pink' },
  { index: 5, nameKey: 'blue' },
  { index: 6, nameKey: 'lightGreen' },
  { index: 7, nameKey: 'violet' },
];

/** Name einer Farbpalette in der aktuellen Sprache */
export function paletteName(palette: Pick<Palette, 'nameKey'>): string {
  return t(`symbols.colors.${palette.nameKey}`);
}

/**
 * Color-Picker HTML-String erzeugen
 * @param selectedIndex Aktuell ausgewählter Paletten-Index (0–7)
 * @param pickerId ID für das Container-Element
 */
export function renderColorPicker(selectedIndex: number = 0, pickerId: string = 'color-picker'): string {
  return render(blocks.picker, { selectedIndex, pickerId, PALETTES, paletteName });
}

/**
 * Event-Listener für Color-Picker aktivieren
 * @param onChange Wird mit dem gewählten Index aufgerufen
 * @returns Cleanup-Funktion
 */
export function mountColorPicker(pickerId: string, onChange: (index: number) => void): () => void {
  const container = document.getElementById(pickerId);
  if (!container) return () => {};

  const handler = (e: MouseEvent) => {
    const btn = (e.target as Element).closest<HTMLElement>('[data-palette-index]');
    if (!btn) return;

    const index = Number(btn.dataset.paletteIndex);

    // Auswahl-Status aktualisieren
    container.querySelectorAll<HTMLElement>('.color-swatch').forEach(el => {
      const isSelected = Number(el.dataset.paletteIndex) === index;
      el.classList.toggle('selected', isSelected);
      el.setAttribute('aria-pressed', String(isSelected));
    });

    onChange(index);
  };

  container.addEventListener('click', handler);
  return () => container.removeEventListener('click', handler);
}
