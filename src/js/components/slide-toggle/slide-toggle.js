// components/slide-toggle/slide-toggle.js – Ein/Aus-Schalter für boolesche Einstellungen

import './slide-toggle.css';

/**
 * Erstellt einen visuellen Slide-Toggle für boolesche Einstellungen.
 * @param {Object} opts
 * @param {string} opts.id – HTML-ID des Toggles
 * @param {string} opts.label – Beschriftung für Screenreader
 * @param {boolean} opts.checked – Initialer Zustand
 * @param {boolean} [opts.disabled] – Deaktiviert?
 * @returns {string} HTML
 */
export function renderSlideToggle({ id, label, checked, disabled = false }) {
  return /* html */`
    <div class="slide-toggle" id="${id}">
      <input class="slide-toggle__input" type="checkbox" ${checked ? 'checked' : ''}${disabled ? ' disabled' : ''} aria-label="${label}">
      <div class="slide-toggle__track" aria-hidden="true"></div>
      <div class="slide-toggle__thumb" aria-hidden="true"></div>
    </div>`;
}

/**
 * Verbindet einen Slide-Toggle mit einer Callback-Funktion.
 * onChange wird nur bei einer echten Änderung aufgerufen.
 * @param {HTMLElement} el – Die .slide-toggle DIV
 * @param {(checked: boolean) => void} onChange
 * @returns {() => void} Aufräumfunktion
 */
export function bindSlideToggle(el, onChange) {
  const input = el.querySelector('.slide-toggle__input');
  if (!input) return () => {};

  const handler = () => {
    onChange(input.checked);
  };

  input.addEventListener('change', handler);
  return () => input.removeEventListener('change', handler);
}

/**
 * Setzt den checked-Zustand eines Slide-Toggles programmatisch.
 * @param {HTMLElement} el – Die .slide-toggle DIV
 * @param {boolean} checked
 */
export function setSlideToggleState(el, checked) {
  const input = el.querySelector('.slide-toggle__input');
  if (input) {
    input.checked = checked;
  }
}
