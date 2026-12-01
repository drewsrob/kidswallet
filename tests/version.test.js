import { test } from 'node:test';
import assert from 'node:assert/strict';
import { androidVersionCode, compareVersions, parseVersion, releaseStage } from '../src/js/version.js';

test('parses final versions and the supported pre-release spellings', () => {
  assert.deepEqual(parseVersion('1.2.3'), { major: 1, minor: 2, patch: 3, preRelease: null });
  assert.deepEqual(parseVersion('1.1.0-dev').preRelease, { channel: 'dev', number: 0 });
  assert.deepEqual(parseVersion('1.2.0-rc1').preRelease, { channel: 'rc', number: 1 });
  assert.deepEqual(parseVersion('1.2.0-rc.2').preRelease, { channel: 'rc', number: 2 });
  for (const invalid of ['1.2', '01.0.0', '1.0.0-preview', '1.0.0-beta-1', 'v1.0.0']) {
    assert.throws(() => parseVersion(invalid), /Invalid/, invalid);
  }
});

test('orders numerically and puts pre-releases before their final version', () => {
  const ordered = ['0.9.0', '0.10.0', '0.10.1', '1.0.0-dev', '1.0.0-alpha', '1.0.0-beta', '1.0.0-beta2',
    '1.0.0-rc1', '1.0.0-rc.2', '1.0.0', '1.1.0-dev', '1.1.0', '2.0.0'];
  assert.deepEqual([...ordered].reverse().sort(compareVersions), ordered);
});

test('release stage separates initial development, test builds and stable versions', () => {
  assert.equal(releaseStage('0.10.1'), 'initial-development');
  assert.equal(releaseStage('0.11.0-beta'), 'prerelease');
  assert.equal(releaseStage('1.0.0-rc1'), 'prerelease');
  assert.equal(releaseStage('1.0.0'), 'stable');
});

test('Android versionCode grows with every newer version, including beta to final', () => {
  const ordered = ['0.10.1', '1.0.0-dev', '1.0.0-beta', '1.0.0-rc1', '1.0.0', '1.0.1', '1.1.0', '2.0.0'];
  const codes = ordered.map(androidVersionCode);
  assert.deepEqual([...codes].sort((a, b) => a - b), codes);
  assert.equal(new Set(codes).size, codes.length);
  assert.equal(androidVersionCode('1.2.3'), 1_020_399);
  // Above the previous scheme (major·10000 + minor·100 + patch, last used: 0.13.1 = 1301)
  assert.ok(androidVersionCode('0.1.0') > 1301);
  assert.throws(() => androidVersionCode('1.100.0'), /at most 99/);
  assert.throws(() => androidVersionCode('1.0.0-dev10'), /at most 9/);
});
