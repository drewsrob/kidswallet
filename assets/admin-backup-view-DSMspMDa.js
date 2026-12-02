const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/esm-1K_NwQVA.js","assets/index-BmpMK3KP.js","assets/utils-C-4ao4BG.js","assets/api-local-DAokPebY.js","assets/domain-error-DtZXVoHM.js","assets/finance-B1HQrOdM.js","assets/api-DNlN7OFn.js","assets/empty-state-BiBYmN0y.js","assets/empty-state-jCGniMSv.css","assets/modal-BGqbtEC1.js","assets/security-C8XA576a.js","assets/modal-CEgIr8n5.css","assets/errors-Dl9bl4dc.js","assets/errors-Dec72HOE.css","assets/index-V2_54rd4.css","assets/definitions-D68tcKR6.js","assets/esm-jzKZ5Oo4.js"])))=>i.map(i=>d[i]);
import{C as e,T as t,c as n}from"./utils-C-4ao4BG.js";import{t as r}from"./security-C8XA576a.js";import{i,r as a}from"./empty-state-BiBYmN0y.js";import{i as o,r as s,t as c}from"./errors-Dl9bl4dc.js";import{t as l}from"./modal-BGqbtEC1.js";import{n as u,t as d}from"./index-BmpMK3KP.js";import{a as f,c as p,i as m,n as h,o as g,r as _,s as v,t as y}from"./BackupService-BmR6MDQY.js";/* empty css              */var b=class extends Error{constructor(){super(`cancelled`),this.name=`FileTransferCancelled`}};async function x(e,t,{mimeType:n=`application/json`,title:r}={}){if(u.isNativePlatform()){let[{Filesystem:n,Directory:i,Encoding:a},{Share:o}]=await Promise.all([d(()=>import(`./esm-1K_NwQVA.js`),__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15])),d(()=>import(`./esm-jzKZ5Oo4.js`),__vite__mapDeps([16,1,2,3,4,5,6,7,8,9,10,11,12,13,14]))]),{uri:s}=await n.writeFile({path:e,data:t,directory:i.Cache,encoding:a.UTF8});try{await o.share({title:r??e,files:[s],dialogTitle:r??e})}catch(e){throw/cancel/i.test(e?.message??``)?new b:e}return}let i=URL.createObjectURL(new Blob([t],{type:n})),a=Object.assign(document.createElement(`a`),{href:i,download:e,hidden:!0});document.body.appendChild(a),a.click(),a.remove(),setTimeout(()=>URL.revokeObjectURL(i),1e3)}function S({accept:e=`application/json,.json`}={}){return new Promise((t,n)=>{let r=Object.assign(document.createElement(`input`),{type:`file`,accept:e,hidden:!0}),i=!1,a=(e,t)=>{i||(i=!0,r.remove(),e(t))};r.addEventListener(`change`,async()=>{let e=r.files?.[0];if(!e)return a(t,null);try{a(t,{name:e.name,text:await e.text()})}catch(e){a(n,e)}}),r.addEventListener(`cancel`,()=>a(t,null)),window.addEventListener(`focus`,()=>{setTimeout(()=>{r.files?.length||a(t,null)},1e3)},{once:!0}),document.body.appendChild(r),r.click()})}var C=a(`<!-- @block: main -->\r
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
`),w=class{_handlers;_busy;constructor(){this._handlers=[],this._busy=!1}_guardAuth(){return r()?!0:(location.hash=`#/admin`,!1)}_renderStatus(){let e=m();return i(C.status,{lastBackup:e?.lastBackupAt?n(e.lastBackupAt):t(`backup.never`),version:e?.version??2})}async render(){return this._guardAuth()?i(C.main,{status:this._renderStatus()}):`<div></div>`}mount(){this._on(`btn-backup-export`,()=>this._export()),this._on(`btn-backup-import`,()=>this._import())}_on(e,t){let n=document.getElementById(e);if(!n)return;let r=async()=>{if(!this._busy){this._busy=!0,n.disabled=!0;try{await t()}finally{this._busy=!1,n.disabled=!1}}};n.addEventListener(`click`,r),this._handlers.push({el:n,type:`click`,fn:r})}async _export(){try{let e=_();await x(h(new Date(e.createdAt)),p(e),{title:t(`backup.shareTitle`)}),g(e);let n=document.getElementById(`backup-status`);n&&(n.innerHTML=this._renderStatus()),s.success(t(`backup.exported`))}catch(e){if(e instanceof b)return;console.error(e),s.error(c(e,t(`backup.exportFailed`)),{action:{label:t(`common.retry`),onClick:()=>document.getElementById(`btn-backup-export`)?.click()}})}}async _import(){let r;try{r=await S({accept:`.json,application/json,text/plain,application/octet-stream`})}catch(e){console.error(e),s.error(t(`backup.readFailed`));return}if(!r)return;let a;try{a=f(r.text)}catch(e){console.warn(`Backup abgelehnt:`,e),s.error(t(`backup.errors.${e instanceof y?e.code:`invalid`}`));return}let{children:u,transactions:d}=a.data;if(await new l({title:t(`backup.confirmTitle`),icon:`alert-triangle`,describeContent:!0,content:i(C.confirmRestore,{summary:t(`backup.confirmSummary`,{date:n(a.createdAt),children:t(`backup.childrenCount`,{count:u.length}),transactions:t(`backup.transactionsCount`,{count:d.length})})}),actions:[{label:t(`common.cancel`),value:`cancel`,variant:`secondary`},{label:t(`backup.confirmAction`),value:`confirm`,variant:`danger`}]}).open()===`confirm`){try{v(a)}catch(e){console.error(e),s.error(e instanceof y?t(`backup.errors.${e.code}`):c(e,t(`backup.restoreFailed`)));return}try{await e()}catch(e){console.error(e)}o(t(`backup.restored`)),history.replaceState(null,``,`#/`),location.reload()}}unmount(){this._handlers.forEach(({el:e,type:t,fn:n})=>e.removeEventListener(t,n)),this._handlers=[]}};export{w as default};