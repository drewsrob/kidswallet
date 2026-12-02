// components/date-picker/calendar.ts – Reine Kalenderlogik für die Datumsauswahl (ohne DOM)
// Tage werden als lokale ISO-Tage („YYYY-MM-DD“) behandelt – wie bei <input type="date">.

const pad = (n: number) => String(n).padStart(2, '0');

/** Lokales Datum als „YYYY-MM-DD“ */
export function toIsoDay(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** „YYYY-MM-DD“ als lokales Datum (Mittag, damit Zeitumstellungen nie den Tag verschieben) */
export function parseIsoDay(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
}

export function addDays(iso: string, days: number): string {
  const date = parseIsoDay(iso);
  date.setDate(date.getDate() + days);
  return toIsoDay(date);
}

/** Monate verschieben; der Tag wird auf das Monatsende begrenzt (31.01. + 1 → 28./29.02.) */
export function addMonths(iso: string, months: number): string {
  const date = parseIsoDay(iso);
  const day = date.getDate();
  date.setDate(1);
  date.setMonth(date.getMonth() + months);
  date.setDate(Math.min(day, daysInMonth(date.getFullYear(), date.getMonth())));
  return toIsoDay(date);
}

/** @param month 0–11 */
export function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

/** Erster Wochentag der Sprache (0 = Sonntag, 1 = Montag …), Standard Montag */
export function firstDayOfWeek(locale: string): number {
  try {
    const loc = new Intl.Locale(locale) as Intl.Locale & {
      getWeekInfo?: () => { firstDay: number };
      weekInfo?: { firstDay: number };
    };
    const firstDay = (loc.getWeekInfo?.() ?? loc.weekInfo)?.firstDay;
    if (firstDay) return firstDay % 7;
  } catch { /* ältere Engines ohne Intl.Locale */ }
  return 1;
}

/**
 * Tage eines Monats in Wochenzeilen; Lücken vor dem 1. und nach dem letzten Tag sind null.
 * @param month 0–11
 * @param firstDay erster Wochentag (0 = Sonntag)
 */
export function monthWeeks(year: number, month: number, firstDay: number): (number | null)[][] {
  const lead = (new Date(year, month, 1).getDay() - firstDay + 7) % 7;
  const cells: (number | null)[] = Array.from({ length: lead }, () => null);
  for (let d = 1; d <= daysInMonth(year, month); d++) cells.push(d);
  while (cells.length % 7) cells.push(null);
  const weeks: (number | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}
