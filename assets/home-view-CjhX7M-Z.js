const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/child-form-DdWHttN9.js","assets/index-CZbwmm87.js","assets/preload-helper-BRojiQmb.js","assets/utils-Bvf3cM6C.js","assets/empty-state-CBw9ff5V.js","assets/empty-state-CU0FqOOb.css","assets/modal-Drdn3rhZ.js","assets/security-DEYrP1tf.js","assets/state-BfvwiNnZ.js","assets/modal-Z7y53B3V.css","assets/toast-rR_c1Dd2.js","assets/toast-AEGgpdif.css","assets/errors-DONA_old.js","assets/domain-error-BRuslSme.js","assets/api-local-Cu5q2K-X.js","assets/finance-B08RQFmt.js","assets/api-BlGNJYRB.js","assets/index-B76QU_dC.css","assets/child-form-CuD7b61O.css"])))=>i.map(i=>d[i]);
import{E as e,d as t,t as n}from"./utils-Bvf3cM6C.js";import{t as r}from"./preload-helper-BRojiQmb.js";import{t as i}from"./api-local-Cu5q2K-X.js";import"./api-BlGNJYRB.js";import{n as a,t as o}from"./state-BfvwiNnZ.js";import{i as s,r as c}from"./empty-state-CBw9ff5V.js";import{n as l}from"./toast-rR_c1Dd2.js";import{n as u,t as d}from"./hero-status-chips-Clc9o7Kx.js";var f=c(`<!-- @block: main -->\r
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
  style="--card-index: \${childIndex}; --card-primary: \${colors.primary}; --card-light: \${colors.light}; --card-start-l: \${colors.hero.startL}; --card-end-l: \${colors.hero.endL}; --card-start-d: \${colors.hero.startD}; --card-end-d: \${colors.hero.endD}; --card-ink-l: \${colors.hero.inkL}; --card-overlay-l: \${colors.hero.overlayL}">\r
  <div class="child-card__avatar" aria-hidden="true">\r
    \${icon(child.avatar, { size: 36 })}\r
  </div>\r
  <div class="child-card__name">\${escapeHtml(child.name)}</div>\r
  <div class="child-card__balance" data-balance="\${child.balance}">\r
    \${formatCurrency(child.balance, currency)}\r
  </div>\r
  \${renderHeroStatusChips(heroChips)}\r
</article>\r
`),p=class{_handlers;_mounted;_openingChildForm;constructor(){this._handlers=[],this._mounted=!1,this._openingChildForm=!1}async render(){try{let e=await i.getState();a({children:e.children,settings:e.settings})}catch{}let{children:e,settings:n}=o(),r=n.currency??`€`;return s(f.main,{children:e,currency:r,childCard:({child:e,currency:n,childIndex:r=0})=>{let i=t(e.colorPaletteIndex),a=d(e,n);return s(f.childCard,{child:e,currency:n,colors:i,childIndex:r,heroChips:a,renderHeroStatusChips:u})}})}mount(){this._mounted=!0;let{settings:e}=o(),t=e.currency??`€`;document.querySelectorAll(`.child-card__balance[data-balance]`).forEach(e=>{n(e,0,parseFloat(e.dataset.balance),t)});let r=document.getElementById(`btn-home-add-child`);if(r){let e=()=>this._addChild();r.addEventListener(`click`,e),this._handlers.push({el:r,type:`click`,fn:e})}let i=document.getElementById(`children-grid`);if(i){let e=e=>{let t=e.target.closest(`[data-child-id]`);t&&(location.hash=`#/wallet/${t.dataset.childId}`)};i.addEventListener(`click`,e),this._handlers.push({el:i,type:`click`,fn:e});let t=e=>{if(e.key!==`Enter`&&e.key!==` `)return;let t=e.target.closest(`[data-child-id]`);t&&(e.preventDefault(),location.hash=`#/wallet/${t.dataset.childId}`)};i.addEventListener(`keydown`,t),this._handlers.push({el:i,type:`keydown`,fn:t})}}async _addChild(){if(!this._openingChildForm){this._openingChildForm=!0;try{let{openChildForm:e}=await r(async()=>{let{openChildForm:e}=await import(`./child-form-DdWHttN9.js`);return{openChildForm:e}},__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18]));if(!this._mounted||!await e()||!this._mounted)return;let t=document.getElementById(`app`),n=await this.render();if(!this._mounted)return;this.unmount(),t.innerHTML=n,this.mount()}catch(t){console.error(`Kindformular konnte nicht geöffnet werden:`,t),this._mounted&&l.error(e(`errors.actionFailed`),{action:{label:e(`common.reload`),onClick:()=>location.reload()}})}finally{this._openingChildForm=!1}}}unmount(){this._mounted=!1,this._handlers.forEach(({el:e,type:t,fn:n})=>e.removeEventListener(t,n)),this._handlers=[]}};export{p as default};