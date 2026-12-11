import { test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import { restoreTheme, setThemePreferenceWithTransition } from './theme.ts';

function browserFixture(
  t: TestContext,
  options: { supported?: boolean; reducedMotion?: boolean; saveError?: Error; startError?: Error } = {},
) {
  const attributes = new Map<string, string>();
  const properties = new Map<string, string>();
  const classes = new Set<string>();
  const values = new Map<string, string>();
  const pending: Array<() => void> = [];
  const root = {
    setAttribute: (name: string, value: string) => { attributes.set(name, value); },
    removeAttribute: (name: string) => { attributes.delete(name); },
    style: {
      setProperty: (name: string, value: string) => { properties.set(name, value); },
      removeProperty: (name: string) => { properties.delete(name); },
    },
    classList: {
      add: (name: string) => { classes.add(name); },
      remove: (name: string) => { classes.delete(name); },
    },
  };
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      if (options.saveError) throw options.saveError;
      values.set(key, value);
    },
  };
  const startViewTransition = (update: () => void) => {
    if (options.startError) throw options.startError;
    let run: () => void = () => {};
    const done = new Promise<void>((resolve, reject) => {
      run = () => {
        try {
          update();
          resolve();
        } catch (error) {
          reject(error);
        }
      };
    });
    pending.push(run);
    return {
      ready: Promise.resolve(),
      updateCallbackDone: done,
      finished: done,
      skipTransition() {},
    };
  };

  const originals = new Map(
    ['document', 'window', 'localStorage'].map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]),
  );
  t.after(() => {
    for (const [key, descriptor] of originals) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else Reflect.deleteProperty(globalThis, key);
    }
  });
  Object.defineProperty(globalThis, 'document', {
    configurable: true,
    value: { documentElement: root, ...(options.supported ? { startViewTransition } : {}) },
  });
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: { matchMedia: () => ({ matches: options.reducedMotion === true }) },
  });
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: storage });

  return { attributes, properties, classes, values, pending };
}

test('unsupported View Transitions apply and save the selected theme immediately', async (t) => {
  const browser = browserFixture(t);
  await setThemePreferenceWithTransition('dark', { x: 10, y: 20 });
  assert.equal(browser.attributes.get('data-theme'), 'dark');
  assert.equal(browser.values.get('kidswallet-theme'), 'dark');
  await setThemePreferenceWithTransition('system', { x: 10, y: 20 });
  assert.equal(browser.attributes.has('data-theme'), false);
  assert.equal(browser.values.get('kidswallet-theme'), 'system');
  assert.equal(browser.classes.has('theme-transition'), false);
});

test('reduced motion never starts a View Transition', async (t) => {
  const browser = browserFixture(t, { supported: true, reducedMotion: true });
  await setThemePreferenceWithTransition('dark', { x: 10, y: 20 });
  assert.equal(browser.attributes.get('data-theme'), 'dark');
  assert.equal(browser.values.get('kidswallet-theme'), 'dark');
  assert.equal(browser.pending.length, 0);
});

test('the app setting "on" skips the View Transition even without a device preference', async (t) => {
  const browser = browserFixture(t, { supported: true });
  browser.values.set('kidswallet-motion', 'on');
  await setThemePreferenceWithTransition('dark', { x: 10, y: 20 });
  assert.equal(browser.attributes.get('data-theme'), 'dark');
  assert.equal(browser.pending.length, 0);
});

test('startup restoration never starts a View Transition', (t) => {
  const browser = browserFixture(t, { supported: true });
  browser.values.set('kidswallet-theme', 'dark');
  restoreTheme();
  assert.equal(browser.attributes.get('data-theme'), 'dark');
  assert.equal(browser.pending.length, 0);
});

test('an animated theme change uses the selected origin and clears temporary styles', async (t) => {
  const browser = browserFixture(t, { supported: true });
  const result = setThemePreferenceWithTransition('dark', { x: 123, y: 45 });
  assert.equal(browser.classes.has('theme-transition'), true);
  assert.equal(browser.properties.get('--theme-transition-x'), '123px');
  assert.equal(browser.properties.get('--theme-transition-y'), '45px');
  assert.equal(browser.attributes.has('data-theme'), false);
  browser.pending[0]();
  await result;
  assert.equal(browser.attributes.get('data-theme'), 'dark');
  assert.equal(browser.values.get('kidswallet-theme'), 'dark');
  assert.equal(browser.classes.has('theme-transition'), false);
  assert.equal(browser.properties.size, 0);
});

test('rapid theme changes retain the latest selection even if an older update runs late', async (t) => {
  const browser = browserFixture(t, { supported: true });
  const first = setThemePreferenceWithTransition('dark', { x: 1, y: 2 });
  const second = setThemePreferenceWithTransition('light', { x: 3, y: 4 });
  browser.pending[1]();
  await second;
  browser.pending[0]();
  await first;
  assert.equal(browser.attributes.get('data-theme'), 'light');
  assert.equal(browser.values.get('kidswallet-theme'), 'light');
  assert.equal(browser.classes.has('theme-transition'), false);
});

test('switching to reduced motion while a transition is pending keeps the latest selection', async (t) => {
  const options = { supported: true, reducedMotion: false };
  const browser = browserFixture(t, options);
  const first = setThemePreferenceWithTransition('dark', { x: 1, y: 2 });
  options.reducedMotion = true;
  await setThemePreferenceWithTransition('light', { x: 3, y: 4 });
  browser.pending[0]();
  await first;
  assert.equal(browser.attributes.get('data-theme'), 'light');
  assert.equal(browser.values.get('kidswallet-theme'), 'light');
  assert.equal(browser.classes.has('theme-transition'), false);
});

test('a storage error remains visible to the caller after applying the selected theme', async (t) => {
  const error = new Error('Storage denied');
  const browser = browserFixture(t, { supported: true, saveError: error });
  const result = setThemePreferenceWithTransition('dark', { x: 10, y: 20 });
  const rejection = assert.rejects(result, error);
  browser.pending[0]();
  await rejection;
  assert.equal(browser.attributes.get('data-theme'), 'dark');
  assert.equal(browser.classes.has('theme-transition'), false);
});

test('a failed animation start is reported and the theme is still applied', async (t) => {
  const error = new Error('Transition unavailable');
  const browser = browserFixture(t, { supported: true, startError: error });
  const warn = t.mock.method(console, 'warn', () => {});
  await setThemePreferenceWithTransition('dark', { x: 10, y: 20 });
  assert.equal(browser.attributes.get('data-theme'), 'dark');
  assert.equal(browser.values.get('kidswallet-theme'), 'dark');
  assert.equal(browser.classes.has('theme-transition'), false);
  assert.equal(browser.properties.size, 0);
  assert.equal(warn.mock.calls.length, 1);
});
