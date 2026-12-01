import { compareVersions, parseVersion } from '../version.js';

export const LAST_SEEN_VERSION_KEY = 'kidswallet-last-seen-version';

export function sortReleases(releases) {
  return [...releases].sort((a, b) => b.date.localeCompare(a.date) || compareVersions(b.version, a.version));
}

function localize(release, entry, language) {
  const text = typeof entry === 'string' ? entry : entry?.[language] ?? entry?.en ?? entry?.de;
  if (typeof text !== 'string' || !text.trim()) {
    throw new Error(`Missing release note text for ${release.version}`);
  }
  return text;
}

/** The most important change of a version, shown highlighted above the other changes. */
export function releaseHeadline(release, language) {
  return localize(release, release.headline, language);
}

export function releaseChanges(release, language) {
  return release.changes.map(change => localize(release, change, language));
}

/**
 * The dialog calls acknowledge only from an explicit confirmation action.
 * Pre-release builds (e.g. 1.1.0-beta) may ship without their own notes; final versions may not.
 */
export async function checkForReleaseUpdate({ version, releases, storage, open }) {
  if (storage.getItem(LAST_SEEN_VERSION_KEY) === version) return;
  const release = releases.find(entry => entry.version === version);
  if (!release) {
    if (parseVersion(version).preRelease) return;
    throw new Error(`Missing release notes for app version ${version}`);
  }
  await open(release, () => storage.setItem(LAST_SEEN_VERSION_KEY, version));
}
