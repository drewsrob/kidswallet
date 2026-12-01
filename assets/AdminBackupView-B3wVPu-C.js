const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/esm-B4qt0wes.js","assets/index-DR8CXsaz.js","assets/utils-Iz2pwnxX.js","assets/api-local-Dog8WFzd.js","assets/domain-error-DGRCTePZ.js","assets/finance-HCsepqwF.js","assets/api-DdEZi3tr.js","assets/security-CgASLs4l.js","assets/icons-ClG39VsV.js","assets/Modal-BmtdX289.js","assets/errors-DIhPfo4Q.js","assets/index-W96LDjOM.css","assets/definitions-D68tcKR6.js","assets/esm-DHFE0vZK.js"])))=>i.map(i=>d[i]);
import{a as e,b as t,c as n,v as r}from"./utils-Iz2pwnxX.js";import{t as i}from"./security-CgASLs4l.js";import{i as a,r as o,t as s}from"./errors-DIhPfo4Q.js";import{t as c}from"./Modal-BmtdX289.js";import{n as l,t as u}from"./index-DR8CXsaz.js";import{n as d,t as f}from"./template-BM7iZjMb.js";import{a as p,c as m,i as h,n as g,o as _,r as v,s as y,t as b}from"./BackupService-qTCabasl.js";/* empty css              */var x=class extends Error{constructor(){super(`cancelled`),this.name=`FileTransferCancelled`}};async function S(e,t,{mimeType:n=`application/json`,title:r}={}){if(l.isNativePlatform()){let[{Filesystem:n,Directory:i,Encoding:a},{Share:o}]=await Promise.all([u(()=>import(`./esm-B4qt0wes.js`),__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12])),u(()=>import(`./esm-DHFE0vZK.js`),__vite__mapDeps([13,1,2,3,4,5,6,7,8,9,10,11]))]),{uri:s}=await n.writeFile({path:e,data:t,directory:i.Cache,encoding:a.UTF8});try{await o.share({title:r??e,files:[s],dialogTitle:r??e})}catch(e){throw/cancel/i.test(e?.message??``)?new x:e}return}let i=URL.createObjectURL(new Blob([t],{type:n})),a=Object.assign(document.createElement(`a`),{href:i,download:e,hidden:!0});document.body.appendChild(a),a.click(),a.remove(),setTimeout(()=>URL.revokeObjectURL(i),1e3)}function C({accept:e=`application/json,.json`}={}){return new Promise((t,n)=>{let r=Object.assign(document.createElement(`input`),{type:`file`,accept:e,hidden:!0}),i=!1,a=(e,t)=>{i||(i=!0,r.remove(),e(t))};r.addEventListener(`change`,async()=>{let e=r.files?.[0];if(!e)return a(t,null);try{a(t,{name:e.name,text:await e.text()})}catch(e){a(n,e)}}),r.addEventListener(`cancel`,()=>a(t,null)),window.addEventListener(`focus`,()=>{setTimeout(()=>{r.files?.length||a(t,null)},1e3)},{once:!0}),document.body.appendChild(r),r.click()})}var w=f(`<!-- @block: main -->\r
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
`),T=class{constructor(){this._handlers=[],this._busy=!1}_guardAuth(){return i()?!0:(location.hash=`#/admin`,!1)}_renderStatus(){let e=h();return d(w.status,{lastBackup:e?.lastBackupAt?n(e.lastBackupAt):t(`backup.never`),version:e?.version??2})}async render(){return this._guardAuth()?d(w.main,{status:this._renderStatus()}):`<div></div>`}mount(){this._on(`btn-backup-export`,()=>this._export()),this._on(`btn-backup-import`,()=>this._import())}_on(e,t){let n=document.getElementById(e);if(!n)return;let r=async()=>{if(!this._busy){this._busy=!0,n.disabled=!0;try{await t()}finally{this._busy=!1,n.disabled=!1}}};n.addEventListener(`click`,r),this._handlers.push({el:n,type:`click`,fn:r})}async _export(){try{let e=v();await S(g(new Date(e.createdAt)),m(e),{title:t(`backup.shareTitle`)}),_(e);let n=document.getElementById(`backup-status`);n&&(n.innerHTML=this._renderStatus()),o.success(t(`backup.exported`))}catch(e){if(e instanceof x)return;console.error(e),o.error(s(e,t(`backup.exportFailed`)),{action:{label:t(`common.retry`),onClick:()=>document.getElementById(`btn-backup-export`)?.click()}})}}async _import(){let i;try{i=await C({accept:`.json,application/json,text/plain,application/octet-stream`})}catch(e){console.error(e),o.error(t(`backup.readFailed`));return}if(!i)return;let l;try{l=p(i.text)}catch(e){console.warn(`Backup abgelehnt:`,e),o.error(t(`backup.errors.${e instanceof b?e.code:`invalid`}`));return}let{children:u,transactions:d}=l.data;if(await new c({title:t(`backup.confirmTitle`),icon:`alert-triangle`,describeContent:!0,content:`
        <p><strong>${t(`backup.confirmWarning`)}</strong></p>
        <p class="text-sm text-muted">${e(t(`backup.confirmSummary`,{date:n(l.createdAt),children:t(`backup.childrenCount`,{count:u.length}),transactions:t(`backup.transactionsCount`,{count:d.length})}))}</p>
        <p class="text-sm">${t(`backup.confirmPinNote`)}</p>
      `,actions:[{label:t(`common.cancel`),value:`cancel`,variant:`secondary`},{label:t(`backup.confirmAction`),value:`confirm`,variant:`danger`}]}).open()===`confirm`){try{y(l)}catch(e){console.error(e),o.error(e instanceof b?t(`backup.errors.${e.code}`):s(e,t(`backup.restoreFailed`)));return}try{await r()}catch(e){console.error(e)}a(t(`backup.restored`)),history.replaceState(null,``,`#/`),location.reload()}}unmount(){this._handlers.forEach(({el:e,type:t,fn:n})=>e.removeEventListener(t,n)),this._handlers=[]}};export{T as default};