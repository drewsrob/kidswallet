// Semantic Versioning für KidsWallet (siehe docs/VERSIONING.md).
// Reine Funktionen ohne Browser- oder Node-Abhängigkeiten: genutzt von App, Build und Tests.

/** Vorabversions-Kanäle in ihrer Reihenfolge: dev → alpha → beta → rc → finale Version. */
export const PRE_RELEASE_CHANNELS = Object.freeze(['dev', 'alpha', 'beta', 'rc']);

const VERSION_PATTERN = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z.]+))?$/;
// Erlaubt „beta“, „beta1“ und „beta.1“
const PRE_RELEASE_PATTERN = new RegExp(`^(${PRE_RELEASE_CHANNELS.join('|')})(?:\\.?(\\d+))?$`);

/**
 * @param {string} version z. B. "1.2.0" oder "1.2.0-rc1"
 * @returns {{ major: number, minor: number, patch: number, preRelease: { channel: string, number: number } | null }}
 */
export function parseVersion(version) {
  const match = VERSION_PATTERN.exec(String(version));
  if (!match) throw new Error(`Invalid version "${version}": expected MAJOR.MINOR.PATCH`);
  const [, major, minor, patch, tag] = match;
  let preRelease = null;
  if (tag !== undefined) {
    const pre = PRE_RELEASE_PATTERN.exec(tag);
    if (!pre) throw new Error(`Invalid pre-release "${tag}": use ${PRE_RELEASE_CHANNELS.join(', ')} with an optional number`);
    preRelease = { channel: pre[1], number: pre[2] === undefined ? 0 : Number(pre[2]) };
  }
  return { major: Number(major), minor: Number(minor), patch: Number(patch), preRelease };
}

/** Sortierfunktion: negativ, wenn a älter ist als b. Vorabversionen liegen vor ihrer finalen Version. */
export function compareVersions(a, b) {
  const x = parseVersion(a);
  const y = parseVersion(b);
  return x.major - y.major || x.minor - y.minor || x.patch - y.patch
    || preReleaseRank(x.preRelease) - preReleaseRank(y.preRelease)
    || (x.preRelease?.number ?? 0) - (y.preRelease?.number ?? 0);
}

const preReleaseRank = pre => (pre ? PRE_RELEASE_CHANNELS.indexOf(pre.channel) : PRE_RELEASE_CHANNELS.length);

/**
 * - `prerelease`: Testversion mit Suffix (z. B. 1.1.0-beta)
 * - `initial-development`: 0.x – noch nicht öffentlich veröffentlicht
 * - `stable`: ab 1.0.0 ohne Suffix
 * @returns {'prerelease' | 'initial-development' | 'stable'}
 */
export function releaseStage(version) {
  const { major, preRelease } = parseVersion(version);
  if (preRelease) return 'prerelease';
  return major === 0 ? 'initial-development' : 'stable';
}

// Kanal-Offsets in den letzten beiden Stellen des versionCode; 99 = finale Version
const CHANNEL_OFFSETS = { dev: 0, alpha: 10, beta: 30, rc: 60 };
const FINAL_OFFSET = 99;

/**
 * Android-versionCode: MAJOR·1 000 000 + MINOR·10 000 + PATCH·100 + Kanal.
 * Steigt mit jeder neueren Version, auch von Vorabversion zu finaler Version.
 * Muss mit der Berechnung in android/app/build.gradle übereinstimmen.
 */
export function androidVersionCode(version) {
  const { major, minor, patch, preRelease } = parseVersion(version);
  if (minor > 99 || patch > 99) throw new Error(`Version "${version}": MINOR and PATCH must be at most 99`);
  let stage = FINAL_OFFSET;
  if (preRelease) {
    const offsets = [...Object.values(CHANNEL_OFFSETS), FINAL_OFFSET];
    const offset = CHANNEL_OFFSETS[preRelease.channel];
    const limit = offsets[offsets.indexOf(offset) + 1] - offset - 1;
    if (preRelease.number > limit) throw new Error(`Version "${version}": ${preRelease.channel} number must be at most ${limit}`);
    stage = offset + preRelease.number;
  }
  return major * 1_000_000 + minor * 10_000 + patch * 100 + stage;
}
