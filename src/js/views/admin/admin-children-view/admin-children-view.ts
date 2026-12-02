// views/admin/admin-children-view/admin-children-view.ts – Logik (Kinder-Liste mit Löschen im Admin)

import '../admin.css';
import { api } from '../../../data/api.ts';
import { getState, setState } from '../../../core/state.ts';
import { isAdminUnlocked } from '../../../core/security.ts';
import { escapeHtml, getPaletteColors } from '../../../ui/utils.ts';
import { Modal, rerenderKeepingFocus } from '../../../components/modal/modal.ts';
import { Toast } from '../../../components/toast/toast.ts';
import { openChildForm } from '../../../components/child-form/child-form.ts';
import { describeError } from '../../../core/errors.ts';
import { t } from '../../../core/i18n.ts';
import { parseBlocks, render } from '../../../ui/template.ts';
import type { Child, ChildWithStatus } from '../../../domain/types.ts';
import adminChildrenHtml from './admin-children-view.html?raw';

const blocks = parseBlocks(adminChildrenHtml);

interface BoundHandler {
  el: EventTarget;
  type: string;
  fn: EventListener;
}

export default class AdminChildrenView {
  _handlers: BoundHandler[];

  constructor() {
    this._handlers = [];
  }

  // Sicherheitsprüfung: Nur authentifiziert erreichbar
  _guardAuth(): boolean {
    if (!isAdminUnlocked()) {
      location.hash = '#/admin';
      return false;
    }
    return true;
  }

  async render(): Promise<string> {
    if (!this._guardAuth()) return '<div></div>';

    let children: ChildWithStatus[] = [];
    try {
      children = await api.getChildren();
      setState({ children });
    } catch (e) {
      console.error(e);
      Toast.error(t('errors.loadFailed'), { action: { label: t('common.retry'), onClick: () => this._refresh() } });
    }

    const currency = getState().settings.currency ?? '€';

    const childItem = ({ child, currency: cur }: { child: ChildWithStatus; currency: string }): string => {
      const colors = getPaletteColors(child.colorPaletteIndex);
      return render(blocks.childItem, { child, currency: cur, colors });
    };

    return render(blocks.childrenList, { children, currency, childItem });
  }

  mount(): void {
    ['btn-admin-add-child', 'btn-admin-empty-add-child'].forEach((id) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      const h = () => this._addChild();
      btn.addEventListener('click', h);
      this._handlers.push({ el: btn, type: 'click', fn: h });
    });

    const list = document.getElementById('children-list');
    if (list) {
      const h = (e: Event): void => {
        const btn = (e.target as Element).closest<HTMLElement>('[data-action="delete"]');
        if (btn) this._deleteChild(btn.dataset.childId);
      };
      list.addEventListener('click', h);
      this._handlers.push({ el: list, type: 'click', fn: h });
    }
  }

  // Gleicher Dialog wie auf der Startseite
  async _addChild(): Promise<void> {
    if (await openChildForm()) await this._refresh();
  }

  async _deleteChild(childId: string | undefined): Promise<void> {
    const child = getState().children.find(c => c.id === childId);
    if (!child) return;

    const confirmed = await new Modal({
      title: t('child.deleteTitle'),
      content: render(blocks.confirmDelete, { child }),
      actions: [
        { label: t('common.cancel'), value: 'cancel', variant: 'secondary' },
        { label: t('common.delete'), value: 'confirm', variant: 'danger' },
      ],
    }).open();

    if (confirmed !== 'confirm') return;
    await this._doDelete(child);
  }

  async _doDelete(child: Child): Promise<void> {
    try {
      await api.deleteChild(child.id);
      Toast.success(t('child.deleted', { name: escapeHtml(child.name) }));
      await this._refresh();
    } catch (e) {
      console.error(e);
      Toast.error(describeError(e, t('child.deleteFailed')), {
        action: { label: t('common.retry'), onClick: () => this._doDelete(child) },
      });
    }
  }

  async _refresh(): Promise<void> {
    await rerenderKeepingFocus(async () => {
      const html = await this.render();
      this.unmount();
      document.getElementById('app')!.innerHTML = html;
      this.mount();
    }, () => ['#children-list [data-action="delete"]', 'main h1']);
  }
  unmount(): void {
    this._handlers.forEach(({ el, type, fn }) => el.removeEventListener(type, fn));
    this._handlers = [];
  }
}
