// components/avatar-picker/avatar-picker.ts – SVG-Icon-Avatar-Auswahl

import './avatar-picker.css';
import { AVATAR_ICON_KEYS, iconLabel } from '../../ui/icons.ts';
import { parseBlocks, render } from '../../ui/template.ts';
import pickerHtml from './avatar-picker.html?raw';

const blocks = parseBlocks(pickerHtml);

/** Verfügbare Avatar-Keys (Rückwärts-Kompatibilität) */
export const AVATARS = AVATAR_ICON_KEYS;

/**
 * Avatar-Picker HTML-String erzeugen
 * @param selectedAvatar Aktuell ausgewählter Avatar-Key
 * @param pickerId ID-Präfix für die Elemente
 */
export function renderAvatarPicker(selectedAvatar: string = 'star', pickerId: string = 'avatar-picker'): string {
  return render(blocks.picker, { selectedAvatar, pickerId, iconLabel });
}

/**
 * Event-Listener für Avatar-Picker aktivieren
 * @param onChange Wird mit dem gewählten Avatar-Key aufgerufen
 * @returns Cleanup-Funktion
 */
export function mountAvatarPicker(pickerId: string, onChange: (avatar: string) => void): () => void {
  const container = document.getElementById(pickerId);
  if (!container) return () => {};

  const handler = (e: MouseEvent) => {
    const btn = (e.target as Element).closest<HTMLElement>('[data-avatar]');
    if (!btn) return;

    const avatar = btn.dataset.avatar!;

    // Auswahl-Status aktualisieren
    container.querySelectorAll<HTMLElement>('.avatar-option').forEach(el => {
      el.classList.toggle('selected', el.dataset.avatar === avatar);
      el.setAttribute('aria-pressed', String(el.dataset.avatar === avatar));
    });

    onChange(avatar);
  };

  container.addEventListener('click', handler);
  return () => container.removeEventListener('click', handler);
}
