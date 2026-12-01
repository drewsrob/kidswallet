import{S as e,_ as t,a as n,d as r,i,l as a,o,s,u as c}from"./utils-DLAqyv1s.js";import{i as l}from"./security-BPgxqciO.js";import{n as u,r as d,t as f}from"./icons-BrCp99g8.js";import{m as p}from"./index-DOuu1xvf.js";function m(e){let t=String(e??``).replace(/[\s€$£]/g,``);return t?/^[-−]/.test(t)?{empty:!1,value:NaN,error:`negative`}:(t.includes(`,`)&&t.includes(`.`)&&(t=t.lastIndexOf(`,`)>t.lastIndexOf(`.`)?t.replace(/\./g,``):t.replace(/,/g,``)),t=t.replace(`,`,`.`),/^(\d+\.?\d*|\.\d+)$/.test(t)?(t.split(`.`)[1]??``).length>2?{empty:!1,value:NaN,error:`decimals`}:{empty:!1,value:Number(t),error:``}:{empty:!1,value:NaN,error:`invalid`}):{empty:!0,value:NaN,error:``}}function h(){try{return new Intl.NumberFormat(t()).formatToParts(1.5).find(e=>e.type===`decimal`)?.value??`.`}catch{return`.`}}function g(e){return e==null||isNaN(e)?``:Number(e).toFixed(2).replace(`.`,h())}function _({max:t,currency:n=`€`}){return r=>{let{empty:i,value:a,error:o}=m(r);return i?e(`validation.amountRequired`):o===`negative`?e(`validation.amountNotNegative`):o===`decimals`?e(`validation.amountDecimals`):o?e(`validation.amountInvalid`):a<=0?e(`validation.amountRequired`):a>t?e(`validation.amountMax`,{max:s(t,n)}):``}}function v({max:t}={}){return n=>{let r=String(n??``).trim();if(!r)return e(`validation.dateRequired`);let i=new Date(`${r}T00:00:00`);return!/^\d{4}-\d{2}-\d{2}$/.test(r)||Number.isNaN(i.getTime())?e(`validation.dateInvalid`):t&&r>t?e(`validation.dateFuture`):``}}function y(t){return n=>String(n??``).trim()?``:t??e(`validation.nameRequired`)}function b(e,t,n){return r=>{let i=String(r??``).trim(),a=Number(i);return/^\d+$/.test(i)&&a>=e&&a<=t?``:typeof n==`function`?n():n}}function x(t=`star`,r=`avatar-picker`){let i=f.map(e=>`
    <button
      type="button"
      class="avatar-option${e===t?` selected`:``}"
      data-avatar="${e}"
      data-picker="${r}"
      aria-label="${n(d(e))}"
      aria-pressed="${e===t}"
    >${u(e,{size:28})}</button>
  `).join(``);return`
    <div class="avatar-picker" id="${r}" role="group" aria-label="${n(e(`symbols.avatarPickerLabel`))}">
      ${i}
    </div>
  `}function S(e,t){let n=document.getElementById(e);if(!n)return()=>{};let r=e=>{let r=e.target.closest(`[data-avatar]`);if(!r)return;let i=r.dataset.avatar;n.querySelectorAll(`.avatar-option`).forEach(e=>{e.classList.toggle(`selected`,e.dataset.avatar===i),e.setAttribute(`aria-pressed`,String(e.dataset.avatar===i))}),t(i)};return n.addEventListener(`click`,r),()=>n.removeEventListener(`click`,r)}var C=[{index:0,nameKey:`purple`,primary:`#6c63ff`,light:`#ede9ff`},{index:1,nameKey:`coral`,primary:`#ff6b6b`,light:`#fff0f0`},{index:2,nameKey:`green`,primary:`#43aa8b`,light:`#e8f8f1`},{index:3,nameKey:`orange`,primary:`#f9a826`,light:`#fff8e1`},{index:4,nameKey:`pink`,primary:`#ef476f`,light:`#fce4ec`},{index:5,nameKey:`blue`,primary:`#118ab2`,light:`#e1f5fe`},{index:6,nameKey:`lightGreen`,primary:`#8ac926`,light:`#f1f8e9`},{index:7,nameKey:`violet`,primary:`#9b5de5`,light:`#f3e5ff`}];function w(t){return e(`symbols.colors.${t.nameKey}`)}function T(t=0,r=`color-picker`){let i=C.map(e=>`
    <button
      type="button"
      class="color-swatch${e.index===t?` selected`:``}"
      style="background-color: ${e.primary};"
      data-palette-index="${e.index}"
      data-picker="${r}"
      aria-label="${n(w(e))}"
      aria-pressed="${e.index===t}"
      title="${n(w(e))}"
    ></button>
  `).join(``);return`
    <div class="color-picker" id="${r}" role="group" aria-label="${e(`symbols.colorPickerLabel`)}">
      ${i}
    </div>
  `}function E(e,t){let n=document.getElementById(e);if(!n)return()=>{};let r=e=>{let r=e.target.closest(`[data-palette-index]`);if(!r)return;let i=Number(r.dataset.paletteIndex);n.querySelectorAll(`.color-swatch`).forEach(e=>{let t=Number(e.dataset.paletteIndex)===i;e.classList.toggle(`selected`,t),e.setAttribute(`aria-pressed`,String(t))}),t(i)};return n.addEventListener(`click`,r),()=>n.removeEventListener(`click`,r)}var D={success:`check-circle`,info:`info`,attention:`alert-circle`};function O({tone:e=`info`,text:t,icon:r,href:i}={}){let a=`${u(r||D[e]||`info`,{size:16})}<span>${n(t)}</span>`,o=`status-hint status-hint--${e}`;return i?`<a class="${o}" href="${n(i)}">${a}</a>`:`<span class="${o}">${a}</span>`}function k(t=[],r=e(`common.hints`)){return t.length?`
    <ul class="status-list" aria-label="${n(r)}">
      ${t.map(e=>`<li>${O(e)}</li>`).join(``)}
    </ul>`:``}var A=`−`;function j(e,t=`€`){return e===0?s(0,t):`${e<0?A:`+`}${s(Math.abs(e),t)}`}function M({value:e,label:t,tone:r=`neutral`,emphasis:i=!1}){return`
    <div class="stat-tile stat-tile--${r}${i?` stat-tile--emphasis`:``}">
      <dt class="stat-tile__label">${n(t)}</dt>
      <dd class="stat-tile__value">${n(e)}</dd>
    </div>`}function N(e,t){return`
    <div class="stat-group">
      ${t?`<h3 class="stat-group__title">${n(t)}</h3>`:``}
      <dl class="stat-group__tiles">${e.map(M).join(``)}</dl>
    </div>`}function P({income:t,expense:n,net:r},i,a=`€`){return N([{value:j(t,a),label:e(`dashboard.statIncome`),tone:t?`pos`:`muted`},{value:j(-n,a),label:e(`dashboard.statExpense`),tone:n?`neg`:`muted`},{value:j(r,a),label:e(`dashboard.statNet`),tone:`neutral`,emphasis:!0}],i)}function F({title:e,id:t,level:r=2,icon:i,subtitle:a,action:o,controls:s,help:c,className:d=``}){let f=`h${r}`,p=r===1?24:18;return`
    <header class="section-header section-header--h${r}${d?` ${d}`:``}">
      <div class="section-header__row">
        <${f} class="section-header__title"${t?` id="${t}"`:``}>
          ${i?u(i,{size:p,className:`inline-icon`}):``}<span>${n(e)}</span>
        </${f}>
        ${c?l(c):``}
      </div>
      ${o||s?`<div class="section-header__actions">${s??``}${o?I(o):``}</div>`:``}
      ${a?`<p class="section-header__subtitle">${n(a)}</p>`:``}
    </header>`}function I({id:e,label:t,icon:r,ariaLabel:i,variant:a=`ghost`}){return`<button class="btn btn-${a}${a===`ghost`?` btn-sm`:``} section-header__action" id="${e}" type="button"${i?` aria-label="${n(i)}"`:``}>
    ${r?u(r,{size:a===`ghost`?16:18}):``}<span>${n(t)}</span>
  </button>`}var L={t:e,formatCurrency:s,escapeHtml:n,calcPercent:i,getPaletteColors:r,formatAllowanceSchedule:o,get DAY_NAMES(){return c()},formatRelativeDate:a,icon:u,AVATAR_ICON_KEYS:f,renderAvatarPicker:x,renderColorPicker:T,renderEmptyState:p,renderStatusHint:O,renderStatusList:k,renderStatGroup:N,renderPeriodStats:P,formatSignedCurrency:j,formatAmountInput:g,helpButton:l,sectionHeader:F};function R(e){let t={},n=/<!--\s*@block:\s*(\w+)\s*-->([\s\S]*?)(?=<!--\s*@block:|$)/g,r;for(;(r=n.exec(e))!==null;)t[r[1]]=r[2].trim();return t}function z(e,t={}){let n={...L,...t};return Function(...Object.keys(n),`return \`${e}\``)(...Object.values(n))}export{_ as a,b as c,S as i,m as l,z as n,v as o,E as r,g as s,R as t,y as u};