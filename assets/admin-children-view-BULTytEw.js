import{a as e,d as t,j as n}from"./utils-BdM5uGp3.js";import{t as r}from"./api-local-BF_qPPyv.js";import"./api-B0m_aPC9.js";import{n as i,t as a}from"./state-BfvwiNnZ.js";import{i as o,r as s}from"./empty-state-BtRdcztD.js";import{n as c}from"./toast-C8I9enf8.js";import{a as l,t as u}from"./modal-BkmYoVTZ.js";import{t as d}from"./security-DEYrP1tf.js";import{t as f}from"./errors-CFPXZmN7.js";import{openChildForm as p}from"./child-form-C21HEMTl.js";/* empty css              */var m=s(`<!-- @block: childrenList -->\r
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
`),h=class{_handlers;constructor(){this._handlers=[]}_guardAuth(){return d()?!0:(location.hash=`#/admin`,!1)}async render(){if(!this._guardAuth())return`<div></div>`;let e=[];try{e=await r.getChildren(),i({children:e})}catch(e){console.error(e),c.error(n(`errors.loadFailed`),{action:{label:n(`common.retry`),onClick:()=>this._refresh()}})}let s=a().settings.currency??`€`;return o(m.childrenList,{children:e,currency:s,childItem:({child:e,currency:n})=>{let r=t(e.colorPaletteIndex);return o(m.childItem,{child:e,currency:n,colors:r})}})}mount(){[`btn-admin-add-child`,`btn-admin-empty-add-child`].forEach(e=>{let t=document.getElementById(e);if(!t)return;let n=()=>this._addChild();t.addEventListener(`click`,n),this._handlers.push({el:t,type:`click`,fn:n})});let e=document.getElementById(`children-list`);if(e){let t=e=>{let t=e.target.closest(`[data-action="delete"]`);t&&this._deleteChild(t.dataset.childId)};e.addEventListener(`click`,t),this._handlers.push({el:e,type:`click`,fn:t})}}async _addChild(){await p()&&await this._refresh()}async _deleteChild(e){let t=a().children.find(t=>t.id===e);t&&await new u({title:n(`child.deleteTitle`),content:o(m.confirmDelete,{child:t}),actions:[{label:n(`common.cancel`),value:`cancel`,variant:`secondary`},{label:n(`common.delete`),value:`confirm`,variant:`danger`}]}).open()===`confirm`&&await this._doDelete(t)}async _doDelete(t){try{await r.deleteChild(t.id),c.success(n(`child.deleted`,{name:e(t.name)})),await this._refresh()}catch(e){console.error(e),c.error(f(e,n(`child.deleteFailed`)),{action:{label:n(`common.retry`),onClick:()=>this._doDelete(t)}})}}async _refresh(){await l(async()=>{let e=await this.render();this.unmount(),document.getElementById(`app`).innerHTML=e,this.mount()},()=>[`#children-list [data-action="delete"]`,`main h1`])}unmount(){this._handlers.forEach(({el:e,type:t,fn:n})=>e.removeEventListener(t,n)),this._handlers=[]}};export{h as default};