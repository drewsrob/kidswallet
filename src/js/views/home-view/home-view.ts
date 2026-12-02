// views/home-view/home-view.ts – Logik & State-Verwaltung (Startseite)
import './home-view.css';

import { api } from '../../data/api.ts';
import { getState, setState } from '../../core/state.ts';
import { Toast } from '../../components/toast/toast.ts';
import { openChildForm } from '../../components/child-form/child-form.ts';
import { getPaletteColors, animateCountUp } from '../../ui/utils.ts';
import { getHeroStatusChips, renderHeroStatusChips } from '../../components/hero-status-chips/hero-status-chips.ts';
import { parseBlocks, render } from '../../ui/template.ts';
import homeHtml from './home-view.html?raw';
import type { ChildState } from '../../domain/types.ts';

const blocks = parseBlocks(homeHtml);

interface BoundHandler {
  el: Element;
  type: string;
  fn: EventListener;
}

export default class HomeView {
  _handlers: BoundHandler[];

  constructor() {
    this._handlers = [];
  }

  async render(): Promise<string> {
    try {
      const data = await api.getState();
      setState({ children: data.children, settings: data.settings });
    } catch (e) {
      // State aus Cache verwenden
    }

    const { children, settings } = getState();
    const currency = settings.currency ?? '€';

    const childCard = ({ child, currency: cur, childIndex = 0 }: { child: ChildState; currency: string; childIndex?: number }) => {
      const colors = getPaletteColors(child.colorPaletteIndex);
      const heroChips = getHeroStatusChips(child, cur);
      return render(blocks.childCard, { child, currency: cur, colors, childIndex, heroChips, renderHeroStatusChips });
    };

    return render(blocks.main, { children, currency, childCard });
  }

  mount(): void {
    const { settings } = getState();
    const currency = settings.currency ?? '€';
    document.querySelectorAll<HTMLElement>('.child-card__balance[data-balance]').forEach(el => {
      animateCountUp(el, 0, parseFloat(el.dataset.balance!), currency);
    });

    const btnAdd = document.getElementById('btn-home-add-child');
    if (btnAdd) {
      const h = () => this._addChild();
      btnAdd.addEventListener('click', h);
      this._handlers.push({ el: btnAdd, type: 'click', fn: h });
    }

    const grid = document.getElementById('children-grid');
    if (grid) {
      const cardHandler = (e: Event) => {
        const card = (e.target as HTMLElement).closest<HTMLElement>('[data-child-id]');
        if (!card) return;
        location.hash = `#/wallet/${card.dataset.childId}`;
      };
      grid.addEventListener('click', cardHandler);
      this._handlers.push({ el: grid, type: 'click', fn: cardHandler });

      const keyHandler = (e: KeyboardEvent) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const card = (e.target as HTMLElement).closest<HTMLElement>('[data-child-id]');
        if (!card) return;
        e.preventDefault();
        location.hash = `#/wallet/${card.dataset.childId}`;
      };
      grid.addEventListener('keydown', keyHandler);
      this._handlers.push({ el: grid, type: 'keydown', fn: keyHandler as EventListener });
    }
  }

  async _addChild(): Promise<void> {
    const created = await openChildForm();
    if (!created) return;

    const app = document.getElementById('app')!;
    const html = await this.render();
    this.unmount();
    app.innerHTML = html;
    this.mount();
  }

  unmount(): void {
    this._handlers.forEach(({ el, type, fn }) => el.removeEventListener(type, fn));
    this._handlers = [];
  }
}
