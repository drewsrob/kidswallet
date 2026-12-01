// Build-Zeit-Informationen: Version, Build-Nummer und Open-Source-Lizenzen.
// Einzige Versionsquelle ist package.json; alles andere wird daraus bzw. aus Git abgeleitet.

import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const readJson = path => JSON.parse(readFileSync(path, 'utf8'));

export function readPackage(rootDir) {
  return readJson(join(rootDir, 'package.json'));
}

const httpsUrl = value => (typeof value === 'string' && /^https:\/\//.test(value) ? value : null);
const emailAddress = value => (typeof value === 'string' && /^[^\s@]+@[^\s@]+$/.test(value) ? value : null);

/** Kontakt für Fragen und Hinweise aus dem npm-Feld `bugs` (String-URL oder { url, email }). */
export function readContact(pkg) {
  const bugs = typeof pkg.bugs === 'string' ? { url: pkg.bugs } : pkg.bugs ?? {};
  return { url: httpsUrl(bugs.url), email: emailAddress(bugs.email) };
}

function git(rootDir, args) {
  try {
    return execFileSync('git', args, { cwd: rootDir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return '';
  }
}

/** Build-Nummer = Anzahl der Commits; per APP_BUILD überschreibbar (z. B. in CI). */
export function readBuildInfo(rootDir, env = process.env) {
  return { build: env.APP_BUILD || git(rootDir, ['rev-list', '--count', 'HEAD']) || null };
}

function licenseOf(pkg) {
  if (typeof pkg.license === 'string') return pkg.license;
  if (pkg.license?.type) return pkg.license.type;
  if (Array.isArray(pkg.licenses)) {
    const types = pkg.licenses.map(l => l?.type ?? l).filter(Boolean);
    if (types.length) return types.join(' OR ');
  }
  return null;
}

/**
 * Liest alle direkten Abhängigkeiten aus package.json und ergänzt Version und Lizenz
 * aus dem installierten Paket in node_modules.
 */
export function collectLicenses(rootDir) {
  const pkg = readPackage(rootDir);
  const groups = { runtime: pkg.dependencies ?? {}, development: pkg.devDependencies ?? {} };
  const entries = [];
  for (const [scope, deps] of Object.entries(groups)) {
    for (const name of Object.keys(deps)) {
      const installed = readJson(join(rootDir, 'node_modules', ...name.split('/'), 'package.json'));
      entries.push({ name, version: installed.version, license: licenseOf(installed), scope });
    }
  }
  return entries.sort((a, b) => a.name.localeCompare(b.name, 'en'));
}
