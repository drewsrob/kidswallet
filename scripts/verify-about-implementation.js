#!/usr/bin/env node
/**
 * verify-about-implementation.js
 * 
 * Verifikationsskript zur Überprüfung der About-Dialog Implementierung
 * Prüft ob alle erforderlichen Dateien, Einträge und Strukturen vorhanden sind
 */

import fs from 'fs';
import path from 'path';

const __dirname = process.cwd();
const checks = [];
const errors = [];

function check(name, condition) {
  if (condition) {
    checks.push(`✅ ${name}`);
  } else {
    errors.push(`❌ ${name}`);
  }
}

function fileExists(filePath) {
  return fs.existsSync(path.join(__dirname, filePath));
}

function fileContains(filePath, searchString) {
  if (!fileExists(filePath)) return false;
  const content = fs.readFileSync(path.join(__dirname, filePath), 'utf-8');
  return content.includes(searchString);
}

console.log('🔍 Verifikation der About-Dialog Implementierung...\n');

// === DATEIEN ===
console.log('📁 Dateien:');
check('AdminAboutView.js', fileExists('src/js/views/admin/admin-about-view/admin-about-view.ts'));
check('AdminAboutView.html', fileExists('src/js/views/admin/admin-about-view/admin-about-view.html'));
check('AdminAbout.css', fileExists('src/js/views/admin/admin-about.css'));

// === ROUTING ===
console.log('\n🔗 Routing:');
check('Route in app.js registriert', fileContains('src/js/app.ts', 'admin-about-view.js'));
check('Korrekte Route Pattern', fileContains('src/js/app.ts', '/^#\\/admin\\/about$/'));

// === ADMIN VIEW INTEGRATION ===
console.log('\n🎛️  Admin View Integration:');
check('About-Button in AdminView.html', fileContains('src/js/views/admin/admin-view/admin-view.html', 'data-nav="about"'));
check('About-Navigation in AdminView.js', fileContains('src/js/views/admin/admin-view/admin-view.ts', "if (target === 'about')"));
check('About-Beschreibung vorhanden', fileContains('src/js/views/admin/admin-view/admin-view.html', 'aboutDesc'));

// === INTERNATIONALISIERUNG ===
console.log('\n🌍 Internationalisierung:');
check('Deutsche Texte', fileContains('src/i18n/de.json', '"about": {'));
check('Deutsche "title"', fileContains('src/i18n/de.json', '"title": "Über KidsWallet"'));
check('Deutsche "description"', fileContains('src/i18n/de.json', 'KidsWallet entstand aus dem Wunsch'));
check('Englische Texte', fileContains('src/i18n/en.json', '"about": {'));
check('Englische "title"', fileContains('src/i18n/en.json', '"title": "About KidsWallet"'));
check('Englische "description"', fileContains('src/i18n/en.json', 'KidsWallet grew out of'));

// === ICONS ===
console.log('\n🎨 Icons:');
check('arrow-right Icon hinzugefügt', fileContains('src/js/ui/icons.ts', "'arrow-right'"));

// === INHALT DER ABOUT-VIEW ===
console.log('\n📄 Inhalt der About-View:');
check('Authentifizierungsprüfung', fileContains('src/js/views/admin/admin-about-view/admin-about-view.ts', 'isAdminUnlocked'));
check('Kein unklares Installationsdatum', !fileContains('src/js/core/appMetadata.ts', 'InstallDate'));
check('Kein Git-Hash in der Anzeige', !fileContains('src/js/views/admin/admin-about-view/admin-about-view.html', 'commit'));
check('Version definiert', fileContains('src/js/views/admin/admin-about-view/admin-about-view.ts', 'APP_VERSION'));

// === CSS STYLING ===
console.log('\n🎨 CSS & Design:');
check('Kein Wasserzeichen in CSS', !fileContains('src/js/views/admin/admin-about.css', '.about-watermark'));
check('Gemeinsame Versionsquelle', fileContains('src/js/views/admin/admin-about-view/admin-about-view.ts', '../../../appMetadata.js'));
check('Info-Liste Styling', fileContains('src/js/views/admin/admin-about.css', '.about-info-list'));
check('Responsive Breakpoints', fileContains('src/js/views/admin/admin-about.css', '@media'));

// === HTML TEMPLATE ===
console.log('\n📝 HTML Template:');
check('Section Header mit ID', fileContains('src/js/views/admin/admin-about-view/admin-about-view.html', 'aria-labelledby="about-title"'));
check('Nur Zurück in der Kopfzeile', !fileContains('src/js/views/admin/admin-about-view/admin-about-view.html', 'href="#/admin"'));
check('Logo wird angezeigt', fileContains('src/js/views/admin/admin-about-view/admin-about-view.html', 'finney-kids'));
check('Kein Wasserzeichen-Element', !fileContains('src/js/views/admin/admin-about-view/admin-about-view.html', 'about-watermark'));
check('Info-Sektion', fileContains('src/js/views/admin/admin-about-view/admin-about-view.html', 'class="about-info-section"'));
check('Links-Sektion', fileContains('src/js/views/admin/admin-about-view/admin-about-view.html', 'class="about-links-section"'));

// === ERGEBNIS ===
console.log('\n' + '='.repeat(50));
console.log(`\n${checks.join('\n')}\n`);

if (errors.length > 0) {
  console.log(errors.join('\n') + '\n');
  console.error(`\n⚠️  ${errors.length} Fehler gefunden!`);
  process.exit(1);
} else {
  console.log(`✨ Alle Checks bestanden! (${checks.length}/${checks.length})\n`);
  process.exit(0);
}
