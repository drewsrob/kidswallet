import{S as e}from"./utils-N-pe7lM1.js";import{t}from"./api-local-DAokPebY.js";import"./api-DNlN7OFn.js";import{a as n,i as r,n as i,t as a}from"./security-C8XA576a.js";import{i as o,r as s}from"./empty-state-vYACvdxL.js";import{r as c,t as l}from"./errors-CcLVvcE2.js";import{n as u,o as d}from"./modal-DmycZZKY.js";import{d as f,f as p}from"./index-16p17sdR.js";/* empty css              */var m=s(`<!-- @block: main -->\r
<section class="view-section" aria-label="\${t('navigation.settings')}">\r
  \${sectionHeader({ level: 1, title: t('navigation.settings') })}\r
\r
  <div class="settings-list">\r
\r
    <div class="settings-item">\r
      \${sectionHeader({ icon: 'lock', title: t('security.title'), help: 'pin' })}\r
      <div class="settings-switch-row">\r
        <span class="settings-switch-text">\r
          <span class="settings-switch-label" id="pin-protection-label">\${t('security.pinProtection')}</span>\r
          <span class="settings-switch-hint" id="pin-protection-hint">\${t('security.pinProtectionHint')}</span>\r
        </span>\r
        <button class="toggle-switch" id="pin-protection-switch" type="button" role="switch"\r
          aria-checked="\${pinEnabled}" aria-labelledby="pin-protection-label" aria-describedby="pin-protection-hint">\r
          <span class="toggle-thumb" aria-hidden="true"></span>\r
        </button>\r
      </div>\r
    </div>\r
\r
    <div class="settings-item">\r
      \${sectionHeader({ icon: 'exchange', title: t('settings.currencyTitle'), help: 'currency' })}\r
      <form id="currency-form" novalidate>\r
        <div class="form-group">\r
          <label class="form-label" for="currency-input">\${t('settings.currencyLabel')}</label>\r
          <input class="form-input settings-currency-input" id="currency-input"\r
            type="text" maxlength="3" value="\${currency}"\r
            placeholder="€" autocomplete="off">\r
        </div>\r
        <button class="btn btn-primary" type="submit">\${t('common.save')}</button>\r
      </form>\r
    </div>\r
\r
    \${pinEnabled ? \`\r
    <div class="settings-item">\r
      \${sectionHeader({ icon: 'key', title: t('settings.changePin'), help: 'pin' })}\r
      <form id="pin-form" novalidate>\r
        <div class="form-group">\r
          <label class="form-label" for="current-pin">\${t('settings.currentPin')}</label>\r
          <input class="form-input pin-input" id="current-pin"\r
            type="password" inputmode="numeric"\r
            maxlength="12" placeholder="••••" autocomplete="current-password">\r
        </div>\r
        <div class="form-group">\r
          <label class="form-label" for="new-pin">\${t('settings.newPin')}</label>\r
          <input class="form-input pin-input" id="new-pin"\r
            type="password" inputmode="numeric"\r
            maxlength="12" placeholder="••••" autocomplete="new-password">\r
          <span class="form-hint">\${t('settings.newPinHint')}</span>\r
        </div>\r
        <div class="form-group">\r
          <label class="form-label" for="new-pin-confirm">\${t('settings.newPinConfirm')}</label>\r
          <input class="form-input pin-input" id="new-pin-confirm"\r
            type="password" inputmode="numeric"\r
            maxlength="12" placeholder="••••" autocomplete="new-password">\r
        </div>\r
        <button class="btn btn-primary" type="submit">\${t('settings.changePin')}</button>\r
      </form>\r
    </div>\r
    \` : ''}\r
\r
  </div>\r
</section>\r
`);function h(e,t){return async n=>{n.preventDefault();let r=e.querySelector(`button[type="submit"]`);if(!r?.disabled){r&&(r.disabled=!0);try{await t()}finally{r&&(r.disabled=!1)}}}}var g=class{_handlers;constructor(){this._handlers=[]}_guardAuth(){return a()?!0:(location.hash=`#/admin`,!1)}async render(){if(!this._guardAuth())return`<div></div>`;let{settings:e}=r();return o(m.main,{currency:e.currency??`€`,pinEnabled:i()})}mount(){let e=document.getElementById(`pin-protection-switch`);if(e){let t=()=>this._togglePinProtection(e);e.addEventListener(`click`,t),this._handlers.push({el:e,type:`click`,fn:t})}let t=document.getElementById(`currency-form`);if(t){let e=h(t,()=>this._saveCurrency(t));t.addEventListener(`submit`,e),this._handlers.push({el:t,type:`submit`,fn:e})}let n=document.getElementById(`pin-form`);if(n){let e=h(n,()=>this._changePin(n));n.addEventListener(`submit`,e),this._handlers.push({el:n,type:`submit`,fn:e})}}async _togglePinProtection(t){if(t.getAttribute(`aria-busy`)===`true`)return;t.setAttribute(`aria-busy`,`true`);let r;try{r=i()?await f():await p()}finally{t.removeAttribute(`aria-busy`)}if(!r)return;let a=i();a&&n({adminAuthenticated:!0}),c.success(e(a?`security.enabled`:`security.disabled`)),document.contains(t)&&await this._rerender()}async _rerender(){let e=document.getElementById(`app`),t=window.scrollY;this.unmount(),e.innerHTML=await this.render(),this.mount(),window.scrollTo(0,t),document.getElementById(`pin-protection-switch`)?.focus({preventScroll:!0})}async _saveCurrency(i){let a=document.getElementById(`currency-input`)?.value?.trim();if(u(i,`currency-input`),!a){d(i,`currency-input`,e(`validation.currencyRequired`)),document.getElementById(`currency-input`)?.focus();return}try{let i=await t.updateSettings({currency:a});n({settings:{...r().settings,currency:i.currency}}),c.success(e(`settings.currencySaved`))}catch(t){console.error(t),c.error(l(t,e(`settings.currencySaveFailed`)),{action:{label:e(`common.retry`),onClick:()=>i.requestSubmit()}})}}async _changePin(n){[`current-pin`,`new-pin`,`new-pin-confirm`].forEach(e=>u(n,e));let r=e=>document.getElementById(e)?.value?.trim()??``,i=r(`current-pin`),a=r(`new-pin`),o=r(`new-pin-confirm`),s=null,f=(e,t)=>{d(n,e,t),s??=e};if(i||f(`current-pin`,e(`validation.currentPinRequired`)),/^\d{4,12}$/.test(a)?a!==o&&f(`new-pin-confirm`,e(`validation.pinMismatch`)):f(`new-pin`,e(`validation.pinTooShort`)),s){document.getElementById(s)?.focus();return}try{await t.updateSettings({currentPin:i,newPin:a}),c.success(e(`pin.changed`)),n.reset()}catch(t){if(console.error(t),t?.code===`currentPinWrong`){d(n,`current-pin`,e(`validation.pinWrong`));let t=document.getElementById(`current-pin`);t&&(t.value=``,t.focus());return}c.error(l(t,e(`pin.changeFailed`)))}}unmount(){this._handlers.forEach(({el:e,type:t,fn:n})=>e.removeEventListener(t,n)),this._handlers=[]}};export{g as default};