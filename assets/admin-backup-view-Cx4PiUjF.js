const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/esm-CSWXHKfB.js","assets/index-16p17sdR.js","assets/utils-N-pe7lM1.js","assets/api-local-DAokPebY.js","assets/domain-error-DtZXVoHM.js","assets/finance-B1HQrOdM.js","assets/api-DNlN7OFn.js","assets/empty-state-vYACvdxL.js","assets/empty-state-Ds52dr8z.css","assets/modal-DmycZZKY.js","assets/security-C8XA576a.js","assets/errors-CcLVvcE2.js","assets/index-BnLmP7tH.css","assets/definitions-D68tcKR6.js","assets/esm-lH8rLBIT.js"])))=>i.map(i=>d[i]);
import{S as e,b as t,c as n}from"./utils-N-pe7lM1.js";import{t as r}from"./security-C8XA576a.js";import{i,r as a}from"./empty-state-vYACvdxL.js";import{i as o,r as s,t as c}from"./errors-CcLVvcE2.js";import{t as l}from"./modal-DmycZZKY.js";import{n as u,t as d}from"./index-16p17sdR.js";import{a as f,c as p,i as m,n as h,o as g,r as _,s as v,t as y}from"./BackupService-BmR6MDQY.js";/* empty css              */var b=class extends Error{constructor(){super(`cancelled`),this.name=`FileTransferCancelled`}};async function x(e,t,{mimeType:n=`application/json`,title:r}={}){if(u.isNativePlatform()){let[{Filesystem:n,Directory:i,Encoding:a},{Share:o}]=await Promise.all([d(()=>import(`./esm-CSWXHKfB.js`),__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13])),d(()=>import(`./esm-lH8rLBIT.js`),__vite__mapDeps([14,1,2,3,4,5,6,7,8,9,10,11,12]))]),{uri:s}=await n.writeFile({path:e,data:t,directory:i.Cache,encoding:a.UTF8});try{await o.share({title:r??e,files:[s],dialogTitle:r??e})}catch(e){throw/cancel/i.test(e?.message??``)?new b:e}return}let i=URL.createObjectURL(new Blob([t],{type:n})),a=Object.assign(document.createElement(`a`),{href:i,download:e,hidden:!0});document.body.appendChild(a),a.click(),a.remove(),setTimeout(()=>URL.revokeObjectURL(i),1e3)}function S({accept:e=`application/json,.json`}={}){return new Promise((t,n)=>{let r=Object.assign(document.createElement(`input`),{type:`file`,accept:e,hidden:!0}),i=!1,a=(e,t)=>{i||(i=!0,r.remove(),e(t))};r.addEventListener(`change`,async()=>{let e=r.files?.[0];if(!e)return a(t,null);try{a(t,{name:e.name,text:await e.text()})}catch(e){a(n,e)}}),r.addEventListener(`cancel`,()=>a(t,null)),window.addEventListener(`focus`,()=>{setTimeout(()=>{r.files?.length||a(t,null)},1e3)},{once:!0}),document.body.appendChild(r),r.click()})}var C=a(`<!-- @block: main -->\r
<section class="view-section view-backup" aria-labelledby="backup-title">\r
  \${sectionHeader({ level: 1, id: 'backup-title', title: t('backup.title'), subtitle: t('backup.intro') })}\r
\r
  <div class="settings-list">\r
\r
    <div class="settings-item" id="backup-status">\r
      \${status}\r
    </div>\r
\r
    <div class="settings-item">\r
      \${sectionHeader({ icon: 'download', title: t('backup.exportTitle') })}\r
      <p class="backup-text">\${t('backup.exportText')}</p>\r
      <button class="btn btn-primary" type="button" id="btn-backup-export">\r
        \${icon('download', { size: 18 })} \${t('backup.create')}\r
      </button>\r
    </div>\r
\r
    <div class="settings-item">\r
      \${sectionHeader({ icon: 'upload', title: t('backup.importTitle') })}\r
      <p class="backup-text">\${t('backup.importText')}</p>\r
      <button class="btn btn-secondary" type="button" id="btn-backup-import">\r
        \${icon('upload', { size: 18 })} \${t('backup.restore')}\r
      </button>\r
    </div>\r
\r
  </div>\r
</section>\r
\r
<!-- @block: status -->\r
\${sectionHeader({ icon: 'clock', title: t('backup.statusTitle') })}\r
<dl class="backup-status">\r
  <div class="backup-status-row">\r
    <dt>\${t('backup.lastBackup')}</dt>\r
    <dd>\${lastBackup}</dd>\r
  </div>\r
  <div class="backup-status-row">\r
    <dt>\${t('backup.version')}</dt>\r
    <dd>\${version}</dd>\r
  </div>\r
</dl>\r
\r
<!-- @block: confirmRestore -->\r
<p><strong>\${t('backup.confirmWarning')}</strong></p>\r
<p class="text-sm text-muted">\${escapeHtml(summary)}</p>\r
<p class="text-sm">\${t('backup.confirmPinNote')}</p>\r
`),w=class{_handlers;_busy;constructor(){this._handlers=[],this._busy=!1}_guardAuth(){return r()?!0:(location.hash=`#/admin`,!1)}_renderStatus(){let t=m();return i(C.status,{lastBackup:t?.lastBackupAt?n(t.lastBackupAt):e(`backup.never`),version:t?.version??2})}async render(){return this._guardAuth()?i(C.main,{status:this._renderStatus()}):`<div></div>`}mount(){this._on(`btn-backup-export`,()=>this._export()),this._on(`btn-backup-import`,()=>this._import())}_on(e,t){let n=document.getElementById(e);if(!n)return;let r=async()=>{if(!this._busy){this._busy=!0,n.disabled=!0;try{await t()}finally{this._busy=!1,n.disabled=!1}}};n.addEventListener(`click`,r),this._handlers.push({el:n,type:`click`,fn:r})}async _export(){try{let t=_();await x(h(new Date(t.createdAt)),p(t),{title:e(`backup.shareTitle`)}),g(t);let n=document.getElementById(`backup-status`);n&&(n.innerHTML=this._renderStatus()),s.success(e(`backup.exported`))}catch(t){if(t instanceof b)return;console.error(t),s.error(c(t,e(`backup.exportFailed`)),{action:{label:e(`common.retry`),onClick:()=>document.getElementById(`btn-backup-export`)?.click()}})}}async _import(){let r;try{r=await S({accept:`.json,application/json,text/plain,application/octet-stream`})}catch(t){console.error(t),s.error(e(`backup.readFailed`));return}if(!r)return;let a;try{a=f(r.text)}catch(t){console.warn(`Backup abgelehnt:`,t),s.error(e(`backup.errors.${t instanceof y?t.code:`invalid`}`));return}let{children:u,transactions:d}=a.data;if(await new l({title:e(`backup.confirmTitle`),icon:`alert-triangle`,describeContent:!0,content:i(C.confirmRestore,{summary:e(`backup.confirmSummary`,{date:n(a.createdAt),children:e(`backup.childrenCount`,{count:u.length}),transactions:e(`backup.transactionsCount`,{count:d.length})})}),actions:[{label:e(`common.cancel`),value:`cancel`,variant:`secondary`},{label:e(`backup.confirmAction`),value:`confirm`,variant:`danger`}]}).open()===`confirm`){try{v(a)}catch(t){console.error(t),s.error(t instanceof y?e(`backup.errors.${t.code}`):c(t,e(`backup.restoreFailed`)));return}try{await t()}catch(e){console.error(e)}o(e(`backup.restored`)),history.replaceState(null,``,`#/`),location.reload()}}unmount(){this._handlers.forEach(({el:e,type:t,fn:n})=>e.removeEventListener(t,n)),this._handlers=[]}};export{w as default};