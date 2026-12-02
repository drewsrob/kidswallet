// scripts/sample-advance-obligations.mjs – Beispielkind mit offenem Vorschuss und Verpflichtungen
//
// Erzeugt ein importierbares KidsWallet-Backup (Admin → Datensicherung → Wiederherstellen):
//   node scripts/sample-advance-obligations.mjs
//       → samples/kidswallet-beispielkind-vorschuss-verpflichtungen.json
//
// Die Historie wird mit der echten Datenschicht (api-local.js) und einer simulierten Uhr gebucht,
// damit Vorschuss, Verpflichtungen und Tilgungsbuchungen exakt der App-Logik entsprechen.
// Alle Daten liegen relativ zum heutigen Tag.

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'samples', 'kidswallet-beispielkind-vorschuss-verpflichtungen.json');

const RealDate = Date;
const today = new RealDate();
let clock = today.getTime();
globalThis.Date = class extends RealDate {
  constructor(...args) { super(...(args.length ? args : [clock])); }
  static now() { return clock; }
};
// Tag relativ zu heute (negativ = Vergangenheit) zu einer festen Uhrzeit
const setDay = (offset, time = '12:00') => {
  const [h, m] = time.split(':').map(Number);
  clock = new RealDate(today.getFullYear(), today.getMonth(), today.getDate() + offset, h, m).getTime();
};

const values = new Map();
globalThis.localStorage = {
  getItem: k => values.get(k) ?? null,
  setItem: (k, v) => values.set(k, String(v)),
  removeItem: k => values.delete(k),
};

const { api } = await import('../src/js/data/api-local.ts');
const { DEFAULT_FINANCIAL_RULES } = await import('../src/js/domain/finance.ts');
const { createBackup, parseBackup } = await import('../src/js/services/BackupService.ts');

const PAYDAY = new RealDate(today.getFullYear(), today.getMonth(), today.getDate() - 2).getDay();

// Ablauf: [Tag, Uhrzeit, Aktion]
setDay(-70, '09:00');
const paul = await api.createChild({ name: 'Paul', avatar: 'rocket', colorPaletteIndex: 5, balance: 4 });
await api.updateFinancialRules(paul.id, {
  ...DEFAULT_FINANCIAL_RULES, allowAdvances: true, maxDebt: 15, feeModel: 'fixed', fixedFee: 0.5,
});
await api.createAllowance(paul.id, { amount: 2.5, frequency: 'weekly', dayOfWeek: PAYDAY });

const steps = [
  [-66, '16:20', () => api.addTransaction(paul.id, { amount: -1.5, description: 'Eis' })],
  [-60, '18:00', () => api.createObligation(paul.id, {
    title: 'Kaputter Fußball', description: 'Beim Spielen im Garten gegen den Zaun geschossen.',
    damageAmount: 8, sharePercent: 50,
  })],
  [-48, '15:10', () => api.addTransaction(paul.id, { amount: 3, description: 'Oma zu Besuch' })],
  [-40, '16:45', () => api.addTransaction(paul.id, { amount: -2.99, description: 'Sticker' })],
  // Vorschuss: Guthaben reicht nicht ganz, Papa streckt den Rest vor (inkl. fester Vorschussgebühr)
  [-27, '17:30', () => api.addTransaction(paul.id, { amount: -19.99, description: 'Lego-Set' })],
  [-23, '19:15', () => api.createObligation(paul.id, {
    title: 'Beschädigtes Tablet-Display', description: 'Tablet beim Toben vom Sofa gefallen.',
    damageAmount: 60, sharePercent: 25,
  })],
  [-9, '13:40', () => api.createObligation(paul.id, {
    title: 'Verlorene Trinkflasche', description: 'Im Schulbus liegen gelassen.',
    damageAmount: 12, sharePercent: 50,
  })],
  [-5, '14:00', () => api.addTransaction(paul.id, { amount: 2, description: 'Pfandflaschen' })],
  [0, '07:30', () => api.processAllowances()],
];
for (const [day, time, action] of steps) {
  setDay(day, time);
  await action();
}

const backup = createBackup();
parseBackup(JSON.stringify(backup));

const { children } = await api.getState();
const child = children.find(c => c.id === paul.id);
const obligations = await api.getObligations(paul.id);
const open = obligations.filter(o => !o.completedAt);
if (!child.financialStatus.advanceActive || open.length < 2
  || !open.some(o => o.openAmount > 0 && o.openAmount < o.originalAmount)) {
  throw new Error('Beispiel erfüllt nicht: offener Vorschuss + anteilig getilgte Verpflichtung');
}

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, `${JSON.stringify(backup, null, 2)}\n`);
console.log(`Paul: Guthaben ${child.balance.toFixed(2)} €, offener Vorschuss ${child.financialStatus.totalDebt.toFixed(2)} €`);
for (const o of obligations) {
  console.log(`  ${o.title}: ${o.openAmount.toFixed(2)} von ${o.originalAmount.toFixed(2)} € offen${o.completedAt ? ' (abgeschlossen)' : ''}`);
}
console.log(`Gespeichert: ${OUT}`);
