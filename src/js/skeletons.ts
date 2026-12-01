// skeletons.ts – Skeleton-HTML für Ladezustände je View

import { parseBlocks, render } from './template.ts';
import skeletonsHtml from './skeletons.html?raw';

const blocks = parseBlocks(skeletonsHtml);

const line = (size: string) => render(blocks.line, { size });
const bar  = ()      => render(blocks.bar);
const parts = { line, bar };

// ── Startseite: Kind-Kacheln ──────────────────────────────────────────────
export function skeletonHome(): string {
  return render(blocks.home, parts);
}

// ── Wallet: Hero + Buttons + Ziele + Buchungen ────────────────────────────
export function skeletonWallet(): string {
  return render(blocks.wallet, parts);
}

// ── Sparziele: Balance + Ziel-Karten ─────────────────────────────────────
export function skeletonGoals(): string {
  return render(blocks.goals, parts);
}

// ── Admin-Liste: Kinder / Taschengeld ────────────────────────────────────
export function skeletonAdminList(): string {
  return render(blocks.adminList, parts);
}
