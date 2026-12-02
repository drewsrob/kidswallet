import{E as e,n as t,o as n,s as r}from"./utils-DNhBo443.js";import{t as i}from"./api-local-Cu5q2K-X.js";import"./api-BlGNJYRB.js";import{t as a}from"./state-BfvwiNnZ.js";import{i as o,r as s,t as c}from"./empty-state-CFoMAgZk.js";import{n as l}from"./toast-DiUngfVI.js";import{a as u,r as d}from"./modal-CrehhE4F.js";import{t as f}from"./errors-BmGQVTQA.js";import{a as p}from"./index-DNvaffdl.js";import{t as m}from"./allowance-form-Dnq-7hDM.js";import{r as h}from"./status-D3hKu251.js";var g=s(`<!-- @block: main -->\r
<section class="view-section" aria-label="\${t('allowance.listTitle')}">\r
  \${sectionHeader({\r
    level: 1, icon: child.avatar, title: child.name, subtitle: t('allowance.listTitle'),\r
    action: { id: 'btn-add-allowance', variant: 'primary', icon: 'plus', label: t('allowance.create') },\r
  })}\r
\r
  \${allowances.length > 0\r
    ? \`<ul class="allowance-list" id="allowance-list" aria-label="\${t('allowance.listTitle')}">\r
        \${allowances.map(a => allowanceItem({ allowance: a, currency })).join('')}\r
      </ul>\`\r
    : renderEmptyState({\r
        icon: 'clock',\r
        title: t('allowance.emptyTitle'),\r
        text: t('allowance.emptyText'),\r
        actions: [{ id: 'btn-empty-add-allowance', label: t('allowance.create'), icon: 'plus' }],\r
      })}\r
\r
  <aside class="allowance-info-note">\r
    <p class="allowance-info-note__text">\r
      \${icon('info', { size: 16 })}\r
      \${t('allowance.autoPayoutNote')}\r
    </p>\r
  </aside>\r
</section>\r
\r
<!-- @block: allowanceItem -->\r
<li class="allowance-item" data-allowance-id="\${allowance.id}">\r
  <div class="allowance-info">\r
    <div class="allowance-amount">\${formatCurrency(allowance.amount, currency)}</div>\r
    <div class="allowance-schedule">\${formatAllowanceSchedule(allowance)}</div>\r
    \${allowance.lastExecuted\r
      ? \`<div class="text-xs text-muted">\${t('allowance.lastExecuted', { date: allowance.lastExecuted })}</div>\`\r
      : ''}\r
    \${status ? \`<div class="allowance-status">\${renderStatusHint(status)}</div>\` : ''}\r
  </div>\r
  <label class="allowance-switch">\r
    <span class="allowance-switch__text" aria-hidden="true">\${allowance.isActive ? t('allowance.activeBadge') : t('allowance.pausedBadge')}</span>\r
    <span class="toggle">\r
      <input type="checkbox"\r
        \${allowance.isActive ? 'checked' : ''}\r
        role="switch" aria-label="\${t('allowance.activeToggle')}"\r
        data-action="toggle"\r
        data-allowance-id="\${allowance.id}">\r
      <span class="toggle-slider"></span>\r
    </span>\r
  </label>\r
  <footer class="card-footer">\r
    <button class="btn btn-ghost card-footer__action"\r
      data-action="edit" data-allowance-id="\${allowance.id}"\r
      aria-label="\${t('allowance.titleEdit')}"\r
      type="button">\r
      \${icon('edit', { size: 18 })}<span>\${t('common.edit')}</span>\r
    </button>\r
    <button class="btn btn-ghost card-footer__action card-footer__action--danger"\r
      data-action="delete" data-allowance-id="\${allowance.id}"\r
      aria-label="\${t('allowance.deleteLabel')}"\r
      type="button">\r
      \${icon('trash', { size: 18 })}<span>\${t('common.delete')}</span>\r
    </button>\r
  </footer>\r
</li>\r
`);function _(t){if(!t.isActive)return{tone:`attention`,icon:`clock`,text:e(`allowance.paused`)};let n=h([t]);return n&&{tone:`info`,icon:`clock`,text:n.text}}var v=class{childId;child;allowances;_handlers;_loadFailed;constructor(e){this.childId=e,this.child=null,this.allowances=[],this._handlers=[]}async render(){let{children:n,settings:r}=a();if(this.child=n.find(e=>e.id===this.childId),!this.child)return c();t(this.child.colorPaletteIndex),document.getElementById(`toolbar-title`).textContent=e(`allowance.toolbarTitle`,{name:this.child.name});try{this.allowances=await i.getAllowances(this.childId)}catch(e){console.error(e),this.allowances=[],this._loadFailed=!0}let s=r.currency??`€`;return o(g.main,{child:this.child,allowances:this.allowances,currency:s,allowanceItem:({allowance:e,currency:t})=>o(g.allowanceItem,{allowance:e,currency:t,status:_(e)})})}mount(){this._loadFailed&&(this._loadFailed=!1,l.error(e(`errors.loadFailed`),{action:{label:e(`common.retry`),onClick:()=>this._refreshAllowances()}}));for(let e of[`btn-add-allowance`,`btn-empty-add-allowance`]){let t=document.getElementById(e);if(!t)continue;let n=()=>this._showAllowanceForm();t.addEventListener(`click`,n),this._handlers.push({el:t,type:`click`,fn:n})}let t=document.getElementById(`allowance-list`);if(t){let e=e=>{let t=e.target.closest(`button[data-action]`);if(!t)return;let{action:n,allowanceId:r}=t.dataset;n===`edit`&&this._showAllowanceForm(r),n===`delete`&&this._deleteAllowance(r)},n=e=>{let t=e.target.closest(`input[data-action="toggle"]`);t&&this._toggleAllowance(t.dataset.allowanceId,t.checked)};t.addEventListener(`click`,e),t.addEventListener(`change`,n),this._handlers.push({el:t,type:`click`,fn:e}),this._handlers.push({el:t,type:`change`,fn:n})}}async _showAllowanceForm(e=null){let t=e?this.allowances.find(t=>t.id===e):null;await m(this.childId,t)&&await this._refreshAllowances()}async _toggleAllowance(t,n){let r=this.allowances.find(e=>e.id===t);if(r){if(!await p(e(n?`pin.reasons.ruleActivate`:`pin.reasons.rulePause`))){await this._refreshAllowances();return}try{await i.updateAllowance(t,{amount:r.amount,frequency:r.frequency,dayOfWeek:r.dayOfWeek,dayOfMonth:r.dayOfMonth,isActive:n}),r.isActive=n,l.success(e(n?`allowance.activated`:`allowance.pausedToast`))}catch(r){console.error(r),l.error(f(r,e(`allowance.toggleFailed`)),{action:{label:e(`common.retry`),onClick:()=>this._toggleAllowance(t,n)}})}await this._refreshAllowances()}}async _deleteAllowance(t){let i=this.allowances.find(e=>e.id===t);i&&await d(e(`allowance.deleteTitle`),e(`allowance.deleteMessage`,{amount:r(i.amount,a().settings.currency??`€`),schedule:n(i)}))&&await p(e(`pin.reasons.ruleDelete`))&&await this._doDelete(t)}async _doDelete(t){try{await i.deleteAllowance(t),l.success(e(`allowance.deleted`)),await this._refreshAllowances()}catch(n){console.error(n),l.error(f(n,e(`allowance.deleteFailed`)),{action:{label:e(`common.retry`),onClick:()=>this._doDelete(t)}})}}async _refreshAllowances(){await u(async()=>{let e=await this.render();this.unmount(),document.getElementById(`app`).innerHTML=e,this.mount()},()=>[`#btn-add-allowance`])}unmount(){this._handlers.forEach(({el:e,type:t,fn:n})=>e.removeEventListener(t,n)),this._handlers=[]}};export{v as default};