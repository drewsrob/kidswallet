import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { collectLicenses, readBuildInfo, readContact } from '../scripts/app-info.mjs';
import { compareVersions } from '../src/js/version.js';

function writeJson(path, data) {
  mkdirSync(join(path, '..'), { recursive: true });
  writeFileSync(path, JSON.stringify(data));
}

test('collectLicenses reads installed versions and license formats of direct dependencies', t => {
  const root = mkdtempSync(join(tmpdir(), 'kw-licenses-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  writeJson(join(root, 'package.json'), {
    dependencies: { zeta: '^1.0.0', '@scope/alpha': '^2.0.0' },
    devDependencies: { legacy: '*', none: '*' },
  });
  writeJson(join(root, 'node_modules', 'zeta', 'package.json'), { version: '1.4.2', license: 'MIT' });
  writeJson(join(root, 'node_modules', '@scope', 'alpha', 'package.json'), { version: '2.1.0', license: { type: 'ISC' } });
  writeJson(join(root, 'node_modules', 'legacy', 'package.json'), { version: '0.1.0', licenses: [{ type: 'MIT' }, { type: 'Apache-2.0' }] });
  writeJson(join(root, 'node_modules', 'none', 'package.json'), { version: '3.0.0' });

  assert.deepEqual(collectLicenses(root), [
    { name: '@scope/alpha', version: '2.1.0', license: 'ISC', scope: 'runtime' },
    { name: 'legacy', version: '0.1.0', license: 'MIT OR Apache-2.0', scope: 'development' },
    { name: 'none', version: '3.0.0', license: null, scope: 'development' },
    { name: 'zeta', version: '1.4.2', license: 'MIT', scope: 'runtime' },
  ]);
});

test('readBuildInfo prefers an explicit build number from the environment', () => {
  assert.deepEqual(readBuildInfo(tmpdir(), { APP_BUILD: '108' }), { build: '108' });
});

test('readContact accepts npm bugs formats and drops unsafe or invalid values', () => {
  assert.deepEqual(readContact({ bugs: 'https://example.org/issues' }), { url: 'https://example.org/issues', email: null });
  assert.deepEqual(readContact({ bugs: { url: 'javascript:alert(1)', email: 'hi@example.org' } }), { url: null, email: 'hi@example.org' });
  assert.deepEqual(readContact({ bugs: { email: 'not an email' } }), { url: null, email: null });
  assert.deepEqual(readContact({}), { url: null, email: null });
});

test('privacy policy review refers to a released version and a valid date', () => {
  const readJson = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
  const { reviewedVersion, reviewedDate } = readJson('../src/data/privacyPolicy.json');
  const { version } = readJson('../package.json');
  const released = readJson('../src/data/releaseNotes.json').map(release => release.version);
  assert.ok(released.includes(reviewedVersion), 'Reviewed version must exist in the release notes');
  assert.ok(compareVersions(reviewedVersion, version) <= 0);
  assert.equal(new Date(`${reviewedDate}T00:00:00Z`).toISOString().slice(0, 10), reviewedDate);
});
