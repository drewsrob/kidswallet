import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CURRENT_SCHEMA_VERSION, MigrationError, migrateToLatest } from './index.ts';
import type { Migration, MigrationData } from './index.ts';

const expectReason = (action: () => unknown, reason: string) =>
  assert.throws(action, (error: unknown) => error instanceof MigrationError && error.reason === reason);

test('data without schemaVersion is treated as schema 1 and migrated on a copy', () => {
  const legacy = { children: [{ id: 'a', name: 'Mila' }], settings: { currency: 'CHF' } };
  const snapshot = structuredClone(legacy);
  const result = migrateToLatest<MigrationData>(legacy);
  assert.deepEqual([result.fromVersion, result.toVersion, result.migrated], [1, CURRENT_SCHEMA_VERSION, true]);
  assert.deepEqual(result.data, {
    children: [{ id: 'a', name: 'Mila' }], allowances: [], transactions: [], goals: [], obligations: [],
    settings: { currency: 'CHF', adminPinHash: null }, schemaVersion: 2,
  });
  assert.deepEqual(legacy, snapshot);
});

test('current data is returned unchanged', () => {
  const data = { schemaVersion: CURRENT_SCHEMA_VERSION, children: [] };
  const result = migrateToLatest(data);
  assert.equal(result.data, data);
  assert.equal(result.migrated, false);
});

test('the runner applies every step in order up to the target version', () => {
  const step = (to: number): Migration => data => ({ ...data, steps: [...(data.steps as number[] ?? []), to], schemaVersion: to });
  const result = migrateToLatest<MigrationData>({ schemaVersion: 2 }, {
    migrations: { 1: step(2), 2: step(3), 3: step(4) }, targetVersion: 4,
  });
  assert.deepEqual(result.data, { schemaVersion: 4, steps: [3, 4] });
});

test('newer, invalid, incomplete or failing chains are rejected without touching the input', () => {
  expectReason(() => migrateToLatest({ schemaVersion: CURRENT_SCHEMA_VERSION + 1 }), 'tooNew');
  for (const invalid of [null, [], { schemaVersion: 0 }, { schemaVersion: '1' }]) {
    expectReason(() => migrateToLatest(invalid), 'invalid');
  }
  expectReason(() => migrateToLatest({}, { migrations: {}, targetVersion: 2 }), 'missing');
  const input = { children: 'kaputt' };
  expectReason(() => migrateToLatest(input), 'failed');
  assert.deepEqual(input, { children: 'kaputt' });
  // Eine Migration muss genau eine Version weiter führen
  expectReason(() => migrateToLatest({}, { migrations: { 1: data => ({ ...data, schemaVersion: 3 }) }, targetVersion: 3 }), 'failed');
});
