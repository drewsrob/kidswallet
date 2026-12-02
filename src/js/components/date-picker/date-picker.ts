// components/date-picker/date-picker.ts – Datumsauswahl im App-Stil
// Ersetzt das native Kalender-Popup von <input type="date">: Es lässt sich nicht gestalten und wird
// in Sheets bzw. kleinen Viewports abgeschnitten. Der Kalender klappt deshalb inline unter dem Feld auf.
// Das Auslöser-Element trägt den Wert („YYYY-MM-DD“) wie ein Eingabefeld (value, input/change-Events),
// damit Feldregeln und die Erkennung ungespeicherter Änderungen im Modal unverändert greifen.

import './date-picker.css';
import { getLocale } from '../../core/i18n.ts';
import { parseBlocks, render } from '../../ui/template.ts';
import { addDays, addMonths, firstDayOfWeek, monthWeeks, parseIsoDay, toIsoDay } from './calendar.ts';
import pickerHtml from './date-picker.html?raw';

const blocks = parseBlocks(pickerHtml);

export interface DatePickerOptions {
  /** ID des Auslösers – Ziel von <label for> und Feldregeln */
  id: string;
  /** „YYYY-MM-DD“ */
  value: string;
  /** spätestes wählbares Datum („YYYY-MM-DD“) */
  max?: string;
}

function formatTriggerLabel(iso: string): string {
  return new Intl.DateTimeFormat(getLocale(), { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' })
    .format(parseIsoDay(iso));
}

/** @returns HTML */
export function renderDatePicker({ id, value, max = '' }: DatePickerOptions): string {
  return render(blocks.picker, { id, value, max, label: value ? formatTriggerLabel(value) : '' });
}

/**
 * Datumsauswahl verdrahten (nach dem Einhängen ins DOM).
 * @returns Aufräumfunktion
 */
export function mountDatePicker(root: ParentNode, id: string): () => void {
  const trigger = root.querySelector<HTMLButtonElement>(`#${id}`);
  const container = trigger?.closest<HTMLElement>('[data-date-picker]');
  const panel = container?.querySelector<HTMLElement>('.date-picker__panel');
  if (!trigger || !container || !panel) return () => {};

  const max = container.dataset.max || '';
  const clamp = (iso: string) => (max && iso > max ? max : iso);
  /** Tag mit Tastaturfokus; bestimmt auch den angezeigten Monat */
  let active = trigger.value || clamp(toIsoDay(new Date()));

  const renderCalendar = () => {
    const locale = getLocale();
    const firstDay = firstDayOfWeek(locale);
    const today = toIsoDay(new Date());
    const shown = parseIsoDay(active);
    const year = shown.getFullYear();
    const month = shown.getMonth();
    const dayLabel = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const shortDay = new Intl.DateTimeFormat(locale, { weekday: 'short' });
    const longDay = new Intl.DateTimeFormat(locale, { weekday: 'long' });
    // 2023-01-01 war ein Sonntag
    const weekdays = Array.from({ length: 7 }, (_, i) => {
      const date = new Date(2023, 0, 1 + ((firstDay + i) % 7), 12);
      return { short: shortDay.format(date), long: longDay.format(date) };
    });
    const weeks = monthWeeks(year, month, firstDay).map(week => week.map(day => {
      if (day === null) return null;
      const iso = toIsoDay(new Date(year, month, day));
      return {
        day,
        iso,
        label: dayLabel.format(new Date(year, month, day, 12)),
        selected: iso === trigger.value,
        today: iso === today,
        focus: iso === active,
        disabled: !!max && iso > max,
      };
    }));
    const monthLabel = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(shown);
    const nextDisabled = !!max && addMonths(toIsoDay(new Date(year, month, 1)), 1) > max;
    panel.innerHTML = render(blocks.calendar, {
      monthLabel, weekdays, weeks, nextDisabled, today, todayDisabled: !!max && today > max,
    });
    // 5 oder 6 Wochenzeilen: Höhe kann sich beim Monatswechsel ändern
    if (isOpen()) position();
  };

  const focusActive = () => panel.querySelector<HTMLElement>(`[data-day="${active}"].date-picker__day`)?.focus();

  const isOpen = () => !panel.hidden;
  const supportsPopover = typeof panel.showPopover === 'function';
  const GAP = 6;
  const MARGIN = 8;

  // Unter dem Feld ausrichten; fehlt dort Platz, nach oben aufklappen (wie ein Menü)
  const position = () => {
    const rect = trigger.getBoundingClientRect();
    const vv = window.visualViewport;
    const viewTop = vv?.offsetTop ?? 0;
    const viewHeight = vv?.height ?? window.innerHeight;
    const viewWidth = document.documentElement.clientWidth;
    panel.style.maxHeight = '';
    const width = Math.min(rect.width, viewWidth - 2 * MARGIN);
    panel.style.width = `${width}px`;
    panel.style.left = `${Math.max(MARGIN, Math.min(rect.left, viewWidth - width - MARGIN))}px`;
    const height = panel.offsetHeight;
    const below = viewTop + viewHeight - rect.bottom - GAP - MARGIN;
    const above = rect.top - viewTop - GAP - MARGIN;
    const placeAbove = height > below && above > below;
    const space = placeAbove ? above : below;
    if (height > space) panel.style.maxHeight = `${Math.max(space, 160)}px`;
    const finalHeight = Math.min(height, Math.max(space, 160));
    panel.style.top = `${placeAbove ? rect.top - GAP - finalHeight : rect.bottom + GAP}px`;
    panel.dataset.placement = placeAbove ? 'top' : 'bottom';
  };

  let frame = 0;
  const schedulePosition = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => { if (isOpen()) position(); });
  };

  const close = ({ returnFocus = false } = {}) => {
    if (!isOpen()) return;
    if (supportsPopover && panel.matches(':popover-open')) panel.hidePopover();
    panel.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    document.removeEventListener('pointerdown', onOutsidePointer);
    window.removeEventListener('scroll', schedulePosition, true);
    window.removeEventListener('resize', schedulePosition);
    window.visualViewport?.removeEventListener('resize', schedulePosition);
    if (returnFocus) trigger.focus();
  };

  // Klick außerhalb schließt den Kalender (ohne Fokus zu verschieben)
  const onOutsidePointer = (e: PointerEvent) => {
    if (!container.contains(e.target as Node)) close();
  };

  const open = () => {
    active = trigger.value || clamp(toIsoDay(new Date()));
    renderCalendar();
    panel.hidden = false;
    // Top-Layer: liegt über dem Dialog und wird vom scrollenden Sheet nicht abgeschnitten
    if (supportsPopover) panel.showPopover();
    position();
    trigger.setAttribute('aria-expanded', 'true');
    document.addEventListener('pointerdown', onOutsidePointer);
    // Capture: auch Scrollen im Dialoginhalt verschiebt das Feld
    window.addEventListener('scroll', schedulePosition, true);
    window.addEventListener('resize', schedulePosition);
    window.visualViewport?.addEventListener('resize', schedulePosition);
    focusActive();
  };

  const select = (iso: string) => {
    const changed = trigger.value !== iso;
    trigger.value = iso;
    trigger.querySelector('.date-picker__value')!.textContent = formatTriggerLabel(iso);
    close({ returnFocus: true });
    if (!changed) return;
    trigger.dispatchEvent(new Event('input', { bubbles: true }));
    trigger.dispatchEvent(new Event('change', { bubbles: true }));
  };

  const moveTo = (iso: string) => {
    const next = clamp(iso);
    const monthChanged = next.slice(0, 7) !== active.slice(0, 7);
    active = next;
    if (monthChanged) renderCalendar();
    else {
      panel.querySelectorAll<HTMLElement>('.date-picker__day').forEach(btn => {
        btn.tabIndex = btn.dataset.day === active ? 0 : -1;
      });
    }
    focusActive();
  };

  const onClick = (e: MouseEvent) => {
    const target = e.target as Element;
    if (target.closest('.date-picker__trigger')) {
      if (isOpen()) close(); else open();
      return;
    }
    const nav = target.closest<HTMLButtonElement>('[data-nav]');
    if (nav) {
      const step = Number(nav.dataset.nav);
      active = clamp(addMonths(active, step));
      renderCalendar();
      // Fokus auf derselben Pfeiltaste halten; ist sie jetzt deaktiviert, auf den aktiven Tag
      const same = panel.querySelector<HTMLButtonElement>(`[data-nav="${step}"]`);
      if (same && !same.disabled) same.focus(); else focusActive();
      return;
    }
    const day = target.closest<HTMLButtonElement>('[data-day]');
    if (day && !day.disabled) select(day.dataset.day!);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (!isOpen()) return;
    if (e.key === 'Escape') {
      // Nur den Kalender schließen, nicht den Dialog (Modal ignoriert behandelte Ereignisse)
      e.preventDefault();
      close({ returnFocus: true });
      return;
    }
    if (!(e.target as Element).matches('.date-picker__day')) return;
    const firstDay = firstDayOfWeek(getLocale());
    const offset = (parseIsoDay(active).getDay() - firstDay + 7) % 7;
    const moves: Record<string, () => string> = {
      ArrowLeft: () => addDays(active, -1),
      ArrowRight: () => addDays(active, 1),
      ArrowUp: () => addDays(active, -7),
      ArrowDown: () => addDays(active, 7),
      Home: () => addDays(active, -offset),
      End: () => addDays(active, 6 - offset),
      PageUp: () => addMonths(active, e.shiftKey ? -12 : -1),
      PageDown: () => addMonths(active, e.shiftKey ? 12 : 1),
    };
    const move = moves[e.key];
    if (!move) return;
    e.preventDefault();
    moveTo(move());
  };

  const onFocusOut = (e: FocusEvent) => {
    const next = e.relatedTarget as Node | null;
    if (next && !container.contains(next)) close();
  };

  container.addEventListener('click', onClick);
  container.addEventListener('keydown', onKeyDown);
  container.addEventListener('focusout', onFocusOut);
  return () => {
    close();
    container.removeEventListener('click', onClick);
    container.removeEventListener('keydown', onKeyDown);
    container.removeEventListener('focusout', onFocusOut);
  };
}
