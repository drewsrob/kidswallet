import{j as e}from"./utils-BdM5uGp3.js";import{t}from"./api-local-BF_qPPyv.js";import"./api-B0m_aPC9.js";import{n}from"./state-BfvwiNnZ.js";import{i as r,r as i}from"./empty-state-BtRdcztD.js";import{n as a}from"./toast-C8I9enf8.js";import{n as o,t as s}from"./security-DEYrP1tf.js";import{t as c}from"./errors-CFPXZmN7.js";/* empty css              */var l=i(`<!-- @block: pinScreen -->\r
<section class="view-admin-pin view-section" aria-label="\${t('management.unlockLabel')}">\r
  <div class="card admin-pin-card">\r
    <div class="admin-pin-icon" aria-hidden="true">\${icon('lock', { size: 48 })}</div>\r
    <h1 class="admin-pin-title">\${t('management.title')}</h1>\r
    <p class="admin-pin-hint" id="pin-hint">\${t('management.unlockHint')}</p>\r
    <form id="pin-form" novalidate>\r
      <div class="form-group">\r
        <label class="form-label" for="pin-input">\${t('pin.label')}</label>\r
        <input\r
          class="form-input pin-input"\r
          id="pin-input"\r
          type="password"\r
          inputmode="numeric"\r
          autocomplete="current-password"\r
          maxlength="12"\r
          placeholder="••••"\r
          aria-describedby="pin-hint pin-error"\r
          autofocus\r
        >\r
      </div>\r
      <p class="form-error" id="pin-error" hidden role="alert"></p>\r
      <button class="btn btn-primary btn-full" type="submit" id="btn-pin-submit">\r
        \${t('management.unlock')}\r
      </button>\r
    </form>\r
  </div>\r
</section>\r
\r
<!-- @block: dashboard -->\r
<section class="view-admin view-section" aria-labelledby="admin-title">\r
  \${sectionHeader({\r
    level: 1, id: 'admin-title', title: t('management.title'), subtitle: t('management.intro'),\r
    action: pinEnabled ? { id: 'btn-logout', icon: 'lock', label: t('management.lock') } : null,\r
  })}\r
\r
  <nav class="admin-nav" aria-label="\${t('management.title')}">\r
    <button class="admin-nav-item" data-nav="children" type="button">\r
      <span class="nav-icon" aria-hidden="true">\${icon('user', { size: 32 })}</span>\r
      <span>\${t('navigation.children')}</span>\r
      <small class="admin-nav-desc">\${t('management.childrenDesc')}</small>\r
    </button>\r
    <button class="admin-nav-item" data-nav="settings" type="button">\r
      <span class="nav-icon" aria-hidden="true">\${icon('settings', { size: 32 })}</span>\r
      <span>\${t('navigation.settings')}</span>\r
      <small class="admin-nav-desc">\${t('management.settingsDesc')}</small>\r
    </button>\r
    <button class="admin-nav-item" data-nav="appearance" type="button">\r
      <span class="nav-icon" aria-hidden="true">\${icon('palette', { size: 32 })}</span>\r
      <span>\${t('navigation.appearance')}</span>\r
      <small class="admin-nav-desc">\${t('management.appearanceDesc')}</small>\r
    </button>\r
    <button class="admin-nav-item" data-nav="backup" type="button">\r
      <span class="nav-icon" aria-hidden="true">\${icon('database', { size: 32 })}</span>\r
      <span>\${t('navigation.backup')}</span>\r
      <small class="admin-nav-desc">\${t('management.backupDesc')}</small>\r
    </button>\r
    <button class="admin-nav-item" data-nav="about" type="button">\r
      <span class="nav-icon" aria-hidden="true">\${icon('info', { size: 32 })}</span>\r
      <span>\${t('about.title')}</span>\r
      <small class="admin-nav-desc">\${t('management.aboutDesc')}</small>\r
    </button>\r
  </nav>\r
</section>\r
`),u=()=>r(l.dashboard,{pinEnabled:o()}),d=class{_handlers;constructor(){this._handlers=[]}async render(){return s()?u():r(l.pinScreen)}mount(){s()?this._mountDashboard():this._mountPinForm()}_mountPinForm(){let r=document.getElementById(`pin-form`);if(!r)return;let i=async r=>{r.preventDefault();let i=document.getElementById(`pin-input`),o=document.getElementById(`pin-error`),s=document.getElementById(`btn-pin-submit`),l=i.value.trim(),d=e=>{o.textContent=e,o.hidden=!1,i.setAttribute(`aria-invalid`,`true`),i.value=``,i.focus()};if(!l){d(e(`validation.pinRequired`));return}s.disabled=!0,s.textContent=`…`;try{let{valid:r}=await t.verifyPin(l);r?(n({adminAuthenticated:!0}),o.hidden=!0,document.getElementById(`app`).innerHTML=u(),this._mountDashboard()):d(e(`validation.pinWrong`))}catch(t){console.error(t),a.error(c(t,e(`pin.checkFailed`)))}finally{s.disabled=!1,s.textContent=e(`management.unlock`)}};r.addEventListener(`submit`,i),this._handlers.push({el:r,type:`submit`,fn:i})}_mountDashboard(){let e=document.querySelector(`.admin-nav`);if(e){let t=e=>{let t=e.target.closest(`[data-nav]`);if(!t)return;let n=t.dataset.nav;n===`children`&&(location.hash=`#/admin/children`),n===`settings`&&(location.hash=`#/admin/settings`),n===`appearance`&&(location.hash=`#/admin/appearance`),n===`backup`&&(location.hash=`#/admin/backup`),n===`about`&&(location.hash=`#/admin/about`)};e.addEventListener(`click`,t),this._handlers.push({el:e,type:`click`,fn:t})}let t=document.getElementById(`btn-logout`);if(t){let e=()=>{n({adminAuthenticated:!1}),location.hash=`#/`};t.addEventListener(`click`,e),this._handlers.push({el:t,type:`click`,fn:e})}}unmount(){this._handlers.forEach(({el:e,type:t,fn:n})=>e.removeEventListener(t,n)),this._handlers=[]}};export{d as default};