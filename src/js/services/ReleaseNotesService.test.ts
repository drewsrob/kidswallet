import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkForReleaseUpdate, LAST_SEEN_VERSION_KEY, releaseChanges, releaseHeadline, sortReleases } from './ReleaseNotesService.ts';
import type { Release, ReleaseNotesStorage } from './ReleaseNotesService.ts';
import { compareVersions, parseVersion } from '../core/version.ts';

const notes: Release[] = [
  { version: '1.0.0', date: '2026-11-29', changes: ['First release'] },
  { version: '1.1.0', date: '2026-11-30', changes: ['New features'] },
];

function memoryStorage(): ReleaseNotesStorage {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, String(value)); },
  };
}

test('first start waits for confirmation; repeat starts skip it, updates show it again', async () => {
  const storage = memoryStorage();
  const shown: string[] = [];
  const open = async (release: Release, acknowledge: () => void) => {
    shown.push(release.version);
    assert.notEqual(storage.getItem(LAST_SEEN_VERSION_KEY), release.version);
    acknowledge();
  };
  const run = (version: string) => checkForReleaseUpdate({ version, releases: notes, storage, open });
  await run('1.0.0');
  await run('1.0.0');
  await run('1.1.0');
  await run('1.1.0');
  assert.deepEqual(shown, ['1.0.0', '1.1.0']);
  assert.equal(storage.getItem(LAST_SEEN_VERSION_KEY), '1.1.0');
});

test('dismissal without acknowledgement does not mark the version as seen', async () => {
  const storage = memoryStorage();
  let shown = 0;
  const run = () => checkForReleaseUpdate({
    version: '1.1.0', releases: notes, storage,
    open: async () => { shown++; },
  });
  await run();
  assert.equal(storage.getItem(LAST_SEEN_VERSION_KEY), null);
  await run();
  assert.equal(shown, 2);
});

test('storage errors propagate instead of pretending the confirmation succeeded', async () => {
  const error = new Error('Storage denied');
  const options = { version: '1.1.0', releases: notes,   open: async (_release: Release, acknowledge: () => void) => acknowledge() };
  await assert.rejects(checkForReleaseUpdate({
      // Absichtlich unvollständiger Speicher: getItem wirft, setItem wird nie erreicht
      ...options, storage: { getItem() { throw error; } } as unknown as ReleaseNotesStorage,
  }), error);
  await assert.rejects(checkForReleaseUpdate({
    ...options, storage: { getItem: () => null, setItem() { throw error; } },
  }), error);
});

test('a version without release notes is an explicit error and remains unseen', async () => {
  const storage = memoryStorage();
  await assert.rejects(checkForReleaseUpdate({
    version: '2.0.0', releases: notes, storage,
    open: () => assert.fail('Must not show unrelated notes'),
  }), /Missing release notes.*2\.0\.0/);
  assert.equal(storage.getItem(LAST_SEEN_VERSION_KEY), null);
});

test('pre-release builds without their own notes skip the What\'s New sheet', async () => {
  const storage = memoryStorage();
  await checkForReleaseUpdate({
    version: '1.2.0-beta', releases: notes, storage,
    open: () => assert.fail('Must not show unrelated notes'),
  });
  assert.equal(storage.getItem(LAST_SEEN_VERSION_KEY), null);
});

test('archive sorts newest dates first and version numbers numerically for the same date', () => {
  const releases = [
    notes[0],
    { ...notes[1], version: '1.9.0' },
    { ...notes[1], version: '1.10.0' },
    { ...notes[1], version: '1.10.0-rc1' },
  ];
  assert.deepEqual(sortReleases(releases).map(r => r.version), ['1.10.0', '1.10.0-rc1', '1.9.0', '1.0.0']);
  assert.equal(releases[0].version, '1.0.0');
});

test('release text follows the language with English/German fallback and supports plain text', () => {
  const release = { version: '1.0.0', headline: { de: 'Wichtig', en: 'Important' }, changes: [{ de: 'Deutsch', en: 'English' }, { de: 'Fallback' }, 'Plain'] };
  assert.deepEqual(releaseChanges(release, 'de'), ['Deutsch', 'Fallback', 'Plain']);
  assert.deepEqual(releaseChanges(release, 'fr'), ['English', 'Fallback', 'Plain']);
  assert.equal(releaseHeadline(release, 'fr'), 'Important');
  assert.throws(() => releaseChanges({ version: '1.0.0', changes: [{}] }, 'de'), /Missing release note text/);
  assert.throws(() => releaseHeadline({ version: '1.0.0', changes: [] }, 'de'), /Missing release note text/);
});

test('published data: app version included, unique releases, valid dates, one headline plus short highlights', () => {
  const readJson = (path: string): unknown => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
  const releases = readJson('../../data/releaseNotes.json') as Release[];
  const { version } = readJson('../../../package.json') as { version: string };
  const versions = releases.map(release => release.version);
  if (!parseVersion(version).preRelease) assert.ok(versions.includes(version), 'Current app needs release notes');
  assert.equal(new Set(versions).size, versions.length);
  assert.ok(versions.every(v => compareVersions(v, version) <= 0),
    'Release notes must not describe versions newer than package.json');
  for (const release of releases) {
    assert.match(release.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(new Date(`${release.date}T00:00:00Z`).toISOString().slice(0, 10), release.date);
    // Headline + changes = 3–5 highlights per version
    assert.ok(release.changes.length >= 2 && release.changes.length <= 4, `${release.version}: 2–4 changes`);
    for (const language of ['de', 'en', 'fr', 'es', 'pt']) {
      const texts = [releaseHeadline(release, language), ...releaseChanges(release, language)];
      assert.equal(texts.length, release.changes.length + 1);
      for (const text of texts) {
        assert.ok(text.length <= 60 && !/[.!?]$/.test(text), `${release.version}/${language}: keep "${text}" short`);
      }
    }
  }
});
