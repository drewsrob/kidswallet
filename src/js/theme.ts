// theme.ts – Farbschema „System“, „Hell“ oder „Dunkel“ (gespeichert in localStorage)
//
// Die Darstellung selbst erfolgt rein per CSS: data-theme="light" / "dark" erzwingt ein Schema,
// ohne Attribut folgt die App über @media (prefers-color-scheme) live dem Betriebssystem.
// JavaScript speichert nur die Auswahl und setzt das Attribut.

const THEME_KEY = 'kidswallet-theme';

export type ThemePreference = 'system' | 'light' | 'dark';

export const THEME_PREFERENCES: ThemePreference[] = ['system', 'light', 'dark'];

/** Gespeicherte Auswahl – ohne gültigen Eintrag gilt „system“ */
export function getThemePreference(): ThemePreference {
  const stored = localStorage.getItem(THEME_KEY);
  return THEME_PREFERENCES.includes(stored as ThemePreference) ? stored as ThemePreference : 'system';
}

export function applyThemePreference(preference: string): void {
  const root = document.documentElement;
  if (preference === 'light' || preference === 'dark') root.setAttribute('data-theme', preference);
  else root.removeAttribute('data-theme');
}

export function setThemePreference(preference: string): void {
  if (!THEME_PREFERENCES.includes(preference as ThemePreference)) throw new Error(`Unbekanntes Farbschema: ${preference}`);
  applyThemePreference(preference);
  localStorage.setItem(THEME_KEY, preference);
}

export function restoreTheme(): void {
  applyThemePreference(getThemePreference());
}
