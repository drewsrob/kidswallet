const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/esm-BV9rySsS.js","assets/index-DNvaffdl.js","assets/preload-helper-BRojiQmb.js","assets/utils-DNhBo443.js","assets/empty-state-CFoMAgZk.js","assets/empty-state-CNpN3gPb.css","assets/modal-CrehhE4F.js","assets/security-DEYrP1tf.js","assets/state-BfvwiNnZ.js","assets/modal-Z7y53B3V.css","assets/toast-DiUngfVI.js","assets/toast-BN3eP90i.css","assets/errors-BmGQVTQA.js","assets/domain-error-BRuslSme.js","assets/api-local-Cu5q2K-X.js","assets/finance-B08RQFmt.js","assets/api-BlGNJYRB.js","assets/index-xOr4xBd4.css","assets/definitions-C55uNlS8.js","assets/esm-LFIUJZyJ.js"])))=>i.map(i=>d[i]);
import{E as e,c as t,w as n}from"./utils-DNhBo443.js";import{t as r}from"./preload-helper-BRojiQmb.js";import{i,r as a}from"./empty-state-CFoMAgZk.js";import{n as o,r as s}from"./toast-DiUngfVI.js";import{t as c}from"./modal-CrehhE4F.js";import{t as l}from"./security-DEYrP1tf.js";import{t as u}from"./errors-BmGQVTQA.js";import{t as d}from"./index-DNvaffdl.js";import{a as f,c as p,i as m,n as h,o as g,r as _,s as v,t as y}from"./BackupService-pYVER6-x.js";/* empty css              */var b=class extends Error{constructor(){super(`cancelled`),this.name=`FileTransferCancelled`}};async function x(e,t,{mimeType:n=`application/json`,title:i}={}){if(d.isNativePlatform()){let[{Filesystem:n,Directory:a,Encoding:o},{Share:s}]=await Promise.all([r(()=>import(`./esm-BV9rySsS.js`),__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18])),r(()=>import(`./esm-LFIUJZyJ.js`),__vite__mapDeps([19,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17]))]),{uri:c}=await n.writeFile({path:e,data:t,directory:a.Cache,encoding:o.UTF8});try{await s.share({title:i??e,files:[c],dialogTitle:i??e})}catch(e){throw/cancel/i.test(e?.message??``)?new b:e}return}let a=URL.createObjectURL(new Blob([t],{type:n})),o=Object.assign(document.createElement(`a`),{href:a,download:e,hidden:!0});document.body.appendChild(o),o.click(),o.remove(),setTimeout(()=>URL.revokeObjectURL(a),1e3)}function S({accept:e=`application/json,.json`}={}){return new Promise((t,n)=>{let r=Object.assign(document.createElement(`input`),{type:`file`,accept:e,hidden:!0}),i=!1,a=(e,t)=>{i||(i=!0,r.remove(),e(t))};r.addEventListener(`change`,async()=>{let e=r.files?.[0];if(!e)return a(t,null);try{a(t,{name:e.name,text:await e.text()})}catch(e){a(n,e)}}),r.addEventListener(`cancel`,()=>a(t,null)),window.addEventListener(`focus`,()=>{setTimeout(()=>{r.files?.length||a(t,null)},1e3)},{once:!0}),document.body.appendChild(r),r.click()})}var C=a(`<!-- @block: main -->\r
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
`),w=class{_handlers;_busy;constructor(){this._handlers=[],this._busy=!1}_guardAuth(){return l()?!0:(location.hash=`#/admin`,!1)}_renderStatus(){let n=m();return i(C.status,{lastBackup:n?.lastBackupAt?t(n.lastBackupAt):e(`backup.never`),version:n?.version??2})}async render(){return this._guardAuth()?i(C.main,{status:this._renderStatus()}):`<div></div>`}mount(){this._on(`btn-backup-export`,()=>this._export()),this._on(`btn-backup-import`,()=>this._import())}_on(e,t){let n=document.getElementById(e);if(!n)return;let r=async()=>{if(!this._busy){this._busy=!0,n.disabled=!0;try{await t()}finally{this._busy=!1,n.disabled=!1}}};n.addEventListener(`click`,r),this._handlers.push({el:n,type:`click`,fn:r})}async _export(){try{let t=_();await x(h(new Date(t.createdAt)),p(t),{title:e(`backup.shareTitle`)}),g(t);let n=document.getElementById(`backup-status`);n&&(n.innerHTML=this._renderStatus()),o.success(e(`backup.exported`))}catch(t){if(t instanceof b)return;console.error(t),o.error(u(t,e(`backup.exportFailed`)),{action:{label:e(`common.retry`),onClick:()=>document.getElementById(`btn-backup-export`)?.click()}})}}async _import(){let r;try{r=await S({accept:`.json,application/json,text/plain,application/octet-stream`})}catch(t){console.error(t),o.error(e(`backup.readFailed`));return}if(!r)return;let a;try{a=f(r.text)}catch(t){console.warn(`Backup abgelehnt:`,t),o.error(e(`backup.errors.${t instanceof y?t.code:`invalid`}`));return}let{children:l,transactions:d}=a.data;if(await new c({title:e(`backup.confirmTitle`),icon:`alert-triangle`,describeContent:!0,content:i(C.confirmRestore,{summary:e(`backup.confirmSummary`,{date:t(a.createdAt),children:e(`backup.childrenCount`,{count:l.length}),transactions:e(`backup.transactionsCount`,{count:d.length})})}),actions:[{label:e(`common.cancel`),value:`cancel`,variant:`secondary`},{label:e(`backup.confirmAction`),value:`confirm`,variant:`danger`}]}).open()===`confirm`){try{v(a)}catch(t){console.error(t),o.error(t instanceof y?e(`backup.errors.${t.code}`):u(t,e(`backup.restoreFailed`)));return}try{await n()}catch(e){console.error(e)}s(e(`backup.restored`)),history.replaceState(null,``,`#/`),location.reload()}}unmount(){this._handlers.forEach(({el:e,type:t,fn:n})=>e.removeEventListener(t,n)),this._handlers=[]}};export{w as default};