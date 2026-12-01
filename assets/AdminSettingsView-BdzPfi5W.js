import{S as e}from"./utils-DLAqyv1s.js";import{t}from"./api-local-Dog8WFzd.js";import"./api-DdEZi3tr.js";import{c as n,n as r,s as i,t as a}from"./security-BPgxqciO.js";import{r as o,t as s}from"./errors-DOsAUET0.js";import{n as c,o as l}from"./Modal-C6gs5hq5.js";import{d as u,f as d}from"./index-DOuu1xvf.js";import{n as f,t as p}from"./template-rIWA4wSM.js";/* empty css              */var m=p(`<!-- @block: main -->\r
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
`);function h(e,t){return async n=>{n.preventDefault();let r=e.querySelector(`button[type="submit"]`);if(!r?.disabled){r&&(r.disabled=!0);try{await t()}finally{r&&(r.disabled=!1)}}}}var g=class{constructor(){this._handlers=[]}_guardAuth(){return a()?!0:(location.hash=`#/admin`,!1)}async render(){if(!this._guardAuth())return`<div></div>`;let{settings:e}=i();return f(m.main,{currency:e.currency??`€`,pinEnabled:r()})}mount(){let e=document.getElementById(`pin-protection-switch`);if(e){let t=()=>this._togglePinProtection(e);e.addEventListener(`click`,t),this._handlers.push({el:e,type:`click`,fn:t})}let t=document.getElementById(`currency-form`);if(t){let e=h(t,()=>this._saveCurrency(t));t.addEventListener(`submit`,e),this._handlers.push({el:t,type:`submit`,fn:e})}let n=document.getElementById(`pin-form`);if(n){let e=h(n,()=>this._changePin(n));n.addEventListener(`submit`,e),this._handlers.push({el:n,type:`submit`,fn:e})}}async _togglePinProtection(t){if(t.getAttribute(`aria-busy`)===`true`)return;t.setAttribute(`aria-busy`,`true`);let i;try{i=r()?await u():await d()}finally{t.removeAttribute(`aria-busy`)}if(!i)return;let a=r();a&&n({adminAuthenticated:!0}),o.success(e(a?`security.enabled`:`security.disabled`)),document.contains(t)&&await this._rerender()}async _rerender(){let e=document.getElementById(`app`),t=window.scrollY;this.unmount(),e.innerHTML=await this.render(),this.mount(),window.scrollTo(0,t),document.getElementById(`pin-protection-switch`)?.focus({preventScroll:!0})}async _saveCurrency(r){let a=document.getElementById(`currency-input`)?.value?.trim();if(c(r,`currency-input`),!a){l(r,`currency-input`,e(`validation.currencyRequired`)),document.getElementById(`currency-input`)?.focus();return}try{let r=await t.updateSettings({currency:a});n({settings:{...i().settings,currency:r.currency}}),o.success(e(`settings.currencySaved`))}catch(t){console.error(t),o.error(s(t,e(`settings.currencySaveFailed`)),{action:{label:e(`common.retry`),onClick:()=>r.requestSubmit()}})}}async _changePin(n){[`current-pin`,`new-pin`,`new-pin-confirm`].forEach(e=>c(n,e));let r=e=>document.getElementById(e)?.value?.trim()??``,i=r(`current-pin`),a=r(`new-pin`),u=r(`new-pin-confirm`),d=null,f=(e,t)=>{l(n,e,t),d??=e};if(i||f(`current-pin`,e(`validation.currentPinRequired`)),/^\d{4,12}$/.test(a)?a!==u&&f(`new-pin-confirm`,e(`validation.pinMismatch`)):f(`new-pin`,e(`validation.pinTooShort`)),d){document.getElementById(d)?.focus();return}try{await t.updateSettings({currentPin:i,newPin:a}),o.success(e(`pin.changed`)),n.reset()}catch(t){if(console.error(t),t?.code===`currentPinWrong`){l(n,`current-pin`,e(`validation.pinWrong`));let t=document.getElementById(`current-pin`);t&&(t.value=``,t.focus());return}o.error(s(t,e(`pin.changeFailed`)))}}unmount(){this._handlers.forEach(({el:e,type:t,fn:n})=>e.removeEventListener(t,n)),this._handlers=[]}};export{g as default};