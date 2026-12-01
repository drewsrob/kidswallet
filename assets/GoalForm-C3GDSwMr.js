import{A as e,a as t,c as n,h as r,i,l as a,n as o,o as s,s as c,u as l}from"./icons-BJB-_VqK.js";import{t as u}from"./api-wEjUk3AC.js";import{s as d}from"./security-RVV2Ko9z.js";import{r as f,t as p}from"./errors-B25sBzh_.js";import{t as m}from"./Modal-CtUJMpfR.js";import{a as h,l as g,n as _,t as v,u as y}from"./template-DMLupiYu.js";function b(e,t){let n=e.id===t,i=r(a(e.id));return`
    <button type="button" class="symbol-option${n?` selected`:``}" data-symbol="${e.id}"
      aria-pressed="${n}" aria-label="${i}" title="${i}">
      ${o(e.id,{size:24})}
      <span class="symbol-option__check" aria-hidden="true">${o(`check`,{size:12})}</span>
    </button>`}function x({id:l=`symbol-picker`,selected:u=i,label:d=e(`goal.iconLabel`)}={}){let f=n(u)??n(`bike`),p=s.map(n=>{let i=t.filter(e=>e.category===n);if(!i.length)return``;let a=r(c(n));return`
      <details class="symbol-group" data-category="${n}" open>
        <summary class="symbol-group__title">
          <span class="symbol-group__name">${a}</span>
          <span class="symbol-group__count" data-count>${e(`goal.symbolGroupCount`,{count:i.length})}</span>
          <span class="symbol-group__chevron" aria-hidden="true">${o(`chevron-right`,{size:18})}</span>
        </summary>
        <div class="symbol-group__grid" role="group" aria-label="${a}">
          ${i.map(e=>b(e,f.id)).join(``)}
        </div>
      </details>`}).join(``);return`
    <div class="symbol-picker" id="${l}" data-selected="${f.id}">
      <div class="symbol-picker__head">
        <span class="form-label form-label--secondary" id="${l}-label">${r(d)}</span>
        <span class="symbol-picker__current" data-current>
          <span class="symbol-picker__current-icon" data-current-icon>${o(f.id,{size:18})}</span>
          <span data-current-name>${r(e(`goal.symbolSelected`,{name:a(f.id)}))}</span>
        </span>
      </div>
      <div class="symbol-picker__search">
        <span class="symbol-picker__search-icon" aria-hidden="true">${o(`magnifier`,{size:18})}</span>
        <input class="form-input symbol-picker__input" id="${l}-search" type="search"
          placeholder="${r(e(`goal.symbolSearchPlaceholder`))}" aria-label="${r(e(`goal.symbolSearchLabel`))}"
          aria-controls="${l}-list" autocomplete="off" spellcheck="false" enterkeyhint="search">
      </div>
      <div class="symbol-picker__list" id="${l}-list" role="group" aria-labelledby="${l}-label">
        ${p}
        <p class="symbol-picker__empty" data-empty hidden>${r(e(`goal.symbolNoResults`))}</p>
      </div>
      <p class="sr-only" data-status aria-live="polite"></p>
    </div>`}function S(t,r){if(!t)return;let i=t.querySelector(`.symbol-picker__input`),s=t.querySelector(`.symbol-picker__list`),c=[...t.querySelectorAll(`.symbol-group`)],u=[...t.querySelectorAll(`.symbol-option`)],d=t.querySelector(`[data-empty]`),f=t.querySelector(`[data-status]`),p=t.querySelector(`[data-current-icon]`),m=t.querySelector(`[data-current-name]`),h=!1,g=t=>{let r=t.trim()!==``;r&&!h&&c.forEach(e=>{e.dataset.userOpen=String(e.open)});let i=0;c.forEach(a=>{let o=0;a.querySelectorAll(`.symbol-option`).forEach(e=>{let r=l(n(e.dataset.symbol),t);e.hidden=!r,r&&o++}),i+=o,a.hidden=o===0,a.querySelector(`[data-count]`).textContent=e(`goal.symbolGroupCount`,{count:o}),r&&o&&(a.open=!0),!r&&h&&(a.open=a.dataset.userOpen!==`false`)}),d.hidden=i>0,f.textContent=r?i?e(`goal.symbolResults`,{count:i}):e(`goal.symbolNoResults`):``,h=r},_=(s,{focus:c=!1}={})=>{if(!n(s))return;t.dataset.selected=s,u.forEach(e=>{let t=e.dataset.symbol===s;e.classList.toggle(`selected`,t),e.setAttribute(`aria-pressed`,String(t))}),p.innerHTML=o(s,{size:18}),m.textContent=e(`goal.symbolSelected`,{name:a(s)}),i.value&&(i.value=``,g(``));let l=u.find(e=>e.dataset.symbol===s),d=l?.closest(`details`);d&&!d.open&&(d.open=!0),c&&l?.focus({preventScroll:!0}),l?.scrollIntoView({block:`nearest`}),r?.(s)};i.addEventListener(`input`,()=>g(i.value)),i.addEventListener(`keydown`,e=>{if(e.key===`Escape`&&i.value){e.preventDefault(),i.value=``,g(``);return}if(e.key===`Enter`&&i.value.trim()){e.preventDefault();let t=u.find(e=>!e.hidden);t&&_(t.dataset.symbol,{focus:!0});return}if(e.key===`ArrowDown`){let t=u.find(e=>!e.hidden&&e.offsetParent!==null);t&&(e.preventDefault(),t.focus())}}),s.addEventListener(`click`,e=>{let t=e.target.closest(`.symbol-option`);t&&_(t.dataset.symbol,{focus:!0})}),s.addEventListener(`keydown`,e=>{let t=e.target.closest?.(`.symbol-option`);if(!t||![`ArrowLeft`,`ArrowRight`,`ArrowUp`,`ArrowDown`,`Home`,`End`].includes(e.key))return;let n=u.filter(e=>!e.hidden&&e.offsetParent!==null),r=n.indexOf(t),a=null;if(e.key===`ArrowLeft`)a=n[r-1];else if(e.key===`ArrowRight`)a=n[r+1];else if(e.key===`Home`)a=n[0];else if(e.key===`End`)a=n[n.length-1];else{let r=t.getBoundingClientRect(),o=e.key===`ArrowDown`,s=n.filter(e=>{let t=e.getBoundingClientRect();return o?t.top>r.top+4:t.top<r.top-4});if(!s.length){o||(e.preventDefault(),i.focus());return}let c=o?Math.min(...s.map(e=>e.getBoundingClientRect().top)):Math.max(...s.map(e=>e.getBoundingClientRect().top));a=s.filter(e=>Math.abs(e.getBoundingClientRect().top-c)<4).reduce((e,t)=>Math.abs(t.getBoundingClientRect().left-r.left)<Math.abs(e.getBoundingClientRect().left-r.left)?t:e)}a&&(e.preventDefault(),a.focus(),a.scrollIntoView({block:`nearest`}))})}var C=v(`<!-- @block: goalForm -->\r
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
`),w=99999;async function T(t,a=null,{adjust:o=!1,targetAmount:s}={}){let c=!!a;c&&s!==void 0&&(a={...a,targetAmount:s});let{settings:l,children:v}=d(),b=l.currency??`€`,T=v.find(e=>e.id===t),E=n(a?.icon)?a.icon:i,D=e=>({name:e.querySelector(`#goal-name-input`)?.value?.trim(),targetAmount:g(e.querySelector(`#goal-target-input`)?.value).value}),O=new m({title:e(o?`goal.titleAdjust`:c?`goal.titleEdit`:`goal.titleCreate`),subtitle:c?e(`goal.subtitleEdit`):T?e(`goal.subtitleCreate`,{name:r(T.name)}):``,icon:`target`,tone:`goal`,help:`goals`,sheet:!0,content:_(C.goalForm,{currency:b,existing:a,symbolPicker:x({id:`goal-symbol-picker`,selected:E})}),actions:[{label:e(`common.cancel`),value:`cancel`,variant:`secondary`},{label:e(c?`common.save`:`common.create`),value:`submit`,variant:`primary`}],fields:{"goal-name-input":y(),"goal-target-input":h({max:w,currency:b})},submit:async(e,n)=>{let r={...D(n.root),icon:E};c?await u.updateGoal(a.id,r):await u.createGoal(t,r)},errorMessage:t=>p(t,e(`goal.saveFailed`))}).open();return S(document.getElementById(`goal-symbol-picker`),e=>{E=e}),await O===`submit`?(f.success(e(c?`goal.updated`:`goal.createdToast`)),!0):!1}export{T as t};