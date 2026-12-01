// skeletons.js – Skeleton-HTML für Ladezustände je View

import { parseBlocks, render } from './template.js';
import skeletonsHtml from './skeletons.html?raw';

const blocks = parseBlocks(skeletonsHtml);

const line = (size) => render(blocks.line, { size });
const bar  = ()      => render(blocks.bar);
const parts = { line, bar };

// ── Startseite: Kind-Kacheln ──────────────────────────────────────────────
export function skeletonHome() {
  return render(blocks.home, parts);
}

// ── Wallet: Hero + Buttons + Ziele + Buchungen ────────────────────────────
export function skeletonWallet() {
  return render(blocks.wallet, parts);
}

// ── Sparziele: Balance + Ziel-Karten ─────────────────────────────────────
export function skeletonGoals() {
  return render(blocks.goals, parts);
}

// ── Admin-Liste: Kinder / Taschengeld ────────────────────────────────────
export function skeletonAdminList() {
  return render(blocks.adminList, parts);
}
