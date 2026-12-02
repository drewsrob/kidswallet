import{E as e,a as t,d as n}from"./utils-lCljdCG7.js";import{t as r}from"./api-local-Cu5q2K-X.js";import"./api-BlGNJYRB.js";import{n as i,t as a}from"./state-BfvwiNnZ.js";import{i as o,r as s}from"./empty-state-2ip7hP9t.js";import{n as c}from"./toast-Dozq4qMU.js";import{a as l,t as u}from"./modal-BC33II4Q.js";import{t as d}from"./security-DEYrP1tf.js";import{t as f}from"./errors-CS1dyM4c.js";import{openChildForm as p}from"./child-form-Q2F39kTF.js";/* empty css              */var m=s(`<!-- @block: childrenList -->\r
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
`),h=class{_handlers;constructor(){this._handlers=[]}_guardAuth(){return d()?!0:(location.hash=`#/admin`,!1)}async render(){if(!this._guardAuth())return`<div></div>`;let t=[];try{t=await r.getChildren(),i({children:t})}catch(t){console.error(t),c.error(e(`errors.loadFailed`),{action:{label:e(`common.retry`),onClick:()=>this._refresh()}})}let s=a().settings.currency??`€`;return o(m.childrenList,{children:t,currency:s,childItem:({child:e,currency:t})=>{let r=n(e.colorPaletteIndex);return o(m.childItem,{child:e,currency:t,colors:r})}})}mount(){[`btn-admin-add-child`,`btn-admin-empty-add-child`].forEach(e=>{let t=document.getElementById(e);if(!t)return;let n=()=>this._addChild();t.addEventListener(`click`,n),this._handlers.push({el:t,type:`click`,fn:n})});let e=document.getElementById(`children-list`);if(e){let t=e=>{let t=e.target.closest(`[data-action="delete"]`);t&&this._deleteChild(t.dataset.childId)};e.addEventListener(`click`,t),this._handlers.push({el:e,type:`click`,fn:t})}}async _addChild(){await p()&&await this._refresh()}async _deleteChild(t){let n=a().children.find(e=>e.id===t);n&&await new u({title:e(`child.deleteTitle`),content:o(m.confirmDelete,{child:n}),actions:[{label:e(`common.cancel`),value:`cancel`,variant:`secondary`},{label:e(`common.delete`),value:`confirm`,variant:`danger`}]}).open()===`confirm`&&await this._doDelete(n)}async _doDelete(n){try{await r.deleteChild(n.id),c.success(e(`child.deleted`,{name:t(n.name)})),await this._refresh()}catch(t){console.error(t),c.error(f(t,e(`child.deleteFailed`)),{action:{label:e(`common.retry`),onClick:()=>this._doDelete(n)}})}}async _refresh(){await l(async()=>{let e=await this.render();this.unmount(),document.getElementById(`app`).innerHTML=e,this.mount()},()=>[`#children-list [data-action="delete"]`,`main h1`])}unmount(){this._handlers.forEach(({el:e,type:t,fn:n})=>e.removeEventListener(t,n)),this._handlers=[]}};export{h as default};