// Zentrale App-Metadaten. Version, Build und Kontakt setzt Vite beim Build aus package.json bzw. Git.
export const APP_VERSION = __APP_VERSION__;
export const APP_BUILD = __APP_BUILD__;
/** { url, email } aus package.json `bugs`; nicht gesetzte Werte sind null. */
export const APP_CONTACT = __APP_CONTACT__;

/** 0.x = aktive Entwicklung, ab 1.0.0 öffentliche Version (siehe docs/VERSIONING.md). */
export const IS_PRE_RELEASE = APP_VERSION.startsWith('0.');
