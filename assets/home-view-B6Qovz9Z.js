import{d as e,t}from"./utils-C-4ao4BG.js";import{t as n}from"./api-local-DAokPebY.js";import"./api-DNlN7OFn.js";import{a as r,i}from"./security-C8XA576a.js";import{i as a,r as o}from"./empty-state-BiBYmN0y.js";import"./errors-Dl9bl4dc.js";import{t as s}from"./child-form-C-1o6hel.js";import{n as c,t as l}from"./hero-status-chips-6gb9y4hZ.js";var u=o(`<!-- @block: main -->\r
<section class="view-home view-section" aria-label="\${t('home.label')}">\r
\r
  \${children.length > 0\r
    ? \`<section aria-label="\${t('home.childrenLabel')}">\r
        <div class="children-grid" id="children-grid">\r
          \${children.map((child, i) => childCard({ child, currency, childIndex: i })).join('')}\r
          <button class="child-card child-card--add" id="btn-home-add-child" type="button"\r
            style="--card-index: \${children.length}" aria-label="\${t('child.create')}">\r
            <span class="child-card__avatar" aria-hidden="true">\${icon('plus', { size: 36 })}</span>\r
            <span class="child-card__name">\${t('child.create')}</span>\r
          </button>\r
        </div>\r
      </section>\`\r
    : renderEmptyState({\r
        icon: 'users',\r
        title: t('child.emptyTitle'),\r
        text: t('child.emptyText'),\r
        actions: [{ id: 'btn-home-add-child', label: t('child.create'), icon: 'plus' }],\r
      })}\r
\r
</section>\r
\r
<!-- @block: childCard -->\r
<article\r
  class="child-card"\r
  data-child-id="\${child.id}"\r
  role="button"\r
  tabindex="0"\r
  aria-label="\${escapeHtml([t('home.cardLabel', { name: child.name, balance: formatCurrency(child.balance, currency) }), ...heroChips].join(', '))}"\r
  style="--card-index: \${childIndex}; --card-primary: \${colors.primary}; --card-light: \${colors.light}; --card-start-l: \${colors.hero.startL}; --card-end-l: \${colors.hero.endL}; --card-start-d: \${colors.hero.startD}; --card-end-d: \${colors.hero.endD}; --card-ink-l: \${colors.hero.inkL}">\r
  <div class="child-card__avatar" aria-hidden="true">\r
    \${icon(child.avatar, { size: 36 })}\r
  </div>\r
  <div class="child-card__name">\${escapeHtml(child.name)}</div>\r
  <div class="child-card__balance" data-balance="\${child.balance}">\r
    \${formatCurrency(child.balance, currency)}\r
  </div>\r
  \${renderHeroStatusChips(heroChips)}\r
</article>\r
`),d=class{_handlers;constructor(){this._handlers=[]}async render(){try{let e=await n.getState();r({children:e.children,settings:e.settings})}catch{}let{children:t,settings:o}=i(),s=o.currency??`€`;return a(u.main,{children:t,currency:s,childCard:({child:t,currency:n,childIndex:r=0})=>{let i=e(t.colorPaletteIndex),o=l(t,n);return a(u.childCard,{child:t,currency:n,colors:i,childIndex:r,heroChips:o,renderHeroStatusChips:c})}})}mount(){let{settings:e}=i(),n=e.currency??`€`;document.querySelectorAll(`.child-card__balance[data-balance]`).forEach(e=>{t(e,0,parseFloat(e.dataset.balance),n)});let r=document.getElementById(`btn-home-add-child`);if(r){let e=()=>this._addChild();r.addEventListener(`click`,e),this._handlers.push({el:r,type:`click`,fn:e})}let a=document.getElementById(`children-grid`);if(a){let e=e=>{let t=e.target.closest(`[data-child-id]`);t&&(location.hash=`#/wallet/${t.dataset.childId}`)};a.addEventListener(`click`,e),this._handlers.push({el:a,type:`click`,fn:e});let t=e=>{if(e.key!==`Enter`&&e.key!==` `)return;let t=e.target.closest(`[data-child-id]`);t&&(e.preventDefault(),location.hash=`#/wallet/${t.dataset.childId}`)};a.addEventListener(`keydown`,t),this._handlers.push({el:a,type:`keydown`,fn:t})}}async _addChild(){if(!await s())return;let e=document.getElementById(`app`),t=await this.render();this.unmount(),e.innerHTML=t,this.mount()}unmount(){this._handlers.forEach(({el:e,type:t,fn:n})=>e.removeEventListener(t,n)),this._handlers=[]}};export{d as default};