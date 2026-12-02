// Zentrale App-Metadaten. Version, Build und Kontakt setzt Vite beim Build aus package.json bzw. Git.
import { releaseStage } from './version.ts';

export const APP_VERSION = __APP_VERSION__;
export const APP_BUILD = __APP_BUILD__;
/** { url, email } aus package.json `bugs`; nicht gesetzte Werte sind null. */
export const APP_CONTACT = __APP_CONTACT__;

/** 'initial-development' (0.x), 'prerelease' (z. B. 1.1.0-beta) oder 'stable' – siehe docs/VERSIONING.md. */
export const RELEASE_STAGE = releaseStage(APP_VERSION);
