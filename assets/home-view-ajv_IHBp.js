const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/child-form-C21HEMTl.js","assets/index-Dl2jliC2.js","assets/preload-helper-BRojiQmb.js","assets/utils-BdM5uGp3.js","assets/empty-state-BtRdcztD.js","assets/empty-state-D7AFGRy1.css","assets/modal-BkmYoVTZ.js","assets/security-DEYrP1tf.js","assets/state-BfvwiNnZ.js","assets/modal-CLhYiNre.css","assets/toast-C8I9enf8.js","assets/toast-AEGgpdif.css","assets/errors-CFPXZmN7.js","assets/domain-error-BRuslSme.js","assets/api-local-BF_qPPyv.js","assets/finance-0tQ6GHoy.js","assets/api-B0m_aPC9.js","assets/index-DNZIMF9V.css","assets/child-form-CuD7b61O.css"])))=>i.map(i=>d[i]);
import{d as e,j as t,t as n}from"./utils-BdM5uGp3.js";import{t as r}from"./preload-helper-BRojiQmb.js";import{t as i}from"./api-local-BF_qPPyv.js";import"./api-B0m_aPC9.js";import{n as a,t as o}from"./state-BfvwiNnZ.js";import{i as s,r as c}from"./empty-state-BtRdcztD.js";import{n as l}from"./toast-C8I9enf8.js";import{t as u}from"./status-CMHG6mbG.js";import{n as d,t as f}from"./hero-status-chips-caRGABI-.js";var p=c(`<!-- @block: main -->\r
<section class="view-home view-section" aria-label="\${t('home.label')}">\r
\r
  \${children.length > 0\r
    ? \`<section aria-label="\${t('home.childrenLabel')}">\r
        <div class="children-grid" id="children-grid">\r
          \${children.map((child, i) => childCard({ child, currency, childIndex: i })).join('')}\r
          <button class="child-card-add" id="btn-home-add-child" type="button"\r
            style="--card-index: \${children.length}">\r
            <span class="child-card-add__icon" aria-hidden="true">\${icon('plus', { size: 28 })}</span>\r
            <span>\${t('child.create')}</span>\r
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
\${renderCard({\r
  tag: 'article',\r
  id: \`child-card-title-\${child.id}\`, icon: child.avatar,   title: child.name,\r
  subtitle: t('finance.availableBalance'),\r
  className: 'child-card hero-card',\r
  data: { 'child-id': child.id },\r
  style: \`--card-index: \${childIndex}; --card-primary: \${colors.primary}; --card-start-l: \${colors.hero.startL}; --card-end-l: \${colors.hero.endL}; --card-start-d: \${colors.hero.startD}; --card-end-d: \${colors.hero.endD}; --card-ink-l: \${colors.hero.inkL}; --card-overlay-l: \${colors.hero.overlayL}\`,\r
  body: \`\r
    <div class="child-card__balance" data-balance="\${child.balance}">\${formatCurrency(child.balance, currency)}</div>\r
    \${renderHeroStatusChips(heroChips)}\r
    \${cardGoal ? \`\r
      <div class="child-card__goals">\r
        <div class="child-card__goals-count">\${icon('target', { size: 14 })}<span>\${cardGoal.countText}</span></div>\r
        <div class="child-card__goals-row">\r
          <span class="child-card__goals-name">\${escapeHtml(cardGoal.goal.name)}</span>\r
          <span class="child-card__goals-pct">\${cardGoal.status.state === 'reached' ? icon('check-circle', { size: 14 }) : ''}\${cardGoal.progressText}</span>\r
        </div>\r
        <div class="progress-bar child-card__goals-bar" aria-hidden="true">\r
          <div class="progress-fill" style="--target-width: \${cardGoal.status.pct}%;"></div>\r
        </div>\r
      </div>\` : ''}\`,\r
  footer: [{\r
    label: t('home.open'), iconEnd: 'chevron-right', href: \`#/wallet/\${child.id}\`,\r
    ariaLabel: t('home.openLabel', { name: escapeHtml(child.name) }),\r
  }],\r
})}\r
`),m=class{_handlers;_mounted;_openingChildForm;constructor(){this._handlers=[],this._mounted=!1,this._openingChildForm=!1}async render(){try{let e=await i.getState();a({children:e.children,settings:e.settings})}catch{}let{children:t,settings:n}=o(),r=n.currency??`€`;return s(p.main,{children:t,currency:r,childCard:({child:t,currency:n,childIndex:r=0})=>{let i=e(t.colorPaletteIndex),a=f(t,n),o=u(t.goals,t.balance,n);return s(p.childCard,{child:t,currency:n,colors:i,childIndex:r,heroChips:a,renderHeroStatusChips:d,cardGoal:o})}})}mount(){this._mounted=!0;let{settings:e}=o(),t=e.currency??`€`;document.querySelectorAll(`.child-card__balance[data-balance]`).forEach(e=>{n(e,0,parseFloat(e.dataset.balance),t)});let r=document.getElementById(`btn-home-add-child`);if(r){let e=()=>this._addChild();r.addEventListener(`click`,e),this._handlers.push({el:r,type:`click`,fn:e})}let i=document.getElementById(`children-grid`);if(i){let e=e=>{let t=e.target;if(t.closest(`a, button`))return;let n=t.closest(`[data-child-id]`);n&&(location.hash=`#/wallet/${n.dataset.childId}`)};i.addEventListener(`click`,e),this._handlers.push({el:i,type:`click`,fn:e})}}async _addChild(){if(!this._openingChildForm){this._openingChildForm=!0;try{let{openChildForm:e}=await r(async()=>{let{openChildForm:e}=await import(`./child-form-C21HEMTl.js`);return{openChildForm:e}},__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18]));if(!this._mounted||!await e()||!this._mounted)return;let t=document.getElementById(`app`),n=await this.render();if(!this._mounted)return;this.unmount(),t.innerHTML=n,this.mount()}catch(e){console.error(`Kindformular konnte nicht geöffnet werden:`,e),this._mounted&&l.error(t(`errors.actionFailed`),{action:{label:t(`common.reload`),onClick:()=>location.reload()}})}finally{this._openingChildForm=!1}}}unmount(){this._mounted=!1,this._handlers.forEach(({el:e,type:t,fn:n})=>e.removeEventListener(t,n)),this._handlers=[]}};export{m as default};