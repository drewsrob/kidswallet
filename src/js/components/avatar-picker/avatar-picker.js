// components/avatar-picker/avatar-picker.js – SVG-Icon-Avatar-Auswahl

import { AVATAR_ICON_KEYS, iconLabel } from '../../icons.js';
import { parseBlocks, render } from '../../template.js';
import pickerHtml from './avatar-picker.html?raw';

const blocks = parseBlocks(pickerHtml);

/** Verfügbare Avatar-Keys (Rückwärts-Kompatibilität) */
export const AVATARS = AVATAR_ICON_KEYS;

/**
 * Avatar-Picker HTML-String erzeugen
 * @param {string} selectedAvatar Aktuell ausgewählter Avatar-Key
 * @param {string} pickerId ID-Präfix für die Elemente
 */
export function renderAvatarPicker(selectedAvatar = 'star', pickerId = 'avatar-picker') {
  return render(blocks.picker, { selectedAvatar, pickerId, iconLabel });
}

/**
 * Event-Listener für Avatar-Picker aktivieren
 * @param {string} pickerId
 * @param {Function} onChange Wird mit dem gewählten Emoji aufgerufen
 * @returns {Function} Cleanup-Funktion
 */
export function mountAvatarPicker(pickerId, onChange) {
  const container = document.getElementById(pickerId);
  if (!container) return () => {};

  const handler = (e) => {
    const btn = e.target.closest('[data-avatar]');
    if (!btn) return;

    const avatar = btn.dataset.avatar;

    // Auswahl-Status aktualisieren
    container.querySelectorAll('.avatar-option').forEach(el => {
      el.classList.toggle('selected', el.dataset.avatar === avatar);
      el.setAttribute('aria-pressed', String(el.dataset.avatar === avatar));
    });

    onChange(avatar);
  };

  container.addEventListener('click', handler);
  return () => container.removeEventListener('click', handler);
}
