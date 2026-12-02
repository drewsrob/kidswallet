import { compareVersions, parseVersion } from '../core/version.ts';

export const LAST_SEEN_VERSION_KEY = 'kidswallet-last-seen-version';

/** Text in einer Sprache oder je Sprachcode (Fallback: en, dann de) */
export type LocalizedText = string | Partial<Record<string, string>>;

export interface Release {
  version: string;
  /** 'YYYY-MM-DD' */
  date: string;
  headline?: LocalizedText;
  changes: LocalizedText[];
}

export type ReleaseNotesStorage = Pick<Storage, 'getItem' | 'setItem'>;

export function sortReleases<T extends Pick<Release, 'date' | 'version'>>(releases: readonly T[]): T[] {
  return [...releases].sort((a, b) => b.date.localeCompare(a.date) || compareVersions(b.version, a.version));
}

function localize(release: Pick<Release, 'version'>, entry: LocalizedText | undefined, language: string): string {
  const text = typeof entry === 'string' ? entry : entry?.[language] ?? entry?.en ?? entry?.de;
  if (typeof text !== 'string' || !text.trim()) {
    throw new Error(`Missing release note text for ${release.version}`);
  }
  return text;
}

/** The most important change of a version, shown highlighted above the other changes. */
export function releaseHeadline(release: Omit<Release, 'date'>, language: string): string {
  return localize(release, release.headline, language);
}

export function releaseChanges(release: Omit<Release, 'date'>, language: string): string[] {
  return release.changes.map(change => localize(release, change, language));
}

/**
 * The dialog calls acknowledge only from an explicit confirmation action.
 * Pre-release builds (e.g. 1.1.0-beta) may ship without their own notes; final versions may not.
 */
export async function checkForReleaseUpdate({ version, releases, storage, open }: {
  version: string;
  releases: readonly Release[];
  storage: ReleaseNotesStorage;
  open: (release: Release, acknowledge: () => void) => unknown;
}): Promise<void> {
  if (storage.getItem(LAST_SEEN_VERSION_KEY) === version) return;
  const release = releases.find(entry => entry.version === version);
  if (!release) {
    if (parseVersion(version).preRelease) return;
    throw new Error(`Missing release notes for app version ${version}`);
  }
  await open(release, () => storage.setItem(LAST_SEEN_VERSION_KEY, version));
}
