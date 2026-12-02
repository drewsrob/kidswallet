import { test } from 'node:test';
import assert from 'node:assert/strict';
import i18next from 'i18next';

test('loads the selected language on demand and retains language fallbacks and switching', async (t) => {
  const values = new Map<string, string>();
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value); },
    removeItem: (key: string) => { values.delete(key); },
  };
  const globals = {
    localStorage: storage,
    navigator: { languages: ['fr-FR'], language: 'fr-FR' },
    document: { documentElement: { lang: 'de' } },
  };
  for (const [name, value] of Object.entries(globals)) {
    const original = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, { configurable: true, value });
    t.after(() => {
      if (original) Object.defineProperty(globalThis, name, original);
      else Reflect.deleteProperty(globalThis, name);
    });
  }

  const i18n = await import('./i18n.ts');
  assert.equal(i18next.hasResourceBundle('fr', 'translation'), false);
  assert.equal(i18next.hasResourceBundle('es', 'translation'), false);

  await i18n.initializeLanguage();
  assert.equal(i18n.getLanguage(), 'fr');
  assert.equal(i18n.t('navigation.home'), 'Accueil');
  assert.equal(i18n.t('common.back'), 'Back');
  assert.equal(i18next.hasResourceBundle('es', 'translation'), false);

  await Promise.all([i18n.setLanguage('es'), i18n.setLanguage('pt'), i18n.setLanguage('fr')]);
  assert.equal(i18n.getLanguage(), 'fr');
  assert.equal(storage.getItem(i18n.LANGUAGE_STORAGE_KEY), 'fr');

  await i18n.setLanguage(null);
  assert.equal(i18n.getLanguage(), 'fr');
  assert.equal(i18n.isLanguageManual(), false);

  storage.setItem(i18n.LANGUAGE_STORAGE_KEY, 'pt');
  await i18n.reloadLanguage();
  assert.equal(i18n.getLanguage(), 'pt');
  await assert.rejects(i18n.setLanguage('invalid'), /Unsupported language/);
  assert.equal(i18n.getLanguage(), 'pt');
});
