import{T as e,a as t,d as n}from"./utils-C-4ao4BG.js";import{t as r}from"./api-local-DAokPebY.js";import"./api-DNlN7OFn.js";import{a as i,i as a,t as o}from"./security-C8XA576a.js";import{i as s,r as c}from"./empty-state-C-y2e3Sd.js";import{r as l,t as u}from"./errors-BNoHBx7J.js";import{a as d,t as f}from"./modal-HpSVmAFR.js";/* empty css              */import{t as p}from"./child-form-KHtZmOD_.js";var m=c(`<!-- @block: childrenList -->\r
<section class="view-section" aria-label="\${t('navigation.children')}">\r
  \${sectionHeader({\r
    level: 1, title: t('navigation.children'),\r
    action: { id: 'btn-admin-add-child', variant: 'primary', icon: 'plus', label: t('child.create') },\r
  })}\r
  <p class="text-muted text-sm mb-md">\r
    \${t('management.childrenIntro')}\r
  </p>\r
\r
  \${children.length > 0\r
    ? \`<ul class="admin-children-list" id="children-list" aria-label="\${t('navigation.children')}">\r
        \${children.map(child => childItem({ child, currency })).join('')}\r
      </ul>\`\r
    : renderEmptyState({\r
        icon: 'users',\r
        title: t('child.emptyTitle'),\r
        text: t('child.emptyText'),\r
        actions: [{ id: 'btn-admin-empty-add-child', label: t('child.create'), icon: 'plus' }],\r
      })}\r
</section>\r
\r
<!-- @block: childItem -->\r
<li class="admin-child-item" style="--child-color: \${colors.primary}; --child-ink: \${colors.ink}">\r
  <span class="admin-child-avatar"\r
    aria-hidden="true">\${icon(child.avatar, { size: 28 })}</span>\r
  <div class="admin-child-info">\r
    <div class="admin-child-name">\${escapeHtml(child.name)}</div>\r
    <div class="admin-child-balance">\${t('management.childBalance', { amount: formatCurrency(child.balance, currency) })}</div>\r
  </div>\r
  <div class="admin-child-actions">\r
    <button class="btn btn-ghost btn-sm"\r
      data-action="delete" data-child-id="\${child.id}" type="button"\r
      aria-label="\${t('management.deleteChildLabel', { name: escapeHtml(child.name) })}">\r
      \${icon('trash', { size: 18 })} \${t('common.delete')}\r
    </button>\r
  </div>\r
</li>\r
\r
<!-- @block: confirmDelete -->\r
<p>\${t('child.deleteMessage', { name: escapeHtml(child.name) })}</p>\r
<p class="text-danger text-sm">\r
  \${t('child.deleteWarning')}\r
</p>\r
`),h=class{_handlers;constructor(){this._handlers=[]}_guardAuth(){return o()?!0:(location.hash=`#/admin`,!1)}async render(){if(!this._guardAuth())return`<div></div>`;let t=[];try{t=await r.getChildren(),i({children:t})}catch(t){console.error(t),l.error(e(`errors.loadFailed`),{action:{label:e(`common.retry`),onClick:()=>this._refresh()}})}let o=a().settings.currency??`€`;return s(m.childrenList,{children:t,currency:o,childItem:({child:e,currency:t})=>{let r=n(e.colorPaletteIndex);return s(m.childItem,{child:e,currency:t,colors:r})}})}mount(){[`btn-admin-add-child`,`btn-admin-empty-add-child`].forEach(e=>{let t=document.getElementById(e);if(!t)return;let n=()=>this._addChild();t.addEventListener(`click`,n),this._handlers.push({el:t,type:`click`,fn:n})});let e=document.getElementById(`children-list`);if(e){let t=e=>{let t=e.target.closest(`[data-action="delete"]`);t&&this._deleteChild(t.dataset.childId)};e.addEventListener(`click`,t),this._handlers.push({el:e,type:`click`,fn:t})}}async _addChild(){await p()&&await this._refresh()}async _deleteChild(t){let n=a().children.find(e=>e.id===t);n&&await new f({title:e(`child.deleteTitle`),content:s(m.confirmDelete,{child:n}),actions:[{label:e(`common.cancel`),value:`cancel`,variant:`secondary`},{label:e(`common.delete`),value:`confirm`,variant:`danger`}]}).open()===`confirm`&&await this._doDelete(n)}async _doDelete(n){try{await r.deleteChild(n.id),l.success(e(`child.deleted`,{name:t(n.name)})),await this._refresh()}catch(t){console.error(t),l.error(u(t,e(`child.deleteFailed`)),{action:{label:e(`common.retry`),onClick:()=>this._doDelete(n)}})}}async _refresh(){await d(async()=>{let e=await this.render();this.unmount(),document.getElementById(`app`).innerHTML=e,this.mount()},()=>[`#children-list [data-action="delete"]`,`main h1`])}unmount(){this._handlers.forEach(({el:e,type:t,fn:n})=>e.removeEventListener(t,n)),this._handlers=[]}};export{h as default};