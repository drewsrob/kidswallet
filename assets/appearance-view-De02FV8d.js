import{A as e,C as t,S as n,g as r,h as i,j as a,m as o,p as s,r as c,v as l,w as u,y as d}from"./utils-BdM5uGp3.js";import{i as f,r as p}from"./empty-state-BtRdcztD.js";import{n as m}from"./toast-C8I9enf8.js";import{n as h,o as g,t as _}from"./modal-BkmYoVTZ.js";import{t as v}from"./security-DEYrP1tf.js";import{t as y}from"./errors-CFPXZmN7.js";import{c as b,l as x,u as S}from"./index-Dl2jliC2.js";var C=`<!-- @block: layout -->\r
<section class="appearance-view view-section" aria-label="\${t('navigation.appearance')}">\r
  \${sectionHeader({ level: 1, title: t('navigation.appearance') })}\r
\r
  \${renderCard({\r
    icon: 'moon', id: 'appearance-theme-title', title: t('appearance.themeTitle'), subtitle: t('appearance.themeHint'), subtitleId: 'appearance-theme-hint', help: 'theme',\r
    className: 'appearance-card',\r
    body: \`\r
      <div class="appearance-choices appearance-themes" role="radiogroup"\r
        aria-labelledby="appearance-theme-title" aria-describedby="appearance-theme-hint">\r
        \${themes.map(th => \`\r
          <label class="appearance-choice\${th.value === theme ? ' active' : ''}">\r
            <input type="radio" name="app-theme" id="appearance-theme-\${th.value}"\r
              value="\${th.value}"\${th.value === theme ? ' checked' : ''}>\r
            <span>\${th.label}</span>\r
          </label>\r
        \`).join('')}\r
      </div>\`,\r
  })}\r
\r
  \${renderCard({\r
    icon: 'wind', id: 'appearance-motion-title', title: t('appearance.motionTitle'), subtitle: t('appearance.motionHint'), subtitleId: 'appearance-motion-hint', help: 'motion',\r
    className: 'appearance-card',\r
    body: \`\r
      <div class="appearance-choices appearance-motion" role="radiogroup"\r
        aria-labelledby="appearance-motion-title" aria-describedby="appearance-motion-hint">\r
        \${motions.map(m => \`\r
          <label class="appearance-choice\${m.value === motion ? ' active' : ''}">\r
            <input type="radio" name="app-motion" id="appearance-motion-\${m.value}"\r
              value="\${m.value}"\${m.value === motion ? ' checked' : ''}>\r
            <span>\${m.label}</span>\r
          </label>\r
        \`).join('')}\r
      </div>\`,\r
  })}\r
\r
  \${renderCard({\r
    icon: 'palette', id: 'appearance-accent-title', title: t('appearance.accentTitle'), help: 'accentColor',\r
    subtitle: t('appearance.accentHint'),\r
    className: 'appearance-card',\r
    body: \`\r
      <div class="appearance-card__body">\r
      <div class="appearance-presets" role="group" aria-label="\${t('appearance.presetsLabel')}">\r
        \${presetMarkup}\r
      </div>\r
\r
      <button class="appearance-wheel-row" id="appearance-color-button" type="button" aria-haspopup="dialog">\r
        <span class="appearance-wheel-swatch" id="appearance-wheel-swatch" style="background: \${custom ?? current}"></span>\r
        <span class="appearance-wheel-text">\${t('appearance.customColor')}</span>\r
        <span class="appearance-wheel-arrow" aria-hidden="true">›</span>\r
      </button>\r
\r
      <div class="appearance-preview">\r
        <span class="appearance-preview-label">\${t('appearance.preview')}</span>\r
        <div class="appearance-preview-row">\r
          <span class="appearance-preview-fill">\${t('appearance.previewFill')}</span>\r
          <div\r
            class="appearance-preview-badge"\r
            id="appearance-preview-badge"\r
            style="background: color-mix(in srgb, \${current} 15%, transparent); color: var(--accent-text)"\r
          >\${t('appearance.previewBadge')}</div>\r
        </div>\r
      </div>\r
\r
      </div>\`,\r
  })}\r
\r
  \${renderCard({\r
    icon: 'globe', id: 'appearance-language-title', title: t('appearance.languageTitle'), subtitle: t('appearance.languageHint'), subtitleId: 'appearance-language-hint', help: 'language',\r
    className: 'appearance-card',\r
    body: \`\r
      <div class="appearance-choices appearance-languages" role="radiogroup"\r
        aria-labelledby="appearance-language-title" aria-describedby="appearance-language-hint">\r
        \${languages.map(l => \`\r
          <label class="appearance-choice\${l.code === language ? ' active' : ''}" lang="\${l.code}">\r
            <input type="radio" name="app-language" id="appearance-language-\${l.code}"\r
              value="\${l.code}"\${l.code === language ? ' checked' : ''}>\r
            <span>\${l.label}</span>\r
          </label>\r
        \`).join('')}\r
      </div>\`,\r
  })}\r
</section>\r
\r
<!-- @block: presets -->\r
\${presets.map(p => \`\r
  <button\r
    class="appearance-preset\${p.hex.toLowerCase() === current.toLowerCase() ? ' active' : ''}"\r
    data-color="\${p.hex}"\r
    style="--swatch-color: \${p.hex}"\r
    type="button"\r
    aria-label="\${p.label}"\r
    aria-pressed="\${p.hex.toLowerCase() === current.toLowerCase()}"\r
  >\r
    <span class="appearance-preset-dot"></span>\r
    <span class="appearance-preset-label">\${p.label}</span>\r
  </button>\r
\`).join('')}\r
`,w=p(`<!-- @block: picker -->\r
<div class="custom-color-picker" id="custom-color-picker">\r
  <div class="custom-color-picker__preview">\r
    <span class="custom-color-picker__swatch" aria-hidden="true"></span>\r
    <span class="form-label">\${t('appearance.preview')}</span>\r
  </div>\r
  <div class="custom-color-picker__slider">\r
    <label class="form-label" for="custom-color-hue">\${t('appearance.hue')} <span id="custom-color-hue-value" aria-hidden="true"></span></label>\r
    <input id="custom-color-hue" class="custom-color-picker__range custom-color-picker__range--hue" type="range" min="0" max="360" step="0.1">\r
  </div>\r
  <div class="custom-color-picker__slider">\r
    <label class="form-label" for="custom-color-saturation">\${t('appearance.saturation')} <span id="custom-color-saturation-value" aria-hidden="true"></span></label>\r
    <input id="custom-color-saturation" class="custom-color-picker__range custom-color-picker__range--saturation" type="range" min="0" max="100" step="0.1">\r
  </div>\r
  <div class="custom-color-picker__slider">\r
    <label class="form-label" for="custom-color-lightness">\${t('appearance.lightness')} <span id="custom-color-lightness-value" aria-hidden="true"></span></label>\r
    <input id="custom-color-lightness" class="custom-color-picker__range custom-color-picker__range--lightness" type="range" min="0" max="100" step="0.1">\r
  </div>\r
  <div class="form-group">\r
    <label class="form-label" for="custom-color-hex">\${t('appearance.hexLabel')}</label>\r
    <input id="custom-color-hex" class="form-input" type="text" maxlength="7" spellcheck="false" autocapitalize="off" autocomplete="off" aria-describedby="custom-color-hex-hint">\r
    <span class="form-hint" id="custom-color-hex-hint">\${t('appearance.hexHint')}</span>\r
  </div>\r
</div>\r
`),T=/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i,E=/^#[0-9a-f]{6}$/i;async function D(e,t){let n=s(e),r=new _({title:a(`appearance.colorPickerLabel`),subtitle:a(`appearance.customColorHint`),sheet:!0,initialFocus:`#custom-color-hue`,content:f(w.picker),actions:[{label:a(`common.cancel`),value:`cancel`,variant:`secondary`},{label:a(`common.save`),value:`save`,variant:`primary`}],validate:(e,t)=>{let n=t.root.querySelector(`#custom-color-hex`);return T.test(n.value.trim())?!0:(t.fieldError(n.id,a(`appearance.hexError`)),!1)},submit:(e,n)=>t(s(n.root.querySelector(`#custom-color-hex`).value)),errorMessage:()=>a(`errors.saveFailed`)}).open(),c=document.getElementById(`custom-color-picker`),l=c.querySelector(`#custom-color-hue`),u=c.querySelector(`#custom-color-saturation`),d=c.querySelector(`#custom-color-lightness`),p=c.querySelector(`#custom-color-hex`),m=[l,u,d],v=e=>{let[t,n,r]=o(e);l.value=String(Math.round(t*3600)/10),u.value=String(Math.round(n*1e3)/10),d.value=String(Math.round(r*1e3)/10)},y=e=>{c.style.setProperty(`--picker-color`,e),c.style.setProperty(`--picker-hue`,l.value),c.style.setProperty(`--picker-saturation`,`${u.value}%`),c.style.setProperty(`--picker-lightness`,`${d.value}%`),m.forEach((e,t)=>{let n=t===0?`°`:`%`;c.querySelector(`#${e.id}-value`).textContent=`${e.value}${n}`,e.setAttribute(`aria-valuetext`,`${e.value}${n}`)})},b=e=>{let t=s(e);v(t),y(t),h(c,p.id)};v(n),p.value=n,y(n),m.forEach(e=>{e.addEventListener(`input`,()=>{let e=i([Number(l.value)/360,Number(u.value)/100,Number(d.value)/100]);p.value=e,h(c,p.id),y(e)}),e.addEventListener(`keydown`,t=>{if(![`ArrowUp`,`ArrowRight`,`ArrowDown`,`ArrowLeft`].includes(t.key))return;t.preventDefault();let n=e.value;t.key===`ArrowUp`||t.key===`ArrowRight`?e.stepUp(10):e.stepDown(10),e.value!==n&&e.dispatchEvent(new Event(`input`,{bubbles:!0}))})}),p.addEventListener(`input`,()=>{h(c,p.id),E.test(p.value.trim())&&b(p.value)}),p.addEventListener(`change`,()=>{if(T.test(p.value.trim())){let e=s(p.value);p.value.trim().length===4&&b(e),p.value=e}else g(c,p.id,a(`appearance.hexError`),{autoClear:!1})}),await r}var O=`kidswallet-accent`,k=`kidswallet-custom-accent`,A=[{hex:`#118ab2`,key:`blue`},{hex:`#6c63ff`,key:`purple`},{hex:`#9b5de5`,key:`violet`},{hex:`#ef476f`,key:`pink`},{hex:`#ff6b6b`,key:`coral`},{hex:`#f9a826`,key:`orange`},{hex:`#43aa8b`,key:`green`},{hex:`#60656b`,key:`grey`}];function j(e=localStorage){let t=s(e.getItem(`kidswallet-accent`)||r.accent),n=e.getItem(k),i=n===null?null:s(n);return i===null&&!A.some(e=>e.hex===t)&&(i=t,e.setItem(k,i)),{current:t,custom:i}}function M(e,t=localStorage){let n=s(e),r=t.getItem(k);t.setItem(k,n);try{t.setItem(O,n)}catch(e){try{r===null?t.removeItem(k):t.setItem(k,r)}catch(t){throw AggregateError([e,t],`Failed to save and restore the custom accent`)}throw e}}var N=class{_current;_custom;_blocks;_blocked;constructor(){let{current:e,custom:t}=j();this._current=e,this._custom=t,this._blocks=p(C)}_renderPresets(){let e=A.map(e=>({hex:e.hex,label:a(`appearance.colors.${e.key}`)}));return this._custom!==null&&e.push({hex:this._custom,label:a(`appearance.savedCustomColor`)}),f(this._blocks.presets,{current:this._current,presets:e})}render(){return v()?f(this._blocks.layout,{current:this._current,presetMarkup:this._renderPresets(),custom:this._custom,themes:b.map(e=>({value:e,label:a(`appearance.themes.${e}`)})),theme:x(),motions:l.map(e=>({value:e,label:a(`appearance.motions.${e}`)})),motion:d(),languages:t,language:u()}):(this._blocked=!0,location.replace(`#/admin`),`<div></div>`)}mount(){if(this._blocked)return;let t=document.querySelector(`.appearance-themes`);t.addEventListener(`change`,async e=>{let n=e.target.closest(`input[name="app-theme"]`);if(!n)return;let r=n.value;t.querySelectorAll(`.appearance-choice`).forEach(e=>{e.classList.toggle(`active`,e.querySelector(`input`).value===r)});try{let e=n.getBoundingClientRect();await S(r,{x:e.left+e.width/2,y:e.top+e.height/2})}catch(e){console.error(e),m.error(y(e,a(`errors.saveFailed`)))}});let r=document.querySelector(`.appearance-motion`);r.addEventListener(`change`,e=>{let t=e.target.closest(`input[name="app-motion"]`);if(t){r.querySelectorAll(`.appearance-choice`).forEach(e=>{e.classList.toggle(`active`,e.querySelector(`input`).value===t.value)});try{n(t.value)}catch(e){console.error(e),m.error(y(e,a(`errors.saveFailed`)))}}});let i=document.getElementById(`appearance-wheel-swatch`),o=document.getElementById(`appearance-preview-badge`),s=document.querySelector(`.appearance-view`),l=e=>{this._current=e,document.documentElement.style.setProperty(`--color-primary`,e),document.documentElement.style.setProperty(`--child-primary`,e),document.documentElement.style.setProperty(`--child-light`,`color-mix(in srgb, ${e} 15%, transparent)`),c(`accent`,e),c(`child`,e),i.style.background=this._custom??e,s.querySelectorAll(`.appearance-preset`).forEach(t=>{let n=t.dataset.color.toLowerCase()===e.toLowerCase();t.classList.toggle(`active`,n),t.setAttribute(`aria-pressed`,String(n))}),o.style.background=`color-mix(in srgb, ${e} 15%, transparent)`,o.style.color=`var(--accent-text)`},d=e=>{l(e);try{localStorage.setItem(O,e)}catch(e){console.error(e),m.error(y(e,a(`errors.saveFailed`)))}};s.addEventListener(`click`,e=>{let t=e.target.closest(`.appearance-preset`);t&&d(t.dataset.color)}),document.getElementById(`appearance-color-button`).addEventListener(`click`,()=>{D(this._custom??this._current,e=>{M(e),this._custom=e,l(e),s.querySelector(`.appearance-presets`).innerHTML=this._renderPresets()}).catch(e=>{console.error(e),m.error(y(e,a(`errors.actionFailed`)))})}),s.querySelector(`.appearance-languages`)?.addEventListener(`change`,async t=>{let n=t.target.closest(`input[name="app-language"]`)?.value;if(n)try{await e(n),m.success(a(`appearance.languageSaved`))}catch(e){console.error(e);let t=document.getElementById(`appearance-language-${u()}`);t&&(t.checked=!0),m.error(y(e,a(`errors.saveFailed`)),{action:{label:a(`common.reload`),onClick:()=>location.reload()}})}})}};export{N as default};