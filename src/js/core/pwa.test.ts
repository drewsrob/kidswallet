import { test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import { registerPwa } from './pwa.ts';

function browserFixture(t: TestContext, controlled = true) {
  const serviceWorker = Object.assign(new EventTarget(), {
    controller: controlled ? {} : null,
    register: async (_url: string, _options: RegistrationOptions) => ({ update }),
  });
  let updateError: Error | undefined;
  const update = t.mock.fn(async () => { if (updateError) throw updateError; });
  const register = t.mock.method(serviceWorker, 'register');
  const document = Object.assign(new EventTarget(), { visibilityState: 'visible' });
  const reload = t.mock.fn();
  let interval: (() => void) | undefined;
  const window = Object.assign(new EventTarget(), {
    location: { reload },
    setInterval: (callback: () => void, delay: number) => {
      assert.equal(delay, 60 * 60 * 1000);
      interval = callback;
    },
  });
  const navigator = { serviceWorker, onLine: true };
  for (const [name, value] of Object.entries({ navigator, window, document })) {
    const original = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, { configurable: true, value });
    t.after(() => {
      if (original) Object.defineProperty(globalThis, name, original);
      else Reflect.deleteProperty(globalThis, name);
    });
  }
  const errors = t.mock.method(console, 'error', () => {});
  return {
    serviceWorker, navigator, document, window, reload, register, update, errors,
    tick: () => { assert.ok(interval); interval(); },
    failUpdate: (error?: Error) => { updateError = error; },
  };
}

const settle = () => new Promise<void>(resolve => setImmediate(resolve));

test('registers in the Pages scope without HTTP cache and reloads an existing app only once', async (t) => {
  const browser = browserFixture(t);
  await registerPwa('/kidswallet/');
  assert.deepEqual(browser.register.mock.calls[0].arguments, [
    '/kidswallet/sw.js', { scope: '/kidswallet/', updateViaCache: 'none' },
  ]);
  assert.equal(browser.update.mock.callCount(), 1);
  browser.serviceWorker.dispatchEvent(new Event('controllerchange'));
  browser.serviceWorker.dispatchEvent(new Event('controllerchange'));
  assert.equal(browser.reload.mock.callCount(), 1);
});

test('first installation does not reload, but a subsequent worker update does', async (t) => {
  const browser = browserFixture(t, false);
  await registerPwa('/kidswallet/');
  browser.serviceWorker.dispatchEvent(new Event('controllerchange'));
  assert.equal(browser.reload.mock.callCount(), 0);
  browser.serviceWorker.dispatchEvent(new Event('controllerchange'));
  assert.equal(browser.reload.mock.callCount(), 1);
});

test('checks on return, reconnection and hourly, skips hidden/offline clients and coalesces checks', async (t) => {
  const browser = browserFixture(t);
  await registerPwa('/kidswallet/');
  browser.window.dispatchEvent(new Event('focus'));
  browser.document.dispatchEvent(new Event('visibilitychange'));
  assert.equal(browser.update.mock.callCount(), 2);
  await settle();
  browser.navigator.onLine = false;
  browser.tick();
  browser.window.dispatchEvent(new Event('focus'));
  assert.equal(browser.update.mock.callCount(), 2);
  browser.navigator.onLine = true;
  browser.document.visibilityState = 'hidden';
  browser.tick();
  assert.equal(browser.update.mock.callCount(), 2);
  browser.document.visibilityState = 'visible';
  browser.document.dispatchEvent(new Event('visibilitychange'));
  await settle();
  browser.window.dispatchEvent(new Event('online'));
  await settle();
  browser.tick();
  await settle();
  assert.equal(browser.update.mock.callCount(), 5);
});

test('failed update checks are reported and can recover on the next focus', async (t) => {
  const browser = browserFixture(t);
  const error = new Error('Network failed');
  browser.failUpdate(error);
  await registerPwa('/kidswallet/');
  assert.equal(browser.errors.mock.calls[0].arguments[1], error);
  browser.failUpdate();
  browser.window.dispatchEvent(new Event('focus'));
  await settle();
  assert.equal(browser.update.mock.callCount(), 2);
  assert.equal(browser.reload.mock.callCount(), 0);
});

test('registration failures are reported without reloading the application', async (t) => {
  const browser = browserFixture(t);
  const error = new Error('Registration denied');
  browser.register.mock.mockImplementation(async () => { throw error; });
  await registerPwa('/kidswallet/');
  assert.equal(browser.errors.mock.calls[0].arguments[1], error);
  assert.equal(browser.reload.mock.callCount(), 0);
});
