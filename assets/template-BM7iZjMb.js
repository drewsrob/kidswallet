import{a as e,b as t,d as n,h as r,i,l as a,o,s,u as c}from"./utils-Iz2pwnxX.js";import{i as l}from"./security-CgASLs4l.js";import{n as u,r as d,t as f}from"./icons-ClG39VsV.js";import{m as p}from"./index-DR8CXsaz.js";function m(e){let t=String(e??``).replace(/[\s€$£]/g,``);return t?/^[-−]/.test(t)?{empty:!1,value:NaN,error:`negative`}:(t.includes(`,`)&&t.includes(`.`)&&(t=t.lastIndexOf(`,`)>t.lastIndexOf(`.`)?t.replace(/\./g,``):t.replace(/,/g,``)),t=t.replace(`,`,`.`),/^(\d+\.?\d*|\.\d+)$/.test(t)?(t.split(`.`)[1]??``).length>2?{empty:!1,value:NaN,error:`decimals`}:{empty:!1,value:Number(t),error:``}:{empty:!1,value:NaN,error:`invalid`}):{empty:!0,value:NaN,error:``}}function h(){try{return new Intl.NumberFormat(r()).formatToParts(1.5).find(e=>e.type===`decimal`)?.value??`.`}catch{return`.`}}function g(e){return e==null||isNaN(e)?``:Number(e).toFixed(2).replace(`.`,h())}function _({max:e,currency:n=`€`}){return r=>{let{empty:i,value:a,error:o}=m(r);return i?t(`validation.amountRequired`):o===`negative`?t(`validation.amountNotNegative`):o===`decimals`?t(`validation.amountDecimals`):o?t(`validation.amountInvalid`):a<=0?t(`validation.amountRequired`):a>e?t(`validation.amountMax`,{max:s(e,n)}):``}}function v({max:e}={}){return n=>{let r=String(n??``).trim();if(!r)return t(`validation.dateRequired`);let i=new Date(`${r}T00:00:00`);return!/^\d{4}-\d{2}-\d{2}$/.test(r)||Number.isNaN(i.getTime())?t(`validation.dateInvalid`):e&&r>e?t(`validation.dateFuture`):``}}function y(e){return n=>String(n??``).trim()?``:e??t(`validation.nameRequired`)}function b(e,t,n){return r=>{let i=String(r??``).trim(),a=Number(i);return/^\d+$/.test(i)&&a>=e&&a<=t?``:typeof n==`function`?n():n}}function x(n=`star`,r=`avatar-picker`){let i=f.map(t=>`
    <button
      type="button"
      class="avatar-option${t===n?` selected`:``}"
      data-avatar="${t}"
      data-picker="${r}"
      aria-label="${e(d(t))}"
      aria-pressed="${t===n}"
    >${u(t,{size:28})}</button>
  `).join(``);return`
    <div class="avatar-picker" id="${r}" role="group" aria-label="${e(t(`symbols.avatarPickerLabel`))}">
      ${i}
    </div>
  `}function S(e,t){let n=document.getElementById(e);if(!n)return()=>{};let r=e=>{let r=e.target.closest(`[data-avatar]`);if(!r)return;let i=r.dataset.avatar;n.querySelectorAll(`.avatar-option`).forEach(e=>{e.classList.toggle(`selected`,e.dataset.avatar===i),e.setAttribute(`aria-pressed`,String(e.dataset.avatar===i))}),t(i)};return n.addEventListener(`click`,r),()=>n.removeEventListener(`click`,r)}var C=[{index:0,nameKey:`purple`,primary:`#6c63ff`,light:`#ede9ff`},{index:1,nameKey:`coral`,primary:`#ff6b6b`,light:`#fff0f0`},{index:2,nameKey:`green`,primary:`#43aa8b`,light:`#e8f8f1`},{index:3,nameKey:`orange`,primary:`#f9a826`,light:`#fff8e1`},{index:4,nameKey:`pink`,primary:`#ef476f`,light:`#fce4ec`},{index:5,nameKey:`blue`,primary:`#118ab2`,light:`#e1f5fe`},{index:6,nameKey:`lightGreen`,primary:`#8ac926`,light:`#f1f8e9`},{index:7,nameKey:`violet`,primary:`#9b5de5`,light:`#f3e5ff`}];function w(e){return t(`symbols.colors.${e.nameKey}`)}function T(n=0,r=`color-picker`){let i=C.map(t=>`
    <button
      type="button"
      class="color-swatch${t.index===n?` selected`:``}"
      style="background-color: ${t.primary};"
      data-palette-index="${t.index}"
      data-picker="${r}"
      aria-label="${e(w(t))}"
      aria-pressed="${t.index===n}"
      title="${e(w(t))}"
    ></button>
  `).join(``);return`
    <div class="color-picker" id="${r}" role="group" aria-label="${t(`symbols.colorPickerLabel`)}">
      ${i}
    </div>
  `}function E(e,t){let n=document.getElementById(e);if(!n)return()=>{};let r=e=>{let r=e.target.closest(`[data-palette-index]`);if(!r)return;let i=Number(r.dataset.paletteIndex);n.querySelectorAll(`.color-swatch`).forEach(e=>{let t=Number(e.dataset.paletteIndex)===i;e.classList.toggle(`selected`,t),e.setAttribute(`aria-pressed`,String(t))}),t(i)};return n.addEventListener(`click`,r),()=>n.removeEventListener(`click`,r)}var D={success:`check-circle`,info:`info`,attention:`alert-circle`};function O({tone:t=`info`,text:n,icon:r,href:i}={}){let a=`${u(r||D[t]||`info`,{size:16})}<span>${e(n)}</span>`,o=`status-hint status-hint--${t}`;return i?`<a class="${o}" href="${e(i)}">${a}</a>`:`<span class="${o}">${a}</span>`}function k(n=[],r=t(`common.hints`)){return n.length?`
    <ul class="status-list" aria-label="${e(r)}">
      ${n.map(e=>`<li>${O(e)}</li>`).join(``)}
    </ul>`:``}var A=`−`;function j(e,t=`€`){return e===0?s(0,t):`${e<0?A:`+`}${s(Math.abs(e),t)}`}function M({value:t,label:n,tone:r=`neutral`,emphasis:i=!1}){return`
    <div class="stat-tile stat-tile--${r}${i?` stat-tile--emphasis`:``}">
      <dt class="stat-tile__label">${e(n)}</dt>
      <dd class="stat-tile__value">${e(t)}</dd>
    </div>`}function N(t,n){return`
    <div class="stat-group">
      ${n?`<h3 class="stat-group__title">${e(n)}</h3>`:``}
      <dl class="stat-group__tiles">${t.map(M).join(``)}</dl>
    </div>`}function P({income:e,expense:n,net:r},i,a=`€`){return N([{value:j(e,a),label:t(`dashboard.statIncome`),tone:e?`pos`:`muted`},{value:j(-n,a),label:t(`dashboard.statExpense`),tone:n?`neg`:`muted`},{value:j(r,a),label:t(`dashboard.statNet`),tone:`neutral`,emphasis:!0}],i)}function F({title:t,id:n,level:r=2,icon:i,subtitle:a,action:o,controls:s,help:c,className:d=``}){let f=`h${r}`,p=r===1?24:18;return`
    <header class="section-header section-header--h${r}${d?` ${d}`:``}">
      <div class="section-header__row">
        <${f} class="section-header__title"${n?` id="${n}"`:``}>
          ${i?u(i,{size:p,className:`inline-icon`}):``}<span>${e(t)}</span>
        </${f}>
        ${c?l(c):``}
      </div>
      ${o||s?`<div class="section-header__actions">${s??``}${o?I(o):``}</div>`:``}
      ${a?`<p class="section-header__subtitle">${e(a)}</p>`:``}
    </header>`}function I({id:t,label:n,icon:r,ariaLabel:i,variant:a=`ghost`}){return`<button class="btn btn-${a}${a===`ghost`?` btn-sm`:``} section-header__action" id="${t}" type="button"${i?` aria-label="${e(i)}"`:``}>
    ${r?u(r,{size:a===`ghost`?16:18}):``}<span>${e(n)}</span>
  </button>`}var L={t,formatCurrency:s,escapeHtml:e,calcPercent:i,getPaletteColors:n,formatAllowanceSchedule:o,get DAY_NAMES(){return c()},formatRelativeDate:a,icon:u,AVATAR_ICON_KEYS:f,renderAvatarPicker:x,renderColorPicker:T,renderEmptyState:p,renderStatusHint:O,renderStatusList:k,renderStatGroup:N,renderPeriodStats:P,formatSignedCurrency:j,formatAmountInput:g,helpButton:l,sectionHeader:F};function R(e){let t={},n=/<!--\s*@block:\s*(\w+)\s*-->([\s\S]*?)(?=<!--\s*@block:|$)/g,r;for(;(r=n.exec(e))!==null;)t[r[1]]=r[2].trim();return t}function z(e,t={}){let n={...L,...t};return Function(...Object.keys(n),`return \`${e}\``)(...Object.values(n))}export{_ as a,b as c,S as i,m as l,z as n,v as o,E as r,g as s,R as t,y as u};