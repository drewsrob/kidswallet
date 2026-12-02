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
check('AdminAboutView.js existiert', fileExists('src/js/views/admin/admin-about-view/admin-about-view.ts'));
check('AdminAboutView.html existiert', fileExists('src/js/views/admin/admin-about-view/admin-about-view.html'));
check('AdminAbout.css existiert', fileExists('src/js/views/admin/admin-about.css'));

// Routing
console.log('\n🔗 ROUTING:');
check('app.js: Route registriert', fileContains('src/js/app.ts', 'admin-about-view.js'));
check('app.js: titleKey gesetzt', fileContains('src/js/app.ts', "titleKey: 'about.title'"));

// Admin View
console.log('\n🎛️  ADMIN VIEW:');
check('AdminView.html: About-Button', fileContains('src/js/views/admin/admin-view/admin-view.html', 'data-nav="about"'));
check('AdminView.js: Navigation handler', fileContains('src/js/views/admin/admin-view/admin-view.ts', "if (target === 'about')"));

// Internationalisierung
console.log('\n🌍 INTERNATIONALISIERUNG:');
check('de.json: about.title', fileContains('src/i18n/de.json', '"title": "Über KidsWallet"'));
check('de.json: about.description', fileContains('src/i18n/de.json', 'entstand aus dem Wunsch'));
check('de.json: management.aboutDesc', fileContains('src/i18n/de.json', '"aboutDesc": "Über diese Anwendung"'));
check('en.json: about.title', fileContains('src/i18n/en.json', '"title": "About KidsWallet"'));
check('en.json: about.description', fileContains('src/i18n/en.json', 'grew out of'));

// View Logik
console.log('\n📄 VIEW LOGIK:');
check('AdminAboutView: isAdminUnlocked', fileContains('src/js/views/admin/admin-about-view/admin-about-view.ts', 'isAdminUnlocked'));
check('AdminAboutView: kein Installationsdatum', !fileContains('src/js/views/admin/admin-about-view/admin-about-view.ts', 'InstallDate'));
check('AdminAboutView: gemeinsame Versionsquelle', fileContains('src/js/views/admin/admin-about-view/admin-about-view.ts', '../../../appMetadata.js'));

// Template
console.log('\n📝 HTML TEMPLATE:');
check('Template: nur Zurück in der Kopfzeile', !fileContains('src/js/views/admin/admin-about-view/admin-about-view.html', 'href="#/admin"'));
check('Template: App-Name Rendering', fileContains('src/js/views/admin/admin-about-view/admin-about-view.html', 'appName'));
check('Template: Info-Liste', fileContains('src/js/views/admin/admin-about-view/admin-about-view.html', 'version'));

// CSS
console.log('\n🎨 CSS & DESIGN:');
check('CSS: kein Wasserzeichen', !fileContains('src/js/views/admin/admin-about.css', 'about-watermark'));
check('Template: kein Wasserzeichen', !fileContains('src/js/views/admin/admin-about-view/admin-about-view.html', 'about-watermark'));
check('CSS: Responsive Design', fileContains('src/js/views/admin/admin-about.css', '@media'));

// Icons
console.log('\n🎨 ICONS:');
check('arrow-right Icon hinzugefügt', fileContains('src/js/ui/icons.ts', 'arrow-right'));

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
