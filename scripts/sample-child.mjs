// scripts/sample-child.mjs – Beispielkind mit einem halben Jahr Buchungshistorie erzeugen
//
// Erzeugt ein importierbares KidsWallet-Backup (Admin → Datensicherung → Wiederherstellen).
// Alle Daten liegen relativ zum heutigen Tag: die Historie reicht ~6 Monate zurück.
//
//   node scripts/sample-child.mjs
//       → samples/kidswallet-beispielkind.json (nur das Beispielkind)
//
//   node scripts/sample-child.mjs --merge <eigenes-backup.json>
//       → <eigenes-backup>-mit-beispielkind.json (vorhandene Daten + Beispielkind)
//
// Hinweis: Eine Wiederherstellung ersetzt den kompletten Datenbestand der App. Wer echte Daten
// behalten möchte, exportiert zuerst ein Backup und nutzt --merge.

import { randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const HISTORY_DAYS = 182;

const pad = (n) => String(n).padStart(2, '0');
const localDateStr = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const at = (base, dayOffset, hour, minute = 0) =>
  new Date(base.getFullYear(), base.getMonth(), base.getDate() + dayOffset, hour, minute);
const round2 = (n) => Math.round(n * 100) / 100;

// [Tag ab Start, Uhrzeit, Betrag, Beschreibung]
const EXTRA_INCOME = [
  [3, '16:10', 5.00, 'Rasen gemäht'],
  [17, '07:15', 2.00, 'Zahnfee'],
  [33, '18:40', 10.00, 'Oma zu Besuch'],
  [50, '13:30', 8.50, 'Flohmarkt'],
  [72, '10:00', 25.00, 'Geburtstag – Oma und Opa'],
  [72, '15:20', 15.00, 'Geburtstag – Tante Jule'],
  [95, '17:05', 1.75, 'Pfandflaschen'],
  [110, '11:45', 4.00, 'Auto gewaschen'],
  [130, '16:30', 3.00, 'Nachbarin beim Einkaufen geholfen'],
  [150, '14:00', 6.00, 'Flohmarkt'],
  [170, '17:20', 2.25, 'Pfandflaschen'],
  [178, '15:00', 5.00, 'Laub gerecht'],
];

const EXPENSES = [
  [5, '15:30', 1.50, 'Eis'],
  [12, '16:45', 2.99, 'Sticker'],
  [20, '14:10', 3.00, 'Freibad'],
  [26, '19:00', 1.80, 'Eis'],
  [31, '11:20', 4.50, 'Comic'],
  [40, '13:40', 3.00, 'Freibad'],
  [45, '15:00', 7.50, 'Kino'],
  [58, '16:15', 1.20, 'Süßigkeiten'],
  [64, '17:30', 3.95, 'Sammelkarten'],
  [88, '12:10', 8.99, 'Spielzeugauto'],
  [100, '10:30', 2.50, 'Schulbasar'],
  [115, '16:50', 3.95, 'Sammelkarten'],
  [125, '11:00', 6.00, 'Geschenk für Mama'],
  [138, '15:40', 1.50, 'Kakao im Schwimmbad'],
  [145, '14:25', 12.99, 'Hörspiel-Figur'],
  [160, '16:05', 3.95, 'Sammelkarten'],
  [168, '15:10', 4.20, 'Bastelmaterial'],
  [175, '17:45', 1.20, 'Süßigkeiten'],
];

// Wöchentliches Taschengeld (Samstag): nach ~3 Monaten von 2,00 € auf 2,50 € erhöht
const WEEKLY = { dayOfWeek: 6, amountBefore: 2.00, amountAfter: 2.50, raiseAfterDay: 91 };
// Monatliches Taschengeld am 1.
const MONTHLY = { dayOfMonth: 1, amount: 5.00 };

export function createSampleChild(now = new Date()) {
  const start = at(now, -HISTORY_DAYS, 0);
  const childId = randomUUID();
  const transactions = [];
  const book = (date, amount, type, description = '', extra = {}) =>
    transactions.push({ id: randomUUID(), childId, amount: round2(amount), type, description, date: date.toISOString(), ...extra });

  const createdAt = at(start, 0, 9, 12);
  book(createdAt, 10, 'initial');

  // Taschengeld wie runProcessAllowances: jeder fällige Tag bis einschließlich heute
  let lastWeekly = null;
  let lastMonthly = null;
  for (let i = 0; i <= HISTORY_DAYS; i++) {
    const d = at(start, i, 8);
    if (d > now) break;
    if (d.getDay() === WEEKLY.dayOfWeek) {
      const amount = i < WEEKLY.raiseAfterDay ? WEEKLY.amountBefore : WEEKLY.amountAfter;
      book(d, amount, 'allowance', '', { schedule: { frequency: 'weekly', dayOfWeek: WEEKLY.dayOfWeek } });
      lastWeekly = localDateStr(d);
    }
    if (d.getDate() === MONTHLY.dayOfMonth) {
      book(d, MONTHLY.amount, 'allowance', '', { schedule: { frequency: 'monthly', dayOfMonth: MONTHLY.dayOfMonth } });
      lastMonthly = localDateStr(d);
    }
  }

  const timed = (day, time) => { const [h, m] = time.split(':').map(Number); return at(start, day, h, m); };
  for (const [day, time, amount, desc] of EXTRA_INCOME) {
    const d = timed(day, time);
    if (d <= now) book(d, amount, 'manual', desc);
  }
  for (const [day, time, amount, desc] of EXPENSES) {
    const d = timed(day, time);
    if (d <= now) book(d, -amount, 'manual', desc);
  }

  // Sparziele: eines bereits gekauft, zwei aktiv
  const lego = {
    id: randomUUID(), childId, name: 'Lego-Set', targetAmount: 29.99, savedAmount: 0, initialSaved: 0, icon: 'blocks',
    createdAt: timed(10, '18:00').toISOString(), completedAt: null, purchasedAt: null,
  };
  const purchaseDate = timed(80, '10:30');
  book(purchaseDate, -lego.targetAmount, 'goal_purchase', lego.name);
  lego.completedAt = lego.purchasedAt = purchaseDate.toISOString();

  const goals = [
    lego,
    { id: randomUUID(), childId, name: 'Fahrradhelm', targetAmount: 35, savedAmount: 0, initialSaved: 0, icon: 'bike',
      createdAt: timed(100, '19:00').toISOString(), completedAt: null, purchasedAt: null },
    { id: randomUUID(), childId, name: 'Kopfhörer', targetAmount: 119.99, savedAmount: 0, initialSaved: 0, icon: 'headphones',
      createdAt: timed(140, '18:30').toISOString(), completedAt: null, purchasedAt: null },
  ];

  transactions.sort((a, b) => a.date.localeCompare(b.date));

  // Plausibilität: Guthaben darf nie negativ werden
  let balance = 0;
  for (const tx of transactions) {
    balance = round2(balance + tx.amount);
    if (balance < 0) throw new Error(`Guthaben negativ am ${tx.date} (${tx.description})`);
  }

  const startDate = localDateStr(start);
  const allowances = [
    { id: randomUUID(), childId, amount: WEEKLY.amountAfter, frequency: 'weekly', dayOfWeek: WEEKLY.dayOfWeek, dayOfMonth: null,
      lastExecuted: lastWeekly, activeSince: startDate, createdAt: createdAt.toISOString(), isActive: true },
    { id: randomUUID(), childId, amount: MONTHLY.amount, frequency: 'monthly', dayOfWeek: null, dayOfMonth: MONTHLY.dayOfMonth,
      lastExecuted: lastMonthly, activeSince: startDate, createdAt: createdAt.toISOString(), isActive: true },
  ];

  const child = { id: childId, name: 'Mila', avatar: 'star', colorPaletteIndex: 3, balance, createdAt: createdAt.toISOString() };
  return { child, allowances, transactions: transactions.reverse(), goals };
}

function emptyBackup(now) {
  return {
    version: 1,
    createdAt: now.toISOString(),
    app: 'KidsWallet',
    data: {
      children: [], allowances: [], transactions: [], goals: [],
      settings: { currency: '€', adminPinHash: null, pinConfigured: true },
      preferences: {},
    },
  };
}

function main() {
  const now = new Date();
  const mergeIdx = process.argv.indexOf('--merge');
  const mergePath = mergeIdx > -1 ? process.argv[mergeIdx + 1] : null;
  if (mergeIdx > -1 && !mergePath) throw new Error('Pfad zum Backup fehlt: --merge <datei.json>');

  const backup = mergePath
    ? JSON.parse(readFileSync(mergePath, 'utf8').replace(/^\uFEFF/, ''))
    : emptyBackup(now);
  if (backup.app !== 'KidsWallet' || !backup.data) throw new Error('Keine gültige KidsWallet-Sicherung.');

  const sample = createSampleChild(now);
  backup.data.children.push(sample.child);
  backup.data.allowances.push(...sample.allowances);
  backup.data.transactions.push(...sample.transactions);
  backup.data.goals.push(...sample.goals);

  const out = mergePath
    ? join(dirname(mergePath), `${basename(mergePath, extname(mergePath))}-mit-beispielkind.json`)
    : join(ROOT, 'samples', 'kidswallet-beispielkind.json');
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, JSON.stringify(backup, null, 2) + '\n');

  const income = sample.transactions.filter(t => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const expense = sample.transactions.filter(t => t.amount < 0).reduce((s, t) => s - t.amount, 0);
  console.log(`Beispielkind „${sample.child.name}“: ${sample.transactions.length} Buchungen, `
    + `+${income.toFixed(2)} € / −${expense.toFixed(2)} €, Guthaben ${sample.child.balance.toFixed(2)} €`);
  console.log(`Gespeichert: ${out}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
