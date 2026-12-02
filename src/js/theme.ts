// theme.ts – Farbschema „System“, „Hell“ oder „Dunkel“ (gespeichert in localStorage)
//
// Die Darstellung selbst erfolgt rein per CSS: data-theme="light" / "dark" erzwingt ein Schema,
// ohne Attribut folgt die App über @media (prefers-color-scheme) live dem Betriebssystem.
// JavaScript speichert die Auswahl und animiert nur den bewussten Wechsel in der Ansicht.

const THEME_KEY = 'kidswallet-theme';

export type ThemePreference = 'system' | 'light' | 'dark';

export const THEME_PREFERENCES: ThemePreference[] = ['system', 'light', 'dark'];

function assertThemePreference(preference: string): asserts preference is ThemePreference {
  if (!THEME_PREFERENCES.some(value => value === preference)) throw new Error(`Unbekanntes Farbschema: ${preference}`);
}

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
  assertThemePreference(preference);
  applyThemePreference(preference);
  localStorage.setItem(THEME_KEY, preference);
}

let activeTransition: ViewTransition | undefined;
let themeChangeId = 0;

function clearTransitionStyles(): void {
  const root = document.documentElement;
  root.classList.remove('theme-transition');
  root.style.removeProperty('--theme-transition-x');
  root.style.removeProperty('--theme-transition-y');
}

export async function setThemePreferenceWithTransition(
  preference: string,
  origin: { x: number; y: number },
): Promise<void> {
  assertThemePreference(preference);
  const changeId = ++themeChangeId;
  const updateTheme = () => {
    if (changeId === themeChangeId) setThemePreference(preference);
  };

  if (typeof document.startViewTransition !== 'function' ||
      typeof window.matchMedia !== 'function' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    activeTransition?.skipTransition();
    activeTransition = undefined;
    clearTransitionStyles();
    updateTheme();
    return;
  }

  const root = document.documentElement;
  root.style.setProperty('--theme-transition-x', `${origin.x}px`);
  root.style.setProperty('--theme-transition-y', `${origin.y}px`);
  root.classList.add('theme-transition');

  let transition: ViewTransition;
  try {
    transition = document.startViewTransition(updateTheme);
  } catch (error) {
    console.warn('Theme-Animation konnte nicht gestartet werden:', error);
    activeTransition?.skipTransition();
    activeTransition = undefined;
    clearTransitionStyles();
    updateTheme();
    return;
  }
  activeTransition = transition;

  const ready = transition.ready.catch((error: unknown) => {
    if (!(error instanceof DOMException && error.name === 'AbortError')) {
      console.warn('Theme-Animation konnte nicht angezeigt werden:', error);
    }
  });
  try {
    await Promise.all([ready, transition.updateCallbackDone, transition.finished]);
  } finally {
    if (activeTransition === transition) {
      activeTransition = undefined;
      clearTransitionStyles();
    }
  }
}

export function restoreTheme(): void {
  applyThemePreference(getThemePreference());
}
