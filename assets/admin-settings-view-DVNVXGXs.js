import{j as e}from"./utils-BdM5uGp3.js";import{t}from"./api-local-BF_qPPyv.js";import"./api-B0m_aPC9.js";import{n,t as r}from"./state-BfvwiNnZ.js";import{i,r as a}from"./empty-state-BtRdcztD.js";import{n as o}from"./toast-C8I9enf8.js";import{n as s,o as c}from"./modal-BkmYoVTZ.js";import{n as l,t as u}from"./security-DEYrP1tf.js";import{t as d}from"./errors-CFPXZmN7.js";import{o as f,s as p}from"./index-Dl2jliC2.js";/* empty css              */var m=a(`<!-- @block: main -->\r
<section class="view-section" aria-label="\${t('navigation.settings')}">\r
  \${sectionHeader({ level: 1, title: t('navigation.settings') })}\r
\r
  <div class="settings-list">\r
\r
    \${renderCard({\r
      icon: 'lock', id: 'settings-security-title', title: t('security.title'), help: 'pin',\r
      subtitle: t('security.pinProtectionHint'), subtitleId: 'pin-protection-hint',\r
      body: \`\r
        <div class="settings-switch-row">\r
          <span class="settings-switch-label" id="pin-protection-label">\${t('security.pinProtection')}</span>\r
          <button class="toggle-switch" id="pin-protection-switch" type="button" role="switch"\r
            aria-checked="\${pinEnabled}" aria-labelledby="pin-protection-label" aria-describedby="pin-protection-hint">\r
            <span class="toggle-thumb" aria-hidden="true"></span>\r
          </button>\r
        </div>\`,\r
    })}\r
\r
    \${renderCard({\r
      icon: 'exchange', id: 'settings-currency-title', title: t('settings.currencyTitle'), help: 'currency',\r
      subtitle: t('settings.currencyHint'),\r
      body: \`\r
        <form id="currency-form" novalidate>\r
          <div class="form-group">\r
            <label class="form-label" for="currency-input">\${t('settings.currencyLabel')}</label>\r
            <input class="form-input settings-currency-input" id="currency-input"\r
              type="text" maxlength="3" value="\${currency}"\r
              placeholder="€" autocomplete="off">\r
          </div>\r
        </form>\`,\r
      footer: [{ label: t('common.save'), icon: 'check', type: 'submit', form: 'currency-form' }],\r
    })}\r
\r
    \${pinEnabled ? renderCard({\r
      icon: 'key', id: 'settings-pin-title', title: t('settings.changePin'), help: 'pinChange',\r
      subtitle: t('settings.changePinHint'),\r
      body: \`\r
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
        </form>\`,\r
      footer: [{ label: t('settings.changePin'), icon: 'key', type: 'submit', form: 'pin-form' }],\r
    }) : ''}\r
\r
  </div>\r
</section>\r
`);function h(e,t){return async n=>{n.preventDefault();let r=e.querySelector(`button[type="submit"]`)??document.querySelector(`button[type="submit"][form="${e.id}"]`);if(!r?.disabled){r&&(r.disabled=!0);try{await t()}finally{r&&(r.disabled=!1)}}}}var g=class{_handlers;constructor(){this._handlers=[]}_guardAuth(){return u()?!0:(location.hash=`#/admin`,!1)}async render(){if(!this._guardAuth())return`<div></div>`;let{settings:e}=r();return i(m.main,{currency:e.currency??`€`,pinEnabled:l()})}mount(){let e=document.getElementById(`pin-protection-switch`);if(e){let t=()=>this._togglePinProtection(e);e.addEventListener(`click`,t),this._handlers.push({el:e,type:`click`,fn:t})}let t=document.getElementById(`currency-form`);if(t){let e=h(t,()=>this._saveCurrency(t));t.addEventListener(`submit`,e),this._handlers.push({el:t,type:`submit`,fn:e})}let n=document.getElementById(`pin-form`);if(n){let e=h(n,()=>this._changePin(n));n.addEventListener(`submit`,e),this._handlers.push({el:n,type:`submit`,fn:e})}}async _togglePinProtection(t){if(t.getAttribute(`aria-busy`)===`true`)return;t.setAttribute(`aria-busy`,`true`);let r;try{r=l()?await f():await p()}finally{t.removeAttribute(`aria-busy`)}if(!r)return;let i=l();i&&n({adminAuthenticated:!0}),o.success(e(i?`security.enabled`:`security.disabled`)),document.contains(t)&&await this._rerender()}async _rerender(){let e=document.getElementById(`app`),t=window.scrollY;this.unmount(),e.innerHTML=await this.render(),this.mount(),window.scrollTo(0,t),document.getElementById(`pin-protection-switch`)?.focus({preventScroll:!0})}async _saveCurrency(i){let a=document.getElementById(`currency-input`)?.value?.trim();if(s(i,`currency-input`),!a){c(i,`currency-input`,e(`validation.currencyRequired`)),document.getElementById(`currency-input`)?.focus();return}try{let i=await t.updateSettings({currency:a});n({settings:{...r().settings,currency:i.currency}}),o.success(e(`settings.currencySaved`))}catch(t){console.error(t),o.error(d(t,e(`settings.currencySaveFailed`)),{action:{label:e(`common.retry`),onClick:()=>i.requestSubmit()}})}}async _changePin(n){[`current-pin`,`new-pin`,`new-pin-confirm`].forEach(e=>s(n,e));let r=e=>document.getElementById(e)?.value?.trim()??``,i=r(`current-pin`),a=r(`new-pin`),l=r(`new-pin-confirm`),u=null,f=(e,t)=>{c(n,e,t),u??=e};if(i||f(`current-pin`,e(`validation.currentPinRequired`)),/^\d{4,12}$/.test(a)?a!==l&&f(`new-pin-confirm`,e(`validation.pinMismatch`)):f(`new-pin`,e(`validation.pinTooShort`)),u){document.getElementById(u)?.focus();return}try{await t.updateSettings({currentPin:i,newPin:a}),o.success(e(`pin.changed`)),n.reset()}catch(t){if(console.error(t),t?.code===`currentPinWrong`){c(n,`current-pin`,e(`validation.pinWrong`));let t=document.getElementById(`current-pin`);t&&(t.value=``,t.focus());return}o.error(d(t,e(`pin.changeFailed`)))}}unmount(){this._handlers.forEach(({el:e,type:t,fn:n})=>e.removeEventListener(t,n)),this._handlers=[]}};export{g as default};