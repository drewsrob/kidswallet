import { test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import { prefersReducedMotion, restoreMotion, setMotionPreference } from './motion.ts';

function browserFixture(t: TestContext, options: { systemReduced?: boolean } = {}) {
  const attributes = new Map<string, string>();
  const values = new Map<string, string>();
  const listeners: Array<() => void> = [];
  const media = {
    matches: options.systemReduced === true,
    addEventListener: (_type: string, listener: () => void) => { listeners.push(listener); },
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
    value: {
      documentElement: {
        setAttribute: (name: string, value: string) => { attributes.set(name, value); },
        removeAttribute: (name: string) => { attributes.delete(name); },
      },
    },
  });
  Object.defineProperty(globalThis, 'window', { configurable: true, value: { matchMedia: () => media } });
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => { values.set(key, value); },
    },
  });

  const setSystemReduced = (reduced: boolean) => {
    media.matches = reduced;
    listeners.forEach(listener => listener());
  };
  return { attributes, values, setSystemReduced };
}

test('"off" shows animations even if the device reduces motion', (t) => {
  const browser = browserFixture(t, { systemReduced: true });
  setMotionPreference('off');
  assert.equal(browser.attributes.has('data-motion'), false);
  assert.equal(prefersReducedMotion(), false);
  assert.equal(browser.values.get('kidswallet-motion'), 'off');
});

test('"on" reduces motion even if the device does not', (t) => {
  const browser = browserFixture(t);
  setMotionPreference('on');
  assert.equal(browser.attributes.get('data-motion'), 'reduce');
  assert.equal(prefersReducedMotion(), true);
});

test('"system" follows live changes of the device setting', (t) => {
  const browser = browserFixture(t);
  restoreMotion();
  assert.equal(browser.attributes.has('data-motion'), false);
  browser.setSystemReduced(true);
  assert.equal(browser.attributes.get('data-motion'), 'reduce');

  setMotionPreference('off');
  browser.setSystemReduced(true);
  assert.equal(browser.attributes.has('data-motion'), false);
});

test('unknown preferences are rejected and stored garbage falls back to "system"', (t) => {
  const browser = browserFixture(t, { systemReduced: true });
  assert.throws(() => setMotionPreference('fast'));
  browser.values.set('kidswallet-motion', 'fast');
  restoreMotion();
  assert.equal(browser.attributes.get('data-motion'), 'reduce');
});
