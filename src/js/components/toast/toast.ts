// components/toast/toast.ts – Toast-Benachrichtigungen (nicht modal, blenden sich selbst aus)

import './toast.css';
import { parseBlocks, render } from '../../ui/template.ts';
import toastHtml from './toast.html?raw';

const blocks = parseBlocks(toastHtml);

const container = () => document.getElementById('toast-container');

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastOptions {
  /** Anzeigedauer in ms */
  duration?: number;
  /** z. B. „Wiederholen“ */
  action?: ToastAction;
}

const DURATIONS: Record<ToastType, number> = { success: 3000, info: 3500, warning: 5000, error: 6000 };
const ACTION_DURATION = 8000;
const ICONS: Record<ToastType, string> = { success: 'check-circle', error: 'alert-circle', info: 'info', warning: 'alert-triangle' };

/**
 * Toast anzeigen
 * @param message  HTML-String (Aufrufer escapen Nutzereingaben)
 * @returns Funktion zum vorzeitigen Ausblenden
 */
export function showToast(message: string, type: ToastType = 'info', opts: ToastOptions = {}): () => void {
  const { action } = opts;
  const duration = opts.duration ?? (action ? ACTION_DURATION : DURATIONS[type] ?? 3000);

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  // Fehler werden sofort angesagt, alles andere höflich über die Live-Region des Containers
  if (type === 'error') toast.setAttribute('role', 'alert');

  toast.innerHTML = render(blocks.toast, { iconName: ICONS[type] ?? ICONS.info, message, action });

  container()!.appendChild(toast);

  let timer: ReturnType<typeof setTimeout> | undefined;
  let removed = false;
  const dismiss = () => {
    if (removed) return;
    removed = true;
    clearTimeout(timer);
    toast.classList.add('toast-exit');
    toast.addEventListener('animationend', () => toast.remove(), { once: true });
    setTimeout(() => toast.remove(), 400);
  };
  const start = () => { clearTimeout(timer); timer = setTimeout(dismiss, duration); };
  const pause = () => clearTimeout(timer);

  start();

  // Beim Lesen (Hover) oder Bedienen (Fokus) nicht ausblenden
  toast.addEventListener('mouseenter', pause);
  toast.addEventListener('mouseleave', () => { if (!toast.contains(document.activeElement)) start(); });
  toast.addEventListener('focusin', pause);
  toast.addEventListener('focusout', (e) => { if (!toast.contains(e.relatedTarget as Node | null)) start(); });

  toast.addEventListener('click', (e) => {
    if (action && (e.target as Element).closest('.toast-action')) {
      dismiss();
      action.onClick();
      return;
    }
    dismiss();
  });

  return dismiss;
}

export const Toast = {
  show: showToast,
  success: (msg: string, opts?: ToastOptions) => showToast(msg, 'success', opts),
  error:   (msg: string, opts?: ToastOptions) => showToast(msg, 'error', opts),
  info:    (msg: string, opts?: ToastOptions) => showToast(msg, 'info', opts),
  warning: (msg: string, opts?: ToastOptions) => showToast(msg, 'warning', opts),
};

// Meldung über ein Neuladen der Seite hinweg (wird in app.ts beim Start angezeigt)
export const FLASH_KEY = 'kidswallet-flash';

export function queueFlashToast(message: string, type: ToastType = 'success'): void {
  sessionStorage.setItem(FLASH_KEY, JSON.stringify({ type, message }));
}