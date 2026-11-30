#!/usr/bin/env node
/**
 * verify-about-simple.js
 * Vereinfachtes Verifikationsskript für About-Dialog
 */

import fs from 'fs';
import path from 'path';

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
  return fs.existsSync(path.join(process.cwd(), filePath));
}

function fileContains(filePath, searchStrings) {
  if (!fileExists(filePath)) return false;
  const content = fs.readFileSync(path.join(process.cwd(), filePath), 'utf-8');
  if (Array.isArray(searchStrings)) {
    return searchStrings.every(s => content.includes(s));
  }
  return content.includes(searchStrings);
}

console.log('🔍 Verifikation der About-Dialog Implementierung\n');

// Dateien
console.log('📁 DATEIEN:');
check('AdminAboutView.js existiert', fileExists('src/js/views/admin/AdminAboutView.js'));
check('AdminAboutView.html existiert', fileExists('src/js/views/admin/AdminAboutView.html'));
check('AdminAbout.css existiert', fileExists('src/js/views/admin/AdminAbout.css'));

// Routing
console.log('\n🔗 ROUTING:');
check('app.js: Route registriert', fileContains('src/js/app.js', 'AdminAboutView.js'));
check('app.js: titleKey gesetzt', fileContains('src/js/app.js', "titleKey: 'about.title'"));

// Admin View
console.log('\n🎛️  ADMIN VIEW:');
check('AdminView.html: About-Button', fileContains('src/js/views/admin/AdminView.html', 'data-nav="about"'));
check('AdminView.js: Navigation handler', fileContains('src/js/views/admin/AdminView.js', "if (target === 'about')"));

// Internationalisierung
console.log('\n🌍 INTERNATIONALISIERUNG:');
check('de.json: about.title', fileContains('src/i18n/de.json', '"title": "Über KidsWallet"'));
check('de.json: about.description', fileContains('src/i18n/de.json', 'unterstützt Familien'));
check('de.json: management.aboutDesc', fileContains('src/i18n/de.json', '"aboutDesc": "Über diese Anwendung"'));
check('en.json: about.title', fileContains('src/i18n/en.json', '"title": "About KidsWallet"'));
check('en.json: about.description', fileContains('src/i18n/en.json', 'helps families'));

// View Logik
console.log('\n📄 VIEW LOGIK:');
check('AdminAboutView: _guardAuth', fileContains('src/js/views/admin/AdminAboutView.js', '_guardAuth'));
check('AdminAboutView: _getInstallDate', fileContains('src/js/views/admin/AdminAboutView.js', '_getInstallDate'));
check('AdminAboutView: APP_VERSION', fileContains('src/js/views/admin/AdminAboutView.js', "APP_VERSION = '1.0.0'"));

// Template
console.log('\n📝 HTML TEMPLATE:');
check('Template: Zurück-Link', fileContains('src/js/views/admin/AdminAboutView.html', 'href="#/admin"'));
check('Template: App-Name Rendering', fileContains('src/js/views/admin/AdminAboutView.html', 'appName'));
check('Template: Info-Liste', fileContains('src/js/views/admin/AdminAboutView.html', 'version'));

// CSS
console.log('\n🎨 CSS & DESIGN:');
check('CSS: Wasserzeichen-Klasse', fileContains('src/js/views/admin/AdminAbout.css', 'about-watermark'));
check('CSS: Opacity 0.08', fileContains('src/js/views/admin/AdminAbout.css', 'opacity: 0.08'));
check('CSS: Responsive Design', fileContains('src/js/views/admin/AdminAbout.css', '@media'));

// Icons
console.log('\n🎨 ICONS:');
check('arrow-right Icon hinzugefügt', fileContains('src/js/icons.js', 'arrow-right'));

// Ergebnis
console.log('\n' + '='.repeat(60));
console.log(`\n${checks.join('\n')}\n`);

if (errors.length > 0) {
  console.log(errors.join('\n') + '\n');
  console.log(`⚠️  ${errors.length} Fehler gefunden!\n`);
  process.exit(1);
} else {
  const total = checks.length + errors.length;
  console.log(`✨ ALLE CHECKS BESTANDEN! (${checks.length}/${total})\n`);
  console.log('🎉 Die About-Dialog Implementierung ist korrekt!\n');
  process.exit(0);
}
