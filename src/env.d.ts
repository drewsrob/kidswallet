// Vom Build gesetzte Konstanten (vite.config.js → define)
declare const __APP_VERSION__: string;
declare const __APP_BUILD__: string;
declare const __APP_CONTACT__: { url: string | null; email: string | null };

// Open-Source-Komponenten aus package.json (vite.config.js → openSourceLicenses)
declare module 'virtual:licenses' {
  export interface LicenseEntry {
    name: string;
    version: string;
    // null, wenn das Paket keine Lizenz angibt (scripts/app-info.mjs → licenseOf)
    license: string | null;
    scope: 'runtime' | 'development';
  }
  const licenses: LicenseEntry[];
  export default licenses;
}
