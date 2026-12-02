import{E as e,a as t}from"./utils-Bvf3cM6C.js";import{t as n}from"./api-local-Cu5q2K-X.js";import"./api-BlGNJYRB.js";import{t as r}from"./state-BfvwiNnZ.js";import{_ as i,b as a,d as o,g as s,h as c,i as l,m as u,r as d,s as f,u as p,v as m,x as h,y as g}from"./empty-state-CBw9ff5V.js";import{n as _}from"./toast-rR_c1Dd2.js";import{t as v}from"./modal-Drdn3rhZ.js";import{t as y}from"./errors-DONA_old.js";var b=d(`<!-- @block: option -->\r
<button type="button" class="symbol-option\${isSel ? ' selected' : ''}" data-symbol="\${symbolId}"\r
  aria-pressed="\${isSel}" aria-label="\${escapeHtml(name)}" title="\${escapeHtml(name)}">\r
  \${icon(symbolId, { size: 24 })}\r
  <span class="symbol-option__check" aria-hidden="true">\${icon('check', { size: 12 })}</span>\r
</button>\r
\r
<!-- @block: group -->\r
<details class="symbol-group" data-category="\${categoryId}" open>\r
  <summary class="symbol-group__title">\r
    <span class="symbol-group__name">\${escapeHtml(categoryName)}</span>\r
    <span class="symbol-group__count" data-count>\${t('goal.symbolGroupCount', { count })}</span>\r
    <span class="symbol-group__chevron" aria-hidden="true">\${icon('chevron-right', { size: 18 })}</span>\r
  </summary>\r
  <div class="symbol-group__grid" role="group" aria-label="\${escapeHtml(categoryName)}">\r
    \${options}\r
  </div>\r
</details>\r
\r
<!-- @block: picker -->\r
<div class="symbol-picker" id="\${id}" data-selected="\${currentId}">\r
  <div class="symbol-picker__head">\r
    <span class="form-label form-label--secondary" id="\${id}-label">\${escapeHtml(label)}</span>\r
    <span class="symbol-picker__current" data-current>\r
      <span class="symbol-picker__current-icon" data-current-icon>\${icon(currentId, { size: 18 })}</span>\r
      <span data-current-name>\${escapeHtml(t('goal.symbolSelected', { name: currentName }))}</span>\r
    </span>\r
  </div>\r
  <div class="symbol-picker__search">\r
    <span class="symbol-picker__search-icon" aria-hidden="true">\${icon('magnifier', { size: 18 })}</span>\r
    <input class="form-input symbol-picker__input" id="\${id}-search" type="search"\r
      placeholder="\${escapeHtml(t('goal.symbolSearchPlaceholder'))}" aria-label="\${escapeHtml(t('goal.symbolSearchLabel'))}"\r
      aria-controls="\${id}-list" autocomplete="off" spellcheck="false" enterkeyhint="search">\r
  </div>\r
  <div class="symbol-picker__list" id="\${id}-list" role="group" aria-labelledby="\${id}-label">\r
    \${groups}\r
    <p class="symbol-picker__empty" data-empty hidden>\${escapeHtml(t('goal.symbolNoResults'))}</p>\r
  </div>\r
  <p class="sr-only" data-status aria-live="polite"></p>\r
</div>\r
`);function x(e,t){return l(b.option,{symbolId:e.id,isSel:e.id===t,name:a(e.id)})}function S({id:t=`symbol-picker`,selected:n=c,label:r=e(`goal.iconLabel`)}={}){let o=g(n)??g(`bike`),u=i.map(e=>{let t=s.filter(t=>t.category===e);return t.length?l(b.group,{categoryId:e,categoryName:m(e),count:t.length,options:t.map(e=>x(e,o.id)).join(``)}):``}).join(``);return l(b.picker,{id:t,label:r,groups:u,currentId:o.id,currentName:a(o.id)})}function C(t,n){if(!t)return;let r=t.querySelector(`.symbol-picker__input`),i=t.querySelector(`.symbol-picker__list`),o=[...t.querySelectorAll(`.symbol-group`)],s=[...t.querySelectorAll(`.symbol-option`)],c=t.querySelector(`[data-empty]`),l=t.querySelector(`[data-status]`),d=t.querySelector(`[data-current-icon]`),f=t.querySelector(`[data-current-name]`),p=!1,m=t=>{let n=t.trim()!==``;n&&!p&&o.forEach(e=>{e.dataset.userOpen=String(e.open)});let r=0;o.forEach(i=>{let a=0;i.querySelectorAll(`.symbol-option`).forEach(e=>{let n=h(g(e.dataset.symbol),t);e.hidden=!n,n&&a++}),r+=a,i.hidden=a===0,i.querySelector(`[data-count]`).textContent=e(`goal.symbolGroupCount`,{count:a}),n&&a&&(i.open=!0),!n&&p&&(i.open=i.dataset.userOpen!==`false`)}),c.hidden=r>0,l.textContent=n?r?e(`goal.symbolResults`,{count:r}):e(`goal.symbolNoResults`):``,p=n},_=(i,{focus:o=!1}={})=>{if(!g(i))return;t.dataset.selected=i,s.forEach(e=>{let t=e.dataset.symbol===i;e.classList.toggle(`selected`,t),e.setAttribute(`aria-pressed`,String(t))}),d.innerHTML=u(i,{size:18}),f.textContent=e(`goal.symbolSelected`,{name:a(i)}),r.value&&(r.value=``,m(``));let c=s.find(e=>e.dataset.symbol===i),l=c?.closest(`details`);l&&!l.open&&(l.open=!0),o&&c?.focus({preventScroll:!0}),c?.scrollIntoView({block:`nearest`}),n?.(i)};r.addEventListener(`input`,()=>m(r.value)),r.addEventListener(`keydown`,e=>{if(e.key===`Escape`&&r.value){e.preventDefault(),r.value=``,m(``);return}if(e.key===`Enter`&&r.value.trim()){e.preventDefault();let t=s.find(e=>!e.hidden);t&&_(t.dataset.symbol,{focus:!0});return}if(e.key===`ArrowDown`){let t=s.find(e=>!e.hidden&&e.offsetParent!==null);t&&(e.preventDefault(),t.focus())}}),i.addEventListener(`click`,e=>{let t=e.target.closest(`.symbol-option`);t&&_(t.dataset.symbol,{focus:!0})}),i.addEventListener(`keydown`,e=>{let t=e.target.closest?.(`.symbol-option`);if(!t||![`ArrowLeft`,`ArrowRight`,`ArrowUp`,`ArrowDown`,`Home`,`End`].includes(e.key))return;let n=s.filter(e=>!e.hidden&&e.offsetParent!==null),i=n.indexOf(t),a=null;if(e.key===`ArrowLeft`)a=n[i-1];else if(e.key===`ArrowRight`)a=n[i+1];else if(e.key===`Home`)a=n[0];else if(e.key===`End`)a=n[n.length-1];else{let i=t.getBoundingClientRect(),o=e.key===`ArrowDown`,s=n.filter(e=>{let t=e.getBoundingClientRect();return o?t.top>i.top+4:t.top<i.top-4});if(!s.length){o||(e.preventDefault(),r.focus());return}let c=o?Math.min(...s.map(e=>e.getBoundingClientRect().top)):Math.max(...s.map(e=>e.getBoundingClientRect().top));a=s.filter(e=>Math.abs(e.getBoundingClientRect().top-c)<4).reduce((e,t)=>Math.abs(t.getBoundingClientRect().left-i.left)<Math.abs(e.getBoundingClientRect().left-i.left)?t:e)}a&&(e.preventDefault(),a.focus(),a.scrollIntoView({block:`nearest`}))})}var w=d(`<!-- @block: goalForm -->\r
<div class="form-group form-group--primary">\r
  <label class="form-label" for="goal-name-input">\${t('goal.nameLabel')}</label>\r
  <input class="form-input" id="goal-name-input" type="text" enterkeyhint="done"\r
    placeholder="\${t('goal.namePlaceholder')}" maxlength="60" autocomplete="off" aria-required="true"\r
    value="\${escapeHtml(existing?.name ?? '')}">\r
</div>\r
<div class="form-group">\r
  <label class="form-label" for="goal-target-input">\${t('goal.targetLabel', { currency: escapeHtml(currency) })}</label>\r
  <div class="input-affix">\r
    <input class="form-input" id="goal-target-input" type="text" inputmode="decimal" enterkeyhint="done"\r
      placeholder="\${formatAmountInput(0)}" autocomplete="off" aria-required="true"\r
      value="\${formatAmountInput(existing?.targetAmount)}">\r
    <span class="input-affix__unit" aria-hidden="true">\${escapeHtml(currency)}</span>\r
  </div>\r
</div>\r
<div class="form-group">\r
  \${symbolPicker}\r
</div>\r
`),T=99999;async function E(i,a=null,{adjust:s=!1,targetAmount:u}={}){let d=!!a;d&&u!==void 0&&(a={...a,targetAmount:u});let{settings:m,children:h}=r(),b=m.currency??`€`,x=h.find(e=>e.id===i),E=g(a?.icon)?a.icon:c,D=e=>({name:e.querySelector(`#goal-name-input`)?.value?.trim(),targetAmount:p(e.querySelector(`#goal-target-input`)?.value).value}),O=new v({title:e(s?`goal.titleAdjust`:d?`goal.titleEdit`:`goal.titleCreate`),subtitle:d?e(`goal.subtitleEdit`):x?e(`goal.subtitleCreate`,{name:t(x.name)}):``,icon:`target`,tone:`goal`,help:`goals`,sheet:!0,content:l(w.goalForm,{currency:b,existing:a,symbolPicker:S({id:`goal-symbol-picker`,selected:E})}),actions:[{label:e(`common.cancel`),value:`cancel`,variant:`secondary`},{label:e(d?`common.save`:`common.create`),value:`submit`,variant:`primary`}],fields:{"goal-name-input":o(),"goal-target-input":f({max:T,currency:b})},submit:async(e,t)=>{let r={...D(t.root),icon:E};d?await n.updateGoal(a.id,r):await n.createGoal(i,r)},errorMessage:t=>y(t,e(`goal.saveFailed`))}).open();return C(document.getElementById(`goal-symbol-picker`),e=>{E=e}),await O===`submit`?(_.success(e(d?`goal.updated`:`goal.createdToast`)),!0):!1}export{E as t};