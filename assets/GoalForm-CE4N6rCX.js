import{S as e,a as t}from"./utils-DIXslHkT.js";import{t as n}from"./api-local-Dog8WFzd.js";import"./api-DdEZi3tr.js";import{s as r}from"./security-Dyplg02h.js";import{a as i,c as a,i as o,l as s,n as c,o as l,s as u,u as d}from"./icons-DYfqzC2T.js";import{r as f,t as p}from"./errors-CEqShfM7.js";import{t as m}from"./Modal-CWGz-Te8.js";import{a as h,l as g,n as _,t as v,u as y}from"./template-CiBhQNTs.js";function b(e,n){let r=e.id===n,i=t(s(e.id));return`
    <button type="button" class="symbol-option${r?` selected`:``}" data-symbol="${e.id}"
      aria-pressed="${r}" aria-label="${i}" title="${i}">
      ${c(e.id,{size:24})}
      <span class="symbol-option__check" aria-hidden="true">${c(`check`,{size:12})}</span>
    </button>`}function x({id:n=`symbol-picker`,selected:r=o,label:d=e(`goal.iconLabel`)}={}){let f=a(r)??a(`bike`),p=l.map(n=>{let r=i.filter(e=>e.category===n);if(!r.length)return``;let a=t(u(n));return`
      <details class="symbol-group" data-category="${n}" open>
        <summary class="symbol-group__title">
          <span class="symbol-group__name">${a}</span>
          <span class="symbol-group__count" data-count>${e(`goal.symbolGroupCount`,{count:r.length})}</span>
          <span class="symbol-group__chevron" aria-hidden="true">${c(`chevron-right`,{size:18})}</span>
        </summary>
        <div class="symbol-group__grid" role="group" aria-label="${a}">
          ${r.map(e=>b(e,f.id)).join(``)}
        </div>
      </details>`}).join(``);return`
    <div class="symbol-picker" id="${n}" data-selected="${f.id}">
      <div class="symbol-picker__head">
        <span class="form-label form-label--secondary" id="${n}-label">${t(d)}</span>
        <span class="symbol-picker__current" data-current>
          <span class="symbol-picker__current-icon" data-current-icon>${c(f.id,{size:18})}</span>
          <span data-current-name>${t(e(`goal.symbolSelected`,{name:s(f.id)}))}</span>
        </span>
      </div>
      <div class="symbol-picker__search">
        <span class="symbol-picker__search-icon" aria-hidden="true">${c(`magnifier`,{size:18})}</span>
        <input class="form-input symbol-picker__input" id="${n}-search" type="search"
          placeholder="${t(e(`goal.symbolSearchPlaceholder`))}" aria-label="${t(e(`goal.symbolSearchLabel`))}"
          aria-controls="${n}-list" autocomplete="off" spellcheck="false" enterkeyhint="search">
      </div>
      <div class="symbol-picker__list" id="${n}-list" role="group" aria-labelledby="${n}-label">
        ${p}
        <p class="symbol-picker__empty" data-empty hidden>${t(e(`goal.symbolNoResults`))}</p>
      </div>
      <p class="sr-only" data-status aria-live="polite"></p>
    </div>`}function S(t,n){if(!t)return;let r=t.querySelector(`.symbol-picker__input`),i=t.querySelector(`.symbol-picker__list`),o=[...t.querySelectorAll(`.symbol-group`)],l=[...t.querySelectorAll(`.symbol-option`)],u=t.querySelector(`[data-empty]`),f=t.querySelector(`[data-status]`),p=t.querySelector(`[data-current-icon]`),m=t.querySelector(`[data-current-name]`),h=!1,g=t=>{let n=t.trim()!==``;n&&!h&&o.forEach(e=>{e.dataset.userOpen=String(e.open)});let r=0;o.forEach(i=>{let o=0;i.querySelectorAll(`.symbol-option`).forEach(e=>{let n=d(a(e.dataset.symbol),t);e.hidden=!n,n&&o++}),r+=o,i.hidden=o===0,i.querySelector(`[data-count]`).textContent=e(`goal.symbolGroupCount`,{count:o}),n&&o&&(i.open=!0),!n&&h&&(i.open=i.dataset.userOpen!==`false`)}),u.hidden=r>0,f.textContent=n?r?e(`goal.symbolResults`,{count:r}):e(`goal.symbolNoResults`):``,h=n},_=(i,{focus:o=!1}={})=>{if(!a(i))return;t.dataset.selected=i,l.forEach(e=>{let t=e.dataset.symbol===i;e.classList.toggle(`selected`,t),e.setAttribute(`aria-pressed`,String(t))}),p.innerHTML=c(i,{size:18}),m.textContent=e(`goal.symbolSelected`,{name:s(i)}),r.value&&(r.value=``,g(``));let u=l.find(e=>e.dataset.symbol===i),d=u?.closest(`details`);d&&!d.open&&(d.open=!0),o&&u?.focus({preventScroll:!0}),u?.scrollIntoView({block:`nearest`}),n?.(i)};r.addEventListener(`input`,()=>g(r.value)),r.addEventListener(`keydown`,e=>{if(e.key===`Escape`&&r.value){e.preventDefault(),r.value=``,g(``);return}if(e.key===`Enter`&&r.value.trim()){e.preventDefault();let t=l.find(e=>!e.hidden);t&&_(t.dataset.symbol,{focus:!0});return}if(e.key===`ArrowDown`){let t=l.find(e=>!e.hidden&&e.offsetParent!==null);t&&(e.preventDefault(),t.focus())}}),i.addEventListener(`click`,e=>{let t=e.target.closest(`.symbol-option`);t&&_(t.dataset.symbol,{focus:!0})}),i.addEventListener(`keydown`,e=>{let t=e.target.closest?.(`.symbol-option`);if(!t||![`ArrowLeft`,`ArrowRight`,`ArrowUp`,`ArrowDown`,`Home`,`End`].includes(e.key))return;let n=l.filter(e=>!e.hidden&&e.offsetParent!==null),i=n.indexOf(t),a=null;if(e.key===`ArrowLeft`)a=n[i-1];else if(e.key===`ArrowRight`)a=n[i+1];else if(e.key===`Home`)a=n[0];else if(e.key===`End`)a=n[n.length-1];else{let i=t.getBoundingClientRect(),o=e.key===`ArrowDown`,s=n.filter(e=>{let t=e.getBoundingClientRect();return o?t.top>i.top+4:t.top<i.top-4});if(!s.length){o||(e.preventDefault(),r.focus());return}let c=o?Math.min(...s.map(e=>e.getBoundingClientRect().top)):Math.max(...s.map(e=>e.getBoundingClientRect().top));a=s.filter(e=>Math.abs(e.getBoundingClientRect().top-c)<4).reduce((e,t)=>Math.abs(t.getBoundingClientRect().left-i.left)<Math.abs(e.getBoundingClientRect().left-i.left)?t:e)}a&&(e.preventDefault(),a.focus(),a.scrollIntoView({block:`nearest`}))})}var C=v(`<!-- @block: goalForm -->\r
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
`),w=99999;async function T(i,s=null,{adjust:c=!1,targetAmount:l}={}){let u=!!s;u&&l!==void 0&&(s={...s,targetAmount:l});let{settings:d,children:v}=r(),b=d.currency??`€`,T=v.find(e=>e.id===i),E=a(s?.icon)?s.icon:o,D=e=>({name:e.querySelector(`#goal-name-input`)?.value?.trim(),targetAmount:g(e.querySelector(`#goal-target-input`)?.value).value}),O=new m({title:e(c?`goal.titleAdjust`:u?`goal.titleEdit`:`goal.titleCreate`),subtitle:u?e(`goal.subtitleEdit`):T?e(`goal.subtitleCreate`,{name:t(T.name)}):``,icon:`target`,tone:`goal`,help:`goals`,sheet:!0,content:_(C.goalForm,{currency:b,existing:s,symbolPicker:x({id:`goal-symbol-picker`,selected:E})}),actions:[{label:e(`common.cancel`),value:`cancel`,variant:`secondary`},{label:e(u?`common.save`:`common.create`),value:`submit`,variant:`primary`}],fields:{"goal-name-input":y(),"goal-target-input":h({max:w,currency:b})},submit:async(e,t)=>{let r={...D(t.root),icon:E};u?await n.updateGoal(s.id,r):await n.createGoal(i,r)},errorMessage:t=>p(t,e(`goal.saveFailed`))}).open();return S(document.getElementById(`goal-symbol-picker`),e=>{E=e}),await O===`submit`?(f.success(e(u?`goal.updated`:`goal.createdToast`)),!0):!1}export{T as t};