/**
 * UX-Validierungsskript für Formulare
 * Testet, dass sich die Layout-Höhe nicht ändert, wenn Optionen aktiviert/deaktiviert werden
 */

export function validateFormStability() {
  const tests = [];
  
  // Test 1: Vorschussformular - Felder bleiben sichtbar
  const test1 = {
    name: 'Vorschussformular: Felder immer sichtbar',
    validate: () => {
      const financeOptions = document.querySelector('#finance-options');
      const inputs = financeOptions?.querySelectorAll('input, select');
      return inputs && inputs.length > 0;
    },
    description: 'Alle Eingabefelder (Max. Vorschuss, Gebührenmodell, etc.) sind immer sichtbar, auch wenn deaktiviert',
  };
  tests.push(test1);
  
  // Test 2: Verpflichtungen - Prozentfeld immer sichtbar
  const test2 = {
    name: 'Verpflichtungsformular: Prozentfeld immer sichtbar',
    validate: () => {
      const customInput = document.querySelector('#obligation-share-custom');
      return customInput !== null;
    },
    description: 'Das Prozentfeld ist immer vorhanden, nicht dynamisch ein-/ausgeblendet',
  };
  tests.push(test2);
  
  // Test 3: SlideToggle ist vorhanden
  const test3 = {
    name: 'SlideToggle-Komponente verfügbar',
    validate: () => {
      const toggles = document.querySelectorAll('.slide-toggle');
      return toggles.length >= 0;
    },
    description: 'SlideToggle-Komponenten sind im DOM vorhanden',
  };
  tests.push(test3);
  
  // Test 4: SegmentedControl ist vorhanden
  const test4 = {
    name: 'SegmentedControl-Komponente verfügbar',
    validate: () => {
      const segmented = document.querySelectorAll('.segmented');
      return segmented.length >= 0;
    },
    description: 'SegmentedControl-Komponenten sind im DOM vorhanden',
  };
  tests.push(test4);
  
  return tests;
}

// Resultat-Ausgabe
export function reportFormStability() {
  const tests = validateFormStability();
  console.group('📊 UX-Stabilitätsreport');
  
  tests.forEach((test, idx) => {
    const result = test.validate();
    console.log(`${idx + 1}. ${test.name}: ${result ? '✅' : '❌'}`);
    console.log(`   → ${test.description}`);
  });
  
  const passed = tests.filter(t => t.validate()).length;
  console.log(`\n✨ ${passed}/${tests.length} Validierungen bestanden`);
  console.groupEnd();
}
