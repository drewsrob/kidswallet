import { BRAND_COLORS } from '../../ui/brand.ts';
import { cssColorToHex } from '../../ui/color.ts';

export const ACCENT_KEY = 'kidswallet-accent';
const CUSTOM_ACCENT_KEY = 'kidswallet-custom-accent';

export const ACCENT_PRESETS = [
  { hex: '#118ab2', key: 'blue' },
  { hex: '#6c63ff', key: 'purple' },
  { hex: '#9b5de5', key: 'violet' },
  { hex: '#ef476f', key: 'pink' },
  { hex: '#ff6b6b', key: 'coral' },
  { hex: '#f9a826', key: 'orange' },
  { hex: '#43aa8b', key: 'green' },
  { hex: '#60656b', key: 'grey' },
];

type AccentStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export function loadAccentSettings(storage: AccentStorage = localStorage): { current: string; custom: string | null } {
  const current = cssColorToHex(storage.getItem(ACCENT_KEY) || BRAND_COLORS.accent);
  const savedCustom = storage.getItem(CUSTOM_ACCENT_KEY);
  let custom = savedCustom === null ? null : cssColorToHex(savedCustom);
  if (custom === null && !ACCENT_PRESETS.some(preset => preset.hex === current)) {
    custom = current;
    storage.setItem(CUSTOM_ACCENT_KEY, custom);
  }
  return { current, custom };
}

export function saveCustomAccent(color: string, storage: AccentStorage = localStorage): void {
  const hex = cssColorToHex(color);
  const previous = storage.getItem(CUSTOM_ACCENT_KEY);
  storage.setItem(CUSTOM_ACCENT_KEY, hex);
  try {
    storage.setItem(ACCENT_KEY, hex);
  } catch (error) {
    // Beide Werte bilden eine Auswahl; ein fehlgeschlagenes Speichern darf den eigenen Farbplatz nicht ersetzen.
    try {
      if (previous === null) storage.removeItem(CUSTOM_ACCENT_KEY);
      else storage.setItem(CUSTOM_ACCENT_KEY, previous);
    } catch (rollbackError) {
      throw new AggregateError([error, rollbackError], 'Failed to save and restore the custom accent');
    }
    throw error;
  }
}
