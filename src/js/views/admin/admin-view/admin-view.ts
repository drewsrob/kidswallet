// views/admin/admin-view/admin-view.ts – Verwaltung (PIN-Entsperrung + Navigation)
import '../admin.css';

import { api } from '../../../data/api.ts';
import { setState } from '../../../core/state.ts';
import { isAdminUnlocked, isPinEnabled } from '../../../core/security.ts';
import { Toast } from '../../../components/toast/toast.ts';
import { describeError } from '../../../core/errors.ts';
import { t } from '../../../core/i18n.ts';
import { parseBlocks, render } from '../../../ui/template.ts';
import adminViewHtml from './admin-view.html?raw';

const blocks = parseBlocks(adminViewHtml);
const renderDashboard = () => render(blocks.dashboard, { pinEnabled: isPinEnabled() });

interface BoundHandler {
  el: EventTarget;
  type: string;
  fn: EventListener;
}

export default class AdminView {
  _handlers: BoundHandler[];

  constructor() {
    this._handlers = [];
  }

  async render(): Promise<string> {
    // Ohne aktiven PIN-Schutz öffnet sich die Verwaltung direkt
    return isAdminUnlocked() ? renderDashboard() : render(blocks.pinScreen);
  }

  mount(): void {
    if (!isAdminUnlocked()) {
      this._mountPinForm();
    } else {
      this._mountDashboard();
    }
  }

  _mountPinForm(): void {
    const form = document.getElementById('pin-form');
    if (!form) return;

    const handler = async (e: Event): Promise<void> => {
      e.preventDefault();
      const pinInput = document.getElementById('pin-input') as HTMLInputElement;
      const pinError = document.getElementById('pin-error')!;
      const submitBtn = document.getElementById('btn-pin-submit') as HTMLButtonElement;
      const pin = pinInput.value.trim();

      const showError = (msg: string): void => {
        pinError.textContent = msg;
        pinError.hidden = false;
        pinInput.setAttribute('aria-invalid', 'true');
        pinInput.value = '';
        pinInput.focus();
      };

      if (!pin) { showError(t('validation.pinRequired')); return; }

      submitBtn.disabled = true;
      submitBtn.textContent = '…';

      try {
        const { valid } = await api.verifyPin(pin);
        if (valid) {
          setState({ adminAuthenticated: true });
          pinError.hidden = true;
          document.getElementById('app')!.innerHTML = renderDashboard();
          this._mountDashboard();
        } else {
          showError(t('validation.pinWrong'));
        }
      } catch (err) {
        console.error(err);
        Toast.error(describeError(err, t('pin.checkFailed')));
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = t('management.unlock');
      }
    };

    form.addEventListener('submit', handler);
    this._handlers.push({ el: form, type: 'submit', fn: handler });
  }

  _mountDashboard(): void {
    const nav = document.querySelector('.admin-nav');
    if (nav) {
      const h = (e: Event): void => {
        const btn = (e.target as Element).closest<HTMLElement>('[data-nav]');
        if (!btn) return;
        const target = btn.dataset.nav;
        if (target === 'children') location.hash = '#/admin/children';
        if (target === 'settings') location.hash = '#/admin/settings';
        if (target === 'appearance') location.hash = '#/admin/appearance';
        if (target === 'backup') location.hash = '#/admin/backup';
        if (target === 'about') location.hash = '#/admin/about';
      };
      nav.addEventListener('click', h);
      this._handlers.push({ el: nav, type: 'click', fn: h });
    }

    const btnLogout = document.getElementById('btn-logout');
    if (btnLogout) {
      const h = () => {
        setState({ adminAuthenticated: false });
        location.hash = '#/';
      };
      btnLogout.addEventListener('click', h);
      this._handlers.push({ el: btnLogout, type: 'click', fn: h });
    }
  }

  unmount(): void {
    this._handlers.forEach(({ el, type, fn }) => el.removeEventListener(type, fn));
    this._handlers = [];
  }
}

