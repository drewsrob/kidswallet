// motion.ts – Reduzierte Bewegung „System“, „An“ oder „Aus“ (gespeichert in localStorage)
//
// Der wirksame Zustand steht als data-motion="reduce" auf <html>; alle CSS-Regeln für
// reduzierte Bewegung hängen an diesem Attribut. Bei „System“ folgt es live
// @media (prefers-reduced-motion: reduce), „An“ und „Aus“ gelten unabhängig vom Gerät.

const MOTION_KEY = 'kidswallet-motion';
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

export type MotionPreference = 'system' | 'on' | 'off';

export const MOTION_PREFERENCES: MotionPreference[] = ['system', 'on', 'off'];

function isMotionPreference(value: unknown): value is MotionPreference {
  return MOTION_PREFERENCES.some(preference => preference === value);
}

/** Gespeicherte Auswahl – ohne gültigen Eintrag gilt „system“ */
export function getMotionPreference(): MotionPreference {
  const stored = localStorage.getItem(MOTION_KEY);
  return isMotionPreference(stored) ? stored : 'system';
}

function systemPrefersReducedMotion(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function isReduced(preference: string): boolean {
  return preference === 'on' || (preference === 'system' && systemPrefersReducedMotion());
}

/** Ob Bewegung aktuell reduziert werden soll (Auswahl, sonst Geräteeinstellung) */
export function prefersReducedMotion(): boolean {
  return isReduced(getMotionPreference());
}

export function applyMotionPreference(preference: string): void {
  const root = document.documentElement;
  if (isReduced(preference)) root.setAttribute('data-motion', 'reduce');
  else root.removeAttribute('data-motion');
}

export function setMotionPreference(preference: string): void {
  if (!isMotionPreference(preference)) throw new Error(`Unbekannte Bewegungs-Einstellung: ${preference}`);
  applyMotionPreference(preference);
  localStorage.setItem(MOTION_KEY, preference);
}

let systemListenerAttached = false;

/** Beim Start anwenden und bei „System“ Änderungen der Geräteeinstellung folgen */
export function restoreMotion(): void {
  applyMotionPreference(getMotionPreference());
  if (systemListenerAttached || typeof window.matchMedia !== 'function') return;
  systemListenerAttached = true;
  window.matchMedia(REDUCED_MOTION_QUERY).addEventListener?.('change', () => {
    if (getMotionPreference() === 'system') applyMotionPreference('system');
  });
}
