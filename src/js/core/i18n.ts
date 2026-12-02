// i18n.ts – Internationalisierung auf Basis von i18next
//
// Alle sichtbaren Texte liegen in src/i18n/<sprache>.json; Deutsch ist die Referenz.
// Verwendung: t('wallet.income'), t('goal.count', { count: 2 }), t('help.wallet.paragraphs', { returnObjects: true })
// Statisches HTML: data-i18n="key" (Textinhalt), data-i18n-attr="aria-label:key;title:key2"

import i18next from 'i18next';
import type { TOptions } from 'i18next';
import de from '../../i18n/de.json' with { type: 'json' };
import en from '../../i18n/en.json' with { type: 'json' };

export const LANGUAGE_STORAGE_KEY = 'kidswallet-language';
export const REFERENCE_LANGUAGE = 'de';
export const FALLBACK_LANGUAGE = 'en';

/** Unterstützte Sprachen mit Eigenbezeichnung (Endonym) und Standard-Locale für Formatierungen */
export const SUPPORTED_LANGUAGES = [
  { code: 'de', label: 'Deutsch', locale: 'de-DE' },
  { code: 'en', label: 'English', locale: 'en-GB' },
  { code: 'fr', label: 'Français', locale: 'fr-FR' },
  { code: 'es', label: 'Español', locale: 'es-ES' },
  { code: 'pt', label: 'Português', locale: 'pt-PT' },
];

const RESOURCES = { de, en };
// Die Sprachmodule importieren JSON statisch, damit Vite und die Node-Tests dieselben Daten laden.
const LANGUAGE_LOADERS: Record<string, (() => Promise<{ default: object }>) | undefined> = {
  fr: () => import('../../i18n/fr.ts'),
  es: () => import('../../i18n/es.ts'),
  pt: () => import('../../i18n/pt.ts'),
};
const isSupported = (code: string | null | undefined): boolean => SUPPORTED_LANGUAGES.some(l => l.code === code);
const baseCode = (tag: string | null | undefined): string => String(tag || '').toLowerCase().split(/[-_]/)[0];

/** Optionen bzw. Interpolationswerte für t() */
export type TranslateOptions = Record<string, unknown>;

function storedLanguage(): string | null {
  try {
    const code = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return isSupported(code) ? code : null;
  } catch {
    return null;
  }
}

/** Gerätesprache → unterstützte Sprache, sonst Englisch */
export function detectDeviceLanguage(): string {
  const tags: readonly string[] = (typeof navigator !== 'undefined' && (navigator.languages?.length ? navigator.languages : [navigator.language])) || [];
  for (const tag of tags) {
    const code = baseCode(tag);
    if (isSupported(code)) return code;
  }
  return FALLBACK_LANGUAGE;
}

const missingReported = new Set<string>();
const initialLanguage = storedLanguage() || detectDeviceLanguage();

i18next.init({
  resources: Object.fromEntries(Object.entries(RESOURCES).map(([code, translation]) => [code, { translation }])),
  lng: initialLanguage,
  fallbackLng: [FALLBACK_LANGUAGE, REFERENCE_LANGUAGE],
  supportedLngs: SUPPORTED_LANGUAGES.map(l => l.code),
  initAsync: false,
  interpolation: { escapeValue: false },
  returnNull: false,
  saveMissing: import.meta.env?.DEV ?? false,
  missingKeyHandler: (lngs, _ns, key) => {
    const id = `${lngs.join(',')}:${key}`;
    if (missingReported.has(id)) return;
    missingReported.add(id);
    console.warn(`Missing translation:\n${key} (${lngs.join(', ')})`);
  },
});

document.documentElement.lang = i18next.language;

async function ensureLanguage(code: string): Promise<void> {
  if (i18next.hasResourceBundle(code, 'translation')) return;
  const load = LANGUAGE_LOADERS[code];
  if (!load) throw new Error(`Missing language resource: ${code}`);
  const { default: translation } = await load();
  i18next.addResourceBundle(code, 'translation', translation);
}

/** Die Gerätesprache bzw. gespeicherte Sprache vor dem ersten Rendern laden. */
export async function initializeLanguage(): Promise<void> {
  await ensureLanguage(initialLanguage);
  if (i18next.resolvedLanguage !== initialLanguage) await i18next.changeLanguage(initialLanguage);
}

/**
 * Text zum Schlüssel in der aktuellen Sprache.
 * Mit `{ returnObjects: true }` liefert t() die rohe Struktur (z. B. ein Array), Typ über `T` angeben.
 */
export const t = ((key: string, options?: TranslateOptions) => i18next.t(key, options as TOptions)) as {
  <T = unknown>(key: string, options: TranslateOptions & { returnObjects: true }): T;
  (key: string, options?: TranslateOptions): string;
};

/** Prüft, ob ein Schlüssel existiert (z. B. für Altdaten-Zuordnungen) */
export const hasKey = (key: string): boolean => i18next.exists(key);

export function getLanguage(): string {
  return isSupported(i18next.resolvedLanguage) ? i18next.resolvedLanguage! : FALLBACK_LANGUAGE;
}

/** Locale für Intl-Formatierungen; regionale Gerätevariante bleibt erhalten (z. B. de-AT, pt-BR) */
export function getLocale(): string {
  const code = getLanguage();
  const device = typeof navigator !== 'undefined' ? navigator.language : '';
  if (device && baseCode(device) === code) return device;
  return SUPPORTED_LANGUAGES.find(l => l.code === code)!.locale;
}

/** true, wenn die Sprache manuell gewählt wurde (überschreibt die Gerätesprache) */
export function isLanguageManual(): boolean {
  return storedLanguage() !== null;
}

let languageChangeQueue = Promise.resolve();

function enqueueLanguageChange(change: () => Promise<void>): Promise<void> {
  // Ein fehlgeschlagener Ladevorgang darf spätere Sprachwechsel nicht blockieren.
  const next = languageChangeQueue.then(change, change);
  languageChangeQueue = next;
  return next;
}

/**
 * Sprache wechseln und dauerhaft speichern.
 * @param code  Sprachcode oder null für „wie Gerät“
 */
export async function setLanguage(code: string | null): Promise<void> {
  if (code && !isSupported(code)) throw new Error(`Unsupported language: ${code}`);
  await enqueueLanguageChange(async () => {
    const language = code || detectDeviceLanguage();
    await ensureLanguage(language);
    try {
      if (code) localStorage.setItem(LANGUAGE_STORAGE_KEY, code);
      else localStorage.removeItem(LANGUAGE_STORAGE_KEY);
    } catch { /* Speicher nicht verfügbar – Sprache gilt nur für diese Sitzung */ }
    await i18next.changeLanguage(language);
  });
}

/** Gespeicherte Sprache erneut anwenden (z. B. nach dem Wiederherstellen eines Backups) */
export function reloadLanguage() {
  return enqueueLanguageChange(async () => {
    const language = storedLanguage() || detectDeviceLanguage();
    await ensureLanguage(language);
    await i18next.changeLanguage(language);
  });
}

/** Callback bei Sprachwechsel; liefert eine Abmeldefunktion */
export function onLanguageChange(callback: (lng: string) => void): () => void {
  i18next.on('languageChanged', callback);
  return () => i18next.off('languageChanged', callback);
}

i18next.on('languageChanged', (lng) => { document.documentElement.lang = lng; });

/** Statisches Markup mit data-i18n / data-i18n-attr übersetzen */
export function translateDom(root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>('[data-i18n]').forEach(el => {
    el.textContent = t(el.dataset.i18n!);
  });
  root.querySelectorAll<HTMLElement>('[data-i18n-attr]').forEach(el => {
    el.dataset.i18nAttr!.split(';').forEach(pair => {
      const [attr, key] = pair.split(':').map(s => s.trim());
      if (attr && key) el.setAttribute(attr, t(key));
    });
  });
}
