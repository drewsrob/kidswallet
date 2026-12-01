const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/esm-DxIi0x6o.js","assets/index-CKU6IoaC.js","assets/utils-DLAqyv1s.js","assets/api-local-Dog8WFzd.js","assets/domain-error-DGRCTePZ.js","assets/finance-HCsepqwF.js","assets/api-DdEZi3tr.js","assets/security-BPgxqciO.js","assets/icons-BrCp99g8.js","assets/Modal-C0KGBAsx.js","assets/errors-DOsAUET0.js","assets/index-7-WNw08Z.css","assets/definitions-D68tcKR6.js","assets/esm-C0tDbwP7.js"])))=>i.map(i=>d[i]);
import{S as e,a as t,b as n,c as r}from"./utils-DLAqyv1s.js";import{t as i}from"./security-BPgxqciO.js";import{i as a,r as o,t as s}from"./errors-DOsAUET0.js";import{t as c}from"./Modal-C0KGBAsx.js";import{n as l,t as u}from"./index-CKU6IoaC.js";import{n as d,t as f}from"./template-CYU9wyTb.js";import{a as p,c as m,i as h,n as g,o as _,r as v,s as y,t as b}from"./BackupService-qTCabasl.js";/* empty css              */var x=class extends Error{constructor(){super(`cancelled`),this.name=`FileTransferCancelled`}};async function S(e,t,{mimeType:n=`application/json`,title:r}={}){if(l.isNativePlatform()){let[{Filesystem:n,Directory:i,Encoding:a},{Share:o}]=await Promise.all([u(()=>import(`./esm-DxIi0x6o.js`),__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12])),u(()=>import(`./esm-C0tDbwP7.js`),__vite__mapDeps([13,1,2,3,4,5,6,7,8,9,10,11]))]),{uri:s}=await n.writeFile({path:e,data:t,directory:i.Cache,encoding:a.UTF8});try{await o.share({title:r??e,files:[s],dialogTitle:r??e})}catch(e){throw/cancel/i.test(e?.message??``)?new x:e}return}let i=URL.createObjectURL(new Blob([t],{type:n})),a=Object.assign(document.createElement(`a`),{href:i,download:e,hidden:!0});document.body.appendChild(a),a.click(),a.remove(),setTimeout(()=>URL.revokeObjectURL(i),1e3)}function C({accept:e=`application/json,.json`}={}){return new Promise((t,n)=>{let r=Object.assign(document.createElement(`input`),{type:`file`,accept:e,hidden:!0}),i=!1,a=(e,t)=>{i||(i=!0,r.remove(),e(t))};r.addEventListener(`change`,async()=>{let e=r.files?.[0];if(!e)return a(t,null);try{a(t,{name:e.name,text:await e.text()})}catch(e){a(n,e)}}),r.addEventListener(`cancel`,()=>a(t,null)),window.addEventListener(`focus`,()=>{setTimeout(()=>{r.files?.length||a(t,null)},1e3)},{once:!0}),document.body.appendChild(r),r.click()})}var w=f(`<!-- @block: main -->\r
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
`),T=class{constructor(){this._handlers=[],this._busy=!1}_guardAuth(){return i()?!0:(location.hash=`#/admin`,!1)}_renderStatus(){let t=h();return d(w.status,{lastBackup:t?.lastBackupAt?r(t.lastBackupAt):e(`backup.never`),version:t?.version??2})}async render(){return this._guardAuth()?d(w.main,{status:this._renderStatus()}):`<div></div>`}mount(){this._on(`btn-backup-export`,()=>this._export()),this._on(`btn-backup-import`,()=>this._import())}_on(e,t){let n=document.getElementById(e);if(!n)return;let r=async()=>{if(!this._busy){this._busy=!0,n.disabled=!0;try{await t()}finally{this._busy=!1,n.disabled=!1}}};n.addEventListener(`click`,r),this._handlers.push({el:n,type:`click`,fn:r})}async _export(){try{let t=v();await S(g(new Date(t.createdAt)),m(t),{title:e(`backup.shareTitle`)}),_(t);let n=document.getElementById(`backup-status`);n&&(n.innerHTML=this._renderStatus()),o.success(e(`backup.exported`))}catch(t){if(t instanceof x)return;console.error(t),o.error(s(t,e(`backup.exportFailed`)),{action:{label:e(`common.retry`),onClick:()=>document.getElementById(`btn-backup-export`)?.click()}})}}async _import(){let i;try{i=await C({accept:`.json,application/json,text/plain,application/octet-stream`})}catch(t){console.error(t),o.error(e(`backup.readFailed`));return}if(!i)return;let l;try{l=p(i.text)}catch(t){console.warn(`Backup abgelehnt:`,t),o.error(e(`backup.errors.${t instanceof b?t.code:`invalid`}`));return}let{children:u,transactions:d}=l.data;if(await new c({title:e(`backup.confirmTitle`),icon:`alert-triangle`,describeContent:!0,content:`
        <p><strong>${e(`backup.confirmWarning`)}</strong></p>
        <p class="text-sm text-muted">${t(e(`backup.confirmSummary`,{date:r(l.createdAt),children:e(`backup.childrenCount`,{count:u.length}),transactions:e(`backup.transactionsCount`,{count:d.length})}))}</p>
        <p class="text-sm">${e(`backup.confirmPinNote`)}</p>
      `,actions:[{label:e(`common.cancel`),value:`cancel`,variant:`secondary`},{label:e(`backup.confirmAction`),value:`confirm`,variant:`danger`}]}).open()===`confirm`){try{y(l)}catch(t){console.error(t),o.error(t instanceof b?e(`backup.errors.${t.code}`):s(t,e(`backup.restoreFailed`)));return}try{await n()}catch(e){console.error(e)}a(e(`backup.restored`)),history.replaceState(null,``,`#/`),location.reload()}}unmount(){this._handlers.forEach(({el:e,type:t,fn:n})=>e.removeEventListener(t,n)),this._handlers=[]}};export{T as default};