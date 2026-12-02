import{T as e,g as t,h as n,m as r,p as i,r as a,v as o,w as s,y as c}from"./utils-C-4ao4BG.js";import{t as l}from"./security-C8XA576a.js";import{i as u,r as d}from"./empty-state-C-y2e3Sd.js";import{r as f,t as p}from"./errors-BNoHBx7J.js";import{n as m,o as h,t as g}from"./modal-HpSVmAFR.js";import{h as _,m as v,p as y}from"./index-BuFuq-3l.js";var b=`<!-- @block: layout -->\r
<section class="appearance-view view-section" aria-label="\${t('navigation.appearance')}">\r
  \${sectionHeader({ level: 1, title: t('navigation.appearance') })}\r
\r
  <div class="appearance-card card">\r
    \${sectionHeader({ icon: 'moon', id: 'appearance-theme-title', title: t('appearance.themeTitle'), help: 'theme' })}\r
    <div class="appearance-choices appearance-themes" role="radiogroup"\r
      aria-labelledby="appearance-theme-title" aria-describedby="appearance-theme-hint">\r
      \${themes.map(th => \`\r
        <label class="appearance-choice\${th.value === theme ? ' active' : ''}">\r
          <input type="radio" name="app-theme" id="appearance-theme-\${th.value}"\r
            value="\${th.value}"\${th.value === theme ? ' checked' : ''}>\r
          <span>\${th.label}</span>\r
        </label>\r
      \`).join('')}\r
    </div>\r
    <p class="appearance-hint" id="appearance-theme-hint">\${t('appearance.themeSystemHint')}</p>\r
  </div>\r
\r
  <div class="appearance-card card">\r
    \${sectionHeader({\r
      icon: 'palette', title: t('appearance.accentTitle'), help: 'accentColor',\r
      subtitle: t('appearance.accentSubtitle'),\r
    })}\r
\r
    <!-- Preset swatches -->\r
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
    <!-- Live-Vorschau -->\r
    <div class="appearance-preview">\r
      <span class="appearance-preview-label">\${t('appearance.preview')}</span>\r
      <div class="appearance-preview-row">\r
        <button class="btn btn-primary" id="appearance-preview-btn" type="button" tabindex="-1" aria-hidden="true">\${t('appearance.previewButton')}</button>\r
        <div\r
          class="appearance-preview-badge"\r
          id="appearance-preview-badge"\r
          style="background: color-mix(in srgb, \${current} 15%, transparent); color: var(--accent-text)"\r
        >\${t('appearance.previewBadge')}</div>\r
      </div>\r
    </div>\r
\r
    <p class="appearance-hint">\${t('appearance.accentHint')}</p>\r
  </div>\r
\r
  <div class="appearance-card card">\r
    \${sectionHeader({ icon: 'globe', id: 'appearance-language-title', title: t('appearance.languageTitle'), help: 'language' })}\r
    <div class="appearance-choices appearance-languages" role="radiogroup"\r
      aria-labelledby="appearance-language-title" aria-describedby="appearance-language-hint">\r
      \${languages.map(l => \`\r
        <label class="appearance-choice\${l.code === language ? ' active' : ''}" lang="\${l.code}">\r
          <input type="radio" name="app-language" id="appearance-language-\${l.code}"\r
            value="\${l.code}"\${l.code === language ? ' checked' : ''}>\r
          <span>\${l.label}</span>\r
        </label>\r
      \`).join('')}\r
    </div>\r
    <p class="appearance-hint" id="appearance-language-hint">\${t('appearance.instantHint')}</p>\r
  </div>\r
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
`,x=d(`<!-- @block: picker -->\r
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
`),S=/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i,C=/^#[0-9a-f]{6}$/i;async function w(t,a){let o=i(t),s=new g({title:e(`appearance.colorPickerLabel`),subtitle:e(`appearance.customColorHint`),sheet:!0,initialFocus:`#custom-color-hue`,content:u(x.picker),actions:[{label:e(`common.cancel`),value:`cancel`,variant:`secondary`},{label:e(`common.save`),value:`save`,variant:`primary`}],validate:(t,n)=>{let r=n.root.querySelector(`#custom-color-hex`);return S.test(r.value.trim())?!0:(n.fieldError(r.id,e(`appearance.hexError`)),!1)},submit:(e,t)=>a(i(t.root.querySelector(`#custom-color-hex`).value)),errorMessage:()=>e(`errors.saveFailed`)}).open(),c=document.getElementById(`custom-color-picker`),l=c.querySelector(`#custom-color-hue`),d=c.querySelector(`#custom-color-saturation`),f=c.querySelector(`#custom-color-lightness`),p=c.querySelector(`#custom-color-hex`),_=[l,d,f],v=e=>{let[t,n,i]=r(e);l.value=String(Math.round(t*3600)/10),d.value=String(Math.round(n*1e3)/10),f.value=String(Math.round(i*1e3)/10)},y=e=>{c.style.setProperty(`--picker-color`,e),c.style.setProperty(`--picker-hue`,l.value),c.style.setProperty(`--picker-saturation`,`${d.value}%`),c.style.setProperty(`--picker-lightness`,`${f.value}%`),_.forEach((e,t)=>{let n=t===0?`°`:`%`;c.querySelector(`#${e.id}-value`).textContent=`${e.value}${n}`,e.setAttribute(`aria-valuetext`,`${e.value}${n}`)})},b=e=>{let t=i(e);v(t),y(t),m(c,p.id)};v(o),p.value=o,y(o),_.forEach(e=>{e.addEventListener(`input`,()=>{let e=n([Number(l.value)/360,Number(d.value)/100,Number(f.value)/100]);p.value=e,m(c,p.id),y(e)}),e.addEventListener(`keydown`,t=>{if(![`ArrowUp`,`ArrowRight`,`ArrowDown`,`ArrowLeft`].includes(t.key))return;t.preventDefault();let n=e.value;t.key===`ArrowUp`||t.key===`ArrowRight`?e.stepUp(10):e.stepDown(10),e.value!==n&&e.dispatchEvent(new Event(`input`,{bubbles:!0}))})}),p.addEventListener(`input`,()=>{m(c,p.id),C.test(p.value.trim())&&b(p.value)}),p.addEventListener(`change`,()=>{if(S.test(p.value.trim())){let e=i(p.value);p.value.trim().length===4&&b(e),p.value=e}else h(c,p.id,e(`appearance.hexError`),{autoClear:!1})}),await s}var T=`kidswallet-accent`,E=`kidswallet-custom-accent`,D=[{hex:`#118ab2`,key:`blue`},{hex:`#6c63ff`,key:`purple`},{hex:`#9b5de5`,key:`violet`},{hex:`#ef476f`,key:`pink`},{hex:`#ff6b6b`,key:`coral`},{hex:`#f9a826`,key:`orange`},{hex:`#43aa8b`,key:`green`},{hex:`#60656b`,key:`grey`}];function O(e=localStorage){let n=i(e.getItem(`kidswallet-accent`)||t.accent),r=e.getItem(E),a=r===null?null:i(r);return a===null&&!D.some(e=>e.hex===n)&&(a=n,e.setItem(E,a)),{current:n,custom:a}}function k(e,t=localStorage){let n=i(e),r=t.getItem(E);t.setItem(E,n);try{t.setItem(T,n)}catch(e){try{r===null?t.removeItem(E):t.setItem(E,r)}catch(t){throw AggregateError([e,t],`Failed to save and restore the custom accent`)}throw e}}var A=class{_current;_custom;_blocks;_blocked;constructor(){let{current:e,custom:t}=O();this._current=e,this._custom=t,this._blocks=d(b)}_renderPresets(){let t=D.map(t=>({hex:t.hex,label:e(`appearance.colors.${t.key}`)}));return this._custom!==null&&t.push({hex:this._custom,label:e(`appearance.savedCustomColor`)}),u(this._blocks.presets,{current:this._current,presets:t})}render(){return l()?u(this._blocks.layout,{current:this._current,presetMarkup:this._renderPresets(),custom:this._custom,themes:y.map(t=>({value:t,label:e(`appearance.themes.${t}`)})),theme:v(),languages:o,language:c()}):(this._blocked=!0,location.replace(`#/admin`),`<div></div>`)}mount(){if(this._blocked)return;let t=document.querySelector(`.appearance-themes`);t.addEventListener(`change`,async n=>{let r=n.target.closest(`input[name="app-theme"]`);if(!r)return;let i=r.value;t.querySelectorAll(`.appearance-choice`).forEach(e=>{e.classList.toggle(`active`,e.querySelector(`input`).value===i)});try{let e=r.getBoundingClientRect();await _(i,{x:e.left+e.width/2,y:e.top+e.height/2})}catch(t){console.error(t),f.error(p(t,e(`errors.saveFailed`)))}});let n=document.getElementById(`appearance-wheel-swatch`),r=document.getElementById(`appearance-preview-badge`),i=document.querySelector(`.appearance-view`),o=e=>{this._current=e,document.documentElement.style.setProperty(`--color-primary`,e),document.documentElement.style.setProperty(`--child-primary`,e),document.documentElement.style.setProperty(`--child-light`,`color-mix(in srgb, ${e} 15%, transparent)`),a(`accent`,e),a(`child`,e),n.style.background=this._custom??e,i.querySelectorAll(`.appearance-preset`).forEach(t=>{let n=t.dataset.color.toLowerCase()===e.toLowerCase();t.classList.toggle(`active`,n),t.setAttribute(`aria-pressed`,String(n))}),r.style.background=`color-mix(in srgb, ${e} 15%, transparent)`,r.style.color=`var(--accent-text)`},l=t=>{o(t);try{localStorage.setItem(T,t)}catch(t){console.error(t),f.error(p(t,e(`errors.saveFailed`)))}};i.addEventListener(`click`,e=>{let t=e.target.closest(`.appearance-preset`);t&&l(t.dataset.color)}),document.getElementById(`appearance-color-button`).addEventListener(`click`,()=>{w(this._custom??this._current,e=>{k(e),this._custom=e,o(e),i.querySelector(`.appearance-presets`).innerHTML=this._renderPresets()}).catch(t=>{console.error(t),f.error(p(t,e(`errors.actionFailed`)))})}),i.querySelector(`.appearance-languages`)?.addEventListener(`change`,async t=>{let n=t.target.closest(`input[name="app-language"]`)?.value;if(!(!n||n===c()))try{await s(n),f.success(e(`appearance.languageSaved`))}catch(t){console.error(t);let n=document.getElementById(`appearance-language-${c()}`);n&&(n.checked=!0),f.error(p(t,e(`errors.saveFailed`)))}})}};export{A as default};