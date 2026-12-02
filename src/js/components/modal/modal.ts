// components/modal/modal.ts – Promise-basiertes Modal mit Fokusverwaltung und Inline-Fehlern

import './modal.css';
import { t } from '../../core/i18n.ts';
import { isPinEnabled } from '../../core/security.ts';
import { parseBlocks, render } from '../../ui/template.ts';
import modalHtml from './modal.html?raw';

const blocks = parseBlocks(modalHtml);

// Anzahl offener Modals – Hintergrund bleibt gesperrt, solange mindestens eines offen ist
let openCount = 0;
let titleSeq = 0;
// Offene Dialoge (oberster zuletzt) – nur der oberste reagiert auf Tastatur
const stack: HTMLElement[] = [];
const returnFocus = new WeakMap<Element, Element | null>();
// Schließwunsch ohne Button (Escape, Android-Zurück) – prüft ungespeicherte Eingaben
const dismissers = new WeakMap<Element, (value: string) => void>();
// Rücksprungziel des zuletzt geschlossenen Dialogs
let lastReturnFocus: Element | null | undefined = null;

const FOCUS_DATA_KEYS = ['action', 'goalId', 'allowanceId', 'childId', 'transactionId'];

// Selektor, mit dem sich ein Element nach dem Neu-Rendern wiederfinden lässt
function focusSelector(el: Element | null | undefined): string | null {
  if (!(el instanceof HTMLElement) || el === document.body) return null;
  if (el.id) return `#${CSS.escape(el.id)}`;
  const parts = FOCUS_DATA_KEYS
    .filter(key => el.dataset[key] != null)
    .map(key => `[data-${key.replace(/[A-Z]/g, c => `-${c.toLowerCase()}`)}="${CSS.escape(el.dataset[key]!)}"]`);
  return parts.length ? parts.join('') : null;
}

/**
 * Ansicht neu rendern und den Tastaturfokus auf das entsprechende Element im neuen DOM
 * zurücksetzen (z. B. den Button, der einen Dialog geöffnet hat).
 * @param fallbacks
 *   Ersatzziele, falls das ursprüngliche Element nach dem Rendern fehlt (z. B. gelöschter Eintrag)
 */
export async function rerenderKeepingFocus(
  rerender: () => Promise<unknown> | unknown,
  fallbacks: (selector: string) => string[] = () => [],
): Promise<void> {
  const active = document.activeElement;
  const closingOverlay = active?.closest?.('.modal-overlay[data-closing]');
  const origin = closingOverlay ? returnFocus.get(closingOverlay)
    : active === document.body ? lastReturnFocus
    : active;
  const selector = focusSelector(origin);

  await rerender();

  if (!selector) return;
  for (const sel of [selector, ...fallbacks(selector)]) {
    const el = document.querySelector<HTMLElement>(sel);
    if (!el || el.offsetParent === null) continue;
    // Überschriften als Ersatzziel programmatisch fokussierbar machen
    if (/^H[1-6]$/.test(el.tagName) && !el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
    return;
  }
}

function lockScroll() {
  if (openCount++ === 0) document.documentElement.classList.add('modal-open');
}

// Bottom-Sheets mit Ausblend-Animation entfernen; übrige Dialoge sofort
function removeOverlay(overlay: HTMLElement): void {
  if (!overlay.classList.contains('modal-overlay--sheet')) { overlay.remove(); return; }
  overlay.classList.add('modal-overlay--leaving');
  const animations = overlay.getAnimations({ subtree: true });
  if (animations.length === 0) { overlay.remove(); return; }
  Promise.allSettled(animations.map(a => a.finished)).then(() => overlay.remove());
  // Sicherheitsnetz, falls die Animation nie abgeschlossen wird (z. B. Tab im Hintergrund)
  setTimeout(() => overlay.remove(), 600);
}

function unlockScroll() {
  openCount = Math.max(0, openCount - 1);
  if (openCount === 0) document.documentElement.classList.remove('modal-open');
}

// Werte, die einen Dialog ohne Validierung/Speichern schließen
const DISMISS_VALUES = new Set<string | undefined>(['cancel', 'close', 'backdrop', 'escape', 'back']);

// Formularzustand eines Sheets: Eingabewerte und Auswahl in Pickern (Suchfelder zählen nicht)
function formSnapshot(root: ParentNode): string {
  // button[value]: wertführende Auslöser wie die Datumsauswahl
  const els = root.querySelectorAll<HTMLInputElement>('input:not([type="search"]), select, textarea, [aria-pressed], button[value]');
  return JSON.stringify([...els].map(el => {
    if (el.matches('[aria-pressed]')) return el.getAttribute('aria-pressed');
    return el.type === 'checkbox' || el.type === 'radio' ? el.checked : el.value;
  }));
}

/**
 * Obersten offenen Dialog wie über „Abbrechen“ schließen (z. B. Android-Zurück-Taste).
 * Sheets mit ungespeicherten Eingaben fragen vorher nach.
 * @returns true, wenn ein Dialog offen war und die Aktion übernommen hat
 */
export function dismissTopModal(): boolean {
  const top = stack[stack.length - 1];
  if (!top) return false;
  dismissers.get(top)?.('back');
  return true;
}

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Fehlermeldung direkt unter einem Formularfeld anzeigen (WCAG: Fehler identifizieren).
 * Standardmäßig verschwindet die Meldung, sobald das Feld geändert wird.
 * @param options  autoClear: false = Meldung wird vom Aufrufer verwaltet (Live-Validierung)
 */
export function setFieldError(
  root: ParentNode,
  inputId: string,
  message: string,
  { autoClear = true }: { autoClear?: boolean } = {},
): void {
  const input = root.querySelector(`#${inputId}`);
  if (!input) return;
  const errId = `${inputId}-error`;
  let err = root.querySelector<HTMLElement>(`#${errId}`);
  if (!err) {
    err = document.createElement('p');
    err.className = 'form-error';
    err.id = errId;
    // role="alert": Screenreader lesen die Meldung sofort vor, auch während der Eingabe
    err.setAttribute('role', 'alert');
    // Bei Feldern mit Einheit (z. B. „€“) unter dem gesamten Eingabeblock einfügen
    (input.closest('.input-affix') ?? input).insertAdjacentElement('afterend', err);
  }
  // Nur bei geänderter Meldung neu schreiben, damit sie nicht bei jedem Tastendruck erneut vorgelesen wird
  if (err.dataset.message !== message) {
    err.dataset.message = message;
    err.innerHTML = render(blocks.errorMessage, { size: 16 });
    err.lastElementChild!.textContent = message;
  }
  input.setAttribute('aria-invalid', 'true');
  const describedBy = (input.getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean);
  if (!describedBy.includes(errId)) input.setAttribute('aria-describedby', [...describedBy, errId].join(' '));

  if (!autoClear) return;
  const clear = () => clearFieldError(root, inputId);
  input.addEventListener('input', clear, { once: true });
  input.addEventListener('change', clear, { once: true });
}

export function clearFieldError(root: ParentNode, inputId: string): void {
  const input = root.querySelector(`#${inputId}`);
  const errId = `${inputId}-error`;
  root.querySelector(`#${errId}`)?.remove();
  if (!input) return;
  input.removeAttribute('aria-invalid');
  const rest = (input.getAttribute('aria-describedby') ?? '').split(' ').filter(id => id && id !== errId);
  if (rest.length) input.setAttribute('aria-describedby', rest.join(' '));
  else input.removeAttribute('aria-describedby');
}

export interface ModalAction {
  label: string;
  value: string;
  /** Button-Stil, z. B. 'primary', 'secondary', 'danger', 'ghost' (Standard: 'secondary') */
  variant?: string;
  /** Schloss-Symbol anzeigen, falls der PIN-Schutz aktiv ist */
  pin?: boolean;
}

export interface ModalContext {
  root: HTMLElement;
  fieldError: (inputId: string, message: string) => void;
}

/** Feldregel: liefert die Fehlermeldung oder '' */
export type ModalFieldRule = (value: string, root: HTMLElement) => string;

export interface ModalOptions<R = unknown> {
  title: string;
  /** Kurze Erklärung unter dem Titel (HTML-String) */
  subtitle?: string;
  /** Icon-Name für den Dialog-Header */
  icon?: string;
  /** Farbliche Akzentuierung des Dialogs, z. B. 'earn', 'spend', 'rule', 'goal' */
  tone?: string;
  /** HTML-String */
  content: string;
  actions?: ModalAction[];
  /** Selektor für den initialen Fokus; standardmäßig erstes Textfeld oder erste Aktion. */
  initialFocus?: string;
  /**
   * Feldregeln (Input-ID → Fehlermeldung oder ''). Werden live während der Eingabe,
   * beim Verlassen des Feldes und vor dem Speichern geprüft; ausgeblendete/deaktivierte Felder zählen nicht.
   */
  fields?: Record<string, ModalFieldRule>;
  /** Zusätzliche synchrone Prüfung vor dem Schließen; `false` hält den Dialog offen. */
  validate?: (value: string, ctx: ModalContext) => boolean | void;
  /**
   * Asynchrones Speichern; wirft es, bleibt der Dialog mit Fehlermeldung offen,
   * liefert es `false`, bleibt er ohne Meldung offen (Feldfehler selbst setzen).
   */
  submit?: (value: string, ctx: ModalContext) => Promise<R | false | void> | R | false | void;
  /** Text für fehlgeschlagenes Speichern */
  errorMessage?: (err: unknown) => string;
  /** Schlüssel aus helpTopics.ts – zeigt ein Fragezeichen im Header */
  help?: string;
  /**
   * Bottom-Sheet („Anzeigen, Erfassen, Bearbeiten“): auf kleinen
   * Bildschirmen von unten, schließt nur über Buttons – nie per Klick auf den Hintergrund.
   * Ohne sheet: klassischer Dialog („Bestätigen, Absichern, Löschen“).
   */
  sheet?: boolean;
  /** Inhalt dient Screenreadern als Dialogbeschreibung */
  describeContent?: boolean;
  /**
   * false = schließt nur über die Aktions-Buttons
   * (nicht per Escape, Hintergrund oder Zurück-Taste) – für Entscheidungen, die getroffen werden müssen
   */
  dismissible?: boolean;
}

/** R = Ergebnistyp von submit() */
export class Modal<R = unknown> {
  title: string;
  subtitle: string;
  headerIcon: string | null;
  tone: string | null;
  help: string | null;
  sheet: boolean;
  describeContent: boolean;
  dismissible: boolean;
  content: string;
  actions: ModalAction[];
  initialFocus: string | null;
  fields: Record<string, ModalFieldRule>;
  validate: ModalOptions<R>['validate'] | null;
  submit: ModalOptions<R>['submit'] | null;
  errorMessage: (err: unknown) => string;
  /** Rückgabewert von submit() nach erfolgreichem Speichern */
  result: R | undefined;

  constructor({ title, subtitle, icon: headerIcon, tone, content, actions, initialFocus, fields, validate, submit, errorMessage, help, sheet, describeContent, dismissible }: ModalOptions<R>) {
    this.title = title;
    this.subtitle = subtitle ?? '';
    this.headerIcon = headerIcon ?? null;
    this.tone = tone ?? null;
    this.help = help ?? null;
    this.sheet = Boolean(sheet);
    this.describeContent = Boolean(describeContent);
    this.dismissible = dismissible ?? true;
    this.content = content;
    this.actions = actions ?? [{ label: t('common.close'), value: 'close', variant: 'secondary' }];
    this.initialFocus = initialFocus ?? null;
    this.fields = fields ?? {};
    this.validate = validate ?? null;
    this.submit = submit ?? null;
    this.errorMessage = errorMessage ?? (() => t('errors.actionFailed'));
    this.result = undefined;
  }

  /**
   * Modal öffnen und auf Benutzeraktion warten
   * @returns Wert des geklickten Buttons
   */
  open(): Promise<string> {
    return new Promise<string>((resolve) => {
      const titleId = `modal-title-${++titleSeq}`;
      // Folgt ein Dialog direkt auf einen sich schließenden (z. B. PIN → Formular),
      // übernimmt er dessen Rücksprungziel statt des gleich entfernten Feldes.
      const activeEl = document.activeElement;
      const closingOverlay = activeEl?.closest?.('.modal-overlay[data-closing]');
      const previousFocus = ((closingOverlay && returnFocus.get(closingOverlay)) || activeEl) as HTMLButtonElement | null;

      const overlay = document.createElement('div');
      overlay.className = `modal-overlay${this.sheet ? ' modal-overlay--sheet' : ''}`;
      returnFocus.set(overlay, previousFocus);
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-labelledby', titleId);
      const subtitleId = `${titleId}-desc`;
      const contentId = `${titleId}-content`;
      const describedBy = [this.subtitle && subtitleId, this.describeContent && contentId].filter(Boolean).join(' ');
      if (describedBy) overlay.setAttribute('aria-describedby', describedBy);

      overlay.innerHTML = render(blocks.dialog, {
        tone: this.tone,
        headerIcon: this.headerIcon,
        help: this.help,
        title: this.title,
        titleId,
        subtitle: this.subtitle,
        subtitleId,
        content: this.content,
        contentId,
        // Schloss nur, wenn tatsächlich eine PIN abgefragt wird
        actions: this.actions.map(a => ({ ...a, pin: a.pin && isPinEnabled() })),
      });

      const modalEl = overlay.querySelector<HTMLElement>('.modal')!;
      const contentEl = overlay.querySelector<HTMLElement>('.modal-content')!;
      const errorEl = overlay.querySelector<HTMLElement>('.modal-error')!;
      const buttons = [...overlay.querySelectorAll<HTMLButtonElement>('.modal-actions [data-value]')];
      let firstInvalid: HTMLElement | null = null;

      const ctx: ModalContext = {
        root: modalEl,
        fieldError: (inputId, message) => {
          setFieldError(modalEl, inputId, message);
          firstInvalid ??= modalEl.querySelector<HTMLElement>(`#${inputId}`);
        },
      };

      const showError = (message: string) => {
        errorEl.innerHTML = render(blocks.errorMessage, { size: 18 });
        errorEl.lastElementChild!.textContent = message;
        errorEl.hidden = false;
      };
      const hideError = () => { errorEl.hidden = true; errorEl.textContent = ''; };

      // ── Feldregeln: live prüfen ──────────────────────────────────────────
      const rules = this.fields;
      /** @returns true, wenn das Feld gültig ist (oder ausgeblendet/deaktiviert) */
      const checkField = (id: string, { whileTyping = false } = {}): boolean => {
        const input = modalEl.querySelector<HTMLInputElement>(`#${id}`);
        if (!input || input.matches(':disabled') || input.closest('[hidden]')) { clearFieldError(modalEl, id); return true; }
        const message = rules[id](input.value, modalEl);
        if (!message) { clearFieldError(modalEl, id); return true; }
        // Beim Tippen ein (noch) leeres Feld nicht anmahnen – erst beim Verlassen/Speichern
        if (whileTyping && !input.value.trim() && input.getAttribute('aria-invalid') !== 'true') return true;
        setFieldError(modalEl, id, message, { autoClear: false });
        return false;
      };
      const checkAllFields = () => {
        let ok = true;
        for (const id of Object.keys(rules)) {
          if (!checkField(id)) { ok = false; firstInvalid ??= modalEl.querySelector<HTMLElement>(`#${id}`); }
        }
        return ok;
      };

      modalEl.addEventListener('input', (e) => {
        const target = e.target as HTMLElement;
        if (target.id in rules) checkField(target.id, { whileTyping: true });
      });
      modalEl.addEventListener('change', (e) => {
        // Abhängige Felder (z. B. Tag im Monat bei Häufigkeit „Monatlich“) neu bewerten
        if ((e.target as Element).matches('select')) {
          for (const id of Object.keys(rules)) {
            if (modalEl.querySelector(`#${id}`)?.getAttribute('aria-invalid') === 'true') checkField(id);
          }
        }
      });
      modalEl.addEventListener('focusout', (e) => {
        const target = e.target as HTMLElement;
        const related = e.relatedTarget as HTMLElement | null;
        if (!(target.id in rules) || closed) return;
        // Beim Abbrechen oder Öffnen der Kontexthilfe keine Fehlermeldung aufblitzen lassen
        if (DISMISS_VALUES.has(related?.dataset?.value) || related?.matches?.('[data-help]')) return;
        checkField(target.id);
      });

      let closed = false;
      let busy = false;

      const close = (value: string) => {
        if (closed) return;
        closed = true;
        lastReturnFocus = previousFocus;
        overlay.dataset.closing = '';
        document.removeEventListener('keydown', onKeyDown);
        stack.splice(stack.indexOf(overlay), 1);
        resolve(value);
        // Overlay erst nach allen Microtasks entfernen, damit await-Aufrufer
        // noch Formularwerte aus dem Modal-DOM lesen können.
        setTimeout(() => {
          removeOverlay(overlay);
          unlockScroll();
          if (stack.length === 0) {
            if (previousFocus && document.contains(previousFocus)) previousFocus.focus({ preventScroll: true });
            return;
          }
          // Gestapelter Dialog (z. B. PIN über Formular): Fokus zurück in den darunterliegenden Dialog
          const top = stack[stack.length - 1];
          if (top.contains(document.activeElement)) return;
          const back = previousFocus && top.contains(previousFocus) && !previousFocus.disabled
            ? previousFocus
            : top.querySelector<HTMLElement>('.form-input, .form-select, button:not(:disabled)');
          back?.focus({ preventScroll: true });
        }, 0);
      };

      const setBusy = (state: boolean) => {
        busy = state;
        modalEl.setAttribute('aria-busy', String(state));
        buttons.forEach(b => { b.disabled = state; });
      };

      const trigger = async (value: string) => {
        if (busy) return;
        if (DISMISS_VALUES.has(value)) { close(value); return; }

        firstInvalid = null;
        hideError();
        const fieldsOk = checkAllFields();
        const extraOk = !this.validate || this.validate(value, ctx) !== false;
        if (!fieldsOk || !extraOk) {
          // Cast: TS kennt die Zuweisung in den Callbacks nicht und verengt sonst auf null
          (firstInvalid as HTMLElement | null)?.focus();
          return;
        }
        if (this.submit) {
          setBusy(true);
          let res;
          try {
            res = await this.submit(value, ctx);
          } catch (err) {
            console.error(err);
            setBusy(false);
            showError(this.errorMessage(err));
            return;
          }
          setBusy(false);
          // false = fachlich abgelehnt (z. B. falsche PIN) – Feldfehler wurde gesetzt
          if (res === false) { (firstInvalid as HTMLElement | null)?.focus(); return; }
          this.result = res as R | undefined;
        }
        close(value);
      };

      // Ausgangszustand erst nach dem synchronen Einhängen der Picker durch den Aufrufer festhalten
      let initialState: string | null = null;
      queueMicrotask(() => { initialState = formSnapshot(contentEl); });
      const isDirty = () => initialState !== null && formSnapshot(contentEl) !== initialState;

      let confirmingDiscard = false;
      const requestDismiss = async (value: string) => {
        if (busy || closed || confirmingDiscard || !this.dismissible) return;
        if (this.sheet && isDirty()) {
          confirmingDiscard = true;
          const choice = await new Modal({
            title: t('dialog.discardTitle'),
            content: render(blocks.paragraph, { text: t('dialog.discardMessage') }),
            describeContent: true,
            actions: [
              { label: t('dialog.discardKeep'), value: 'cancel', variant: 'secondary' },
              { label: t('dialog.discardConfirm'), value: 'discard', variant: 'danger' },
            ],
          }).open();
          confirmingDiscard = false;
          if (choice !== 'discard') return;
        }
        close(value);
      };
      dismissers.set(overlay, requestDismiss);

      overlay.addEventListener('click', (e) => {
        const btn = (e.target as Element).closest<HTMLElement>('.modal-actions [data-value]');
        if (btn && overlay.contains(btn)) { trigger(btn.dataset.value!); return; }
        // Klick neben den Dialog schließt nur klassische Dialoge – Sheets schützen Eingaben
        if (e.target === overlay && !busy && !this.sheet && this.dismissible) close('backdrop');
      });

      const primaryAction = () =>
        [...this.actions].reverse().find(a => !DISMISS_VALUES.has(a.value) && (a.variant === 'primary' || a.variant === 'danger'));

      const onKeyDown = (e: KeyboardEvent) => {
        // Nur das oberste Modal reagiert
        if (stack[stack.length - 1] !== overlay) return;
        // Bereits von einem Feld behandelt (z. B. Escape/Enter in der Symbolsuche)
        if (e.defaultPrevented) return;

        if (e.key === 'Escape') {
          requestDismiss('escape');
          return;
        }

        // Enter in einem Eingabefeld löst die Primäraktion aus
        if (e.key === 'Enter' && (e.target as Element).matches?.('input:not([type="color"]):not([type="checkbox"]):not([type="radio"]), select')) {
          const primary = primaryAction();
          if (primary) { e.preventDefault(); trigger(primary.value); }
          return;
        }

        // Fokus im Dialog halten
        if (e.key === 'Tab') {
          const items = [...modalEl.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(el => el.offsetParent !== null);
          if (!items.length) return;
          const first = items[0];
          const last = items[items.length - 1];
          if (e.shiftKey && (document.activeElement === first || !modalEl.contains(document.activeElement))) {
            e.preventDefault(); last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault(); first.focus();
          }
        }
      };
      document.addEventListener('keydown', onKeyDown);

      document.body.appendChild(overlay);
      stack.push(overlay);
      lockScroll();

      // Sofort fokussieren (nicht per requestAnimationFrame – das wird in Hintergrund-Tabs
      // ausgesetzt und lässt den Fokus sonst auf dem auslösenden Button stehen).
      // Ohne explizites Ziel: erstes Eingabefeld, sonst erste Aktion (in Bestätigungen „Abbrechen“).
      const target = (this.initialFocus ? modalEl.querySelector<HTMLElement>(this.initialFocus) : null)
        ?? modalEl.querySelector<HTMLElement>('.form-input, .form-select') ?? buttons[0];
      target?.focus({ preventScroll: true });
    });
  }
}

/**
 * Bestätigungsdialog (z. B. vor dem Löschen)
 * @param message  HTML-String
 * @param confirmLabel  Standard: „Löschen“
 */
export async function confirm(title: string, message: string, confirmLabel: string = t('common.delete')): Promise<boolean> {
  const result = await new Modal({
    title,
    content: render(blocks.paragraph, { text: message }),
    actions: [
      { label: t('common.cancel'), value: 'cancel', variant: 'secondary' },
      { label: confirmLabel, value: 'confirm', variant: 'danger' },
    ],
  }).open();
  return result === 'confirm';
}