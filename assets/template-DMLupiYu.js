import{A as e,T as t,_ as n,b as r,g as i,h as a,m as o,n as s,r as c,t as l,x as u,y as d}from"./icons-BJB-_VqK.js";import{n as f}from"./EmptyState-C9q6pjzt.js";import{i as p}from"./security-RVV2Ko9z.js";function m(e){let t=String(e??``).replace(/[\s€$£]/g,``);return t?/^[-−]/.test(t)?{empty:!1,value:NaN,error:`negative`}:(t.includes(`,`)&&t.includes(`.`)&&(t=t.lastIndexOf(`,`)>t.lastIndexOf(`.`)?t.replace(/\./g,``):t.replace(/,/g,``)),t=t.replace(`,`,`.`),/^(\d+\.?\d*|\.\d+)$/.test(t)?(t.split(`.`)[1]??``).length>2?{empty:!1,value:NaN,error:`decimals`}:{empty:!1,value:Number(t),error:``}:{empty:!1,value:NaN,error:`invalid`}):{empty:!0,value:NaN,error:``}}function h(){try{return new Intl.NumberFormat(t()).formatToParts(1.5).find(e=>e.type===`decimal`)?.value??`.`}catch{return`.`}}function g(e){return e==null||isNaN(e)?``:Number(e).toFixed(2).replace(`.`,h())}function _({max:t,currency:r=`€`}){return i=>{let{empty:a,value:o,error:s}=m(i);return a?e(`validation.amountRequired`):s===`negative`?e(`validation.amountNotNegative`):s===`decimals`?e(`validation.amountDecimals`):s?e(`validation.amountInvalid`):o<=0?e(`validation.amountRequired`):o>t?e(`validation.amountMax`,{max:n(t,r)}):``}}function v({max:t}={}){return n=>{let r=String(n??``).trim();if(!r)return e(`validation.dateRequired`);let i=new Date(`${r}T00:00:00`);return!/^\d{4}-\d{2}-\d{2}$/.test(r)||Number.isNaN(i.getTime())?e(`validation.dateInvalid`):t&&r>t?e(`validation.dateFuture`):``}}function y(t){return n=>String(n??``).trim()?``:t??e(`validation.nameRequired`)}function b(e,t,n){return r=>{let i=String(r??``).trim(),a=Number(i);return/^\d+$/.test(i)&&a>=e&&a<=t?``:typeof n==`function`?n():n}}function x(t=`star`,n=`avatar-picker`){let r=l.map(e=>`
    <button
      type="button"
      class="avatar-option${e===t?` selected`:``}"
      data-avatar="${e}"
      data-picker="${n}"
      aria-label="${a(c(e))}"
      aria-pressed="${e===t}"
    >${s(e,{size:28})}</button>
  `).join(``);return`
    <div class="avatar-picker" id="${n}" role="group" aria-label="${a(e(`symbols.avatarPickerLabel`))}">
      ${r}
    </div>
  `}function S(e,t){let n=document.getElementById(e);if(!n)return()=>{};let r=e=>{let r=e.target.closest(`[data-avatar]`);if(!r)return;let i=r.dataset.avatar;n.querySelectorAll(`.avatar-option`).forEach(e=>{e.classList.toggle(`selected`,e.dataset.avatar===i),e.setAttribute(`aria-pressed`,String(e.dataset.avatar===i))}),t(i)};return n.addEventListener(`click`,r),()=>n.removeEventListener(`click`,r)}var C=[{index:0,nameKey:`purple`,primary:`#6c63ff`,light:`#ede9ff`},{index:1,nameKey:`coral`,primary:`#ff6b6b`,light:`#fff0f0`},{index:2,nameKey:`green`,primary:`#43aa8b`,light:`#e8f8f1`},{index:3,nameKey:`orange`,primary:`#f9a826`,light:`#fff8e1`},{index:4,nameKey:`pink`,primary:`#ef476f`,light:`#fce4ec`},{index:5,nameKey:`blue`,primary:`#118ab2`,light:`#e1f5fe`},{index:6,nameKey:`lightGreen`,primary:`#8ac926`,light:`#f1f8e9`},{index:7,nameKey:`violet`,primary:`#9b5de5`,light:`#f3e5ff`}];function w(t){return e(`symbols.colors.${t.nameKey}`)}function T(t=0,n=`color-picker`){let r=C.map(e=>`
    <button
      type="button"
      class="color-swatch${e.index===t?` selected`:``}"
      style="background-color: ${e.primary};"
      data-palette-index="${e.index}"
      data-picker="${n}"
      aria-label="${a(w(e))}"
      aria-pressed="${e.index===t}"
      title="${a(w(e))}"
    ></button>
  `).join(``);return`
    <div class="color-picker" id="${n}" role="group" aria-label="${e(`symbols.colorPickerLabel`)}">
      ${r}
    </div>
  `}function E(e,t){let n=document.getElementById(e);if(!n)return()=>{};let r=e=>{let r=e.target.closest(`[data-palette-index]`);if(!r)return;let i=Number(r.dataset.paletteIndex);n.querySelectorAll(`.color-swatch`).forEach(e=>{let t=Number(e.dataset.paletteIndex)===i;e.classList.toggle(`selected`,t),e.setAttribute(`aria-pressed`,String(t))}),t(i)};return n.addEventListener(`click`,r),()=>n.removeEventListener(`click`,r)}var D={success:`check-circle`,info:`info`,attention:`alert-circle`};function O({tone:e=`info`,text:t,icon:n,href:r}={}){let i=`${s(n||D[e]||`info`,{size:16})}<span>${a(t)}</span>`,o=`status-hint status-hint--${e}`;return r?`<a class="${o}" href="${a(r)}">${i}</a>`:`<span class="${o}">${i}</span>`}function k(t=[],n=e(`common.hints`)){return t.length?`
    <ul class="status-list" aria-label="${a(n)}">
      ${t.map(e=>`<li>${O(e)}</li>`).join(``)}
    </ul>`:``}var A=`−`;function j(e,t=`€`){return e===0?n(0,t):`${e<0?A:`+`}${n(Math.abs(e),t)}`}function M({value:e,label:t,tone:n=`neutral`,emphasis:r=!1}){return`
    <div class="stat-tile stat-tile--${n}${r?` stat-tile--emphasis`:``}">
      <dt class="stat-tile__label">${a(t)}</dt>
      <dd class="stat-tile__value">${a(e)}</dd>
    </div>`}function N(e,t){return`
    <div class="stat-group">
      ${t?`<h3 class="stat-group__title">${a(t)}</h3>`:``}
      <dl class="stat-group__tiles">${e.map(M).join(``)}</dl>
    </div>`}function P({income:t,expense:n,net:r},i,a=`€`){return N([{value:j(t,a),label:e(`dashboard.statIncome`),tone:t?`pos`:`muted`},{value:j(-n,a),label:e(`dashboard.statExpense`),tone:n?`neg`:`muted`},{value:j(r,a),label:e(`dashboard.statNet`),tone:`neutral`,emphasis:!0}],i)}function F({title:e,id:t,level:n=2,icon:r,subtitle:i,action:o,controls:c,help:l,className:u=``}){let d=`h${n}`,f=n===1?24:18;return`
    <header class="section-header section-header--h${n}${u?` ${u}`:``}">
      <div class="section-header__row">
        <${d} class="section-header__title"${t?` id="${t}"`:``}>
          ${r?s(r,{size:f,className:`inline-icon`}):``}<span>${a(e)}</span>
        </${d}>
        ${l?p(l):``}
      </div>
      ${o||c?`<div class="section-header__actions">${c??``}${o?I(o):``}</div>`:``}
      ${i?`<p class="section-header__subtitle">${a(i)}</p>`:``}
    </header>`}function I({id:e,label:t,icon:n,ariaLabel:r,variant:i=`ghost`}){return`<button class="btn btn-${i}${i===`ghost`?` btn-sm`:``} section-header__action" id="${e}" type="button"${r?` aria-label="${a(r)}"`:``}>
    ${n?s(n,{size:i===`ghost`?16:18}):``}<span>${a(t)}</span>
  </button>`}var L={t:e,formatCurrency:n,escapeHtml:a,calcPercent:o,getPaletteColors:u,formatAllowanceSchedule:i,get DAY_NAMES(){return r()},formatRelativeDate:d,icon:s,AVATAR_ICON_KEYS:l,renderAvatarPicker:x,renderColorPicker:T,renderEmptyState:f,renderStatusHint:O,renderStatusList:k,renderStatGroup:N,renderPeriodStats:P,formatSignedCurrency:j,formatAmountInput:g,helpButton:p,sectionHeader:F};function R(e){let t={},n=/<!--\s*@block:\s*(\w+)\s*-->([\s\S]*?)(?=<!--\s*@block:|$)/g,r;for(;(r=n.exec(e))!==null;)t[r[1]]=r[2].trim();return t}function z(e,t={}){let n={...L,...t};return Function(...Object.keys(n),`return \`${e}\``)(...Object.values(n))}export{_ as a,b as c,S as i,m as l,z as n,v as o,E as r,g as s,R as t,y as u};