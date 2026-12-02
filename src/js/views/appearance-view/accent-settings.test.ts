import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ACCENT_KEY, ACCENT_PRESETS, loadAccentSettings, saveCustomAccent } from './accent-settings.ts';

function storageFixture(current = ACCENT_PRESETS[0].hex, custom?: string) {
  const values = new Map([[ACCENT_KEY, current]]);
  if (custom !== undefined) values.set('kidswallet-custom-accent', custom);
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value); },
    removeItem: (key: string) => { values.delete(key); },
  };
  return { values, storage };
}

test('a previously saved non-preset accent becomes the reusable custom slot', () => {
  const { storage } = storageFixture('#123456');
  assert.deepEqual(loadAccentSettings(storage), { current: '#123456', custom: '#123456' });
  storage.setItem(ACCENT_KEY, ACCENT_PRESETS[0].hex);
  assert.deepEqual(loadAccentSettings(storage), { current: ACCENT_PRESETS[0].hex, custom: '#123456' });
});

test('saving replaces one custom slot and a subsequent preset selection preserves it', () => {
  const { storage, values } = storageFixture();
  assert.equal(loadAccentSettings(storage).custom, null);
  saveCustomAccent('#abc', storage);
  assert.deepEqual(loadAccentSettings(storage), { current: '#aabbcc', custom: '#aabbcc' });
  saveCustomAccent('#654321', storage);
  storage.setItem(ACCENT_KEY, ACCENT_PRESETS[1].hex);
  assert.deepEqual(loadAccentSettings(storage), { current: ACCENT_PRESETS[1].hex, custom: '#654321' });
  assert.equal(values.size, 2);
});

test('a failed save leaves the active color and previous custom slot unchanged', () => {
  for (const custom of [undefined, '#123456']) {
    const { storage } = storageFixture(ACCENT_PRESETS[0].hex, custom);
    const error = new Error('Storage unavailable');
    const failingStorage = {
      ...storage,
      setItem(key: string, value: string) {
        if (key === ACCENT_KEY) throw error;
        storage.setItem(key, value);
      },
    };
    assert.throws(() => saveCustomAccent('#abcdef', failingStorage), error);
    assert.deepEqual(loadAccentSettings(storage), { current: ACCENT_PRESETS[0].hex, custom: custom ?? null });
  }
});

test('invalid input and a failure writing the custom slot cannot change the active accent', () => {
  const { storage } = storageFixture(ACCENT_PRESETS[0].hex, '#123456');
  assert.throws(() => saveCustomAccent('#invalid', storage), /Unsupported opaque CSS color/);
  const error = new Error('Storage full');
  assert.throws(() => saveCustomAccent('#abcdef', {
    ...storage,
    setItem() { throw error; },
  }), error);
  assert.deepEqual(loadAccentSettings(storage), { current: ACCENT_PRESETS[0].hex, custom: '#123456' });
});
