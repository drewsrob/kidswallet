import{E as e,a as t}from"./utils-DNhBo443.js";import{t as n}from"./api-local-Cu5q2K-X.js";import"./api-BlGNJYRB.js";import{t as r}from"./state-BfvwiNnZ.js";import{i,l as a,r as o,s,u as c}from"./empty-state-CFoMAgZk.js";import{n as l}from"./toast-DiUngfVI.js";import{t as u}from"./modal-CrehhE4F.js";import{t as d}from"./errors-BmGQVTQA.js";import{a as f}from"./index-XKJ3joHU.js";var p=o(`<!-- @block: allowanceForm -->\r
<div class="form-group form-group--primary">\r
  <label class="form-label" for="allowance-amount">\${t('transaction.amountLabel', { currency: escapeHtml(currency) })}</label>\r
  <div class="input-affix">\r
    <input class="form-input form-input--amount" id="allowance-amount" type="text" inputmode="decimal"\r
      enterkeyhint="done" aria-required="true" autocomplete="off"\r
      value="\${formatAmountInput(existing?.amount)}" placeholder="\${formatAmountInput(0)}">\r
    <span class="input-affix__unit" aria-hidden="true">\${escapeHtml(currency)}</span>\r
  </div>\r
</div>\r
\r
<div class="form-row">\r
  <div class="form-group">\r
    <label class="form-label" for="allowance-frequency">\${t('allowance.frequencyLabel')}</label>\r
    <select class="form-select" id="allowance-frequency">\r
      <option value="weekly"  \${(!existing || existing.frequency === 'weekly')  ? 'selected' : ''}>\${t('allowance.frequencyWeekly')}</option>\r
      <option value="monthly" \${existing?.frequency === 'monthly' ? 'selected' : ''}>\${t('allowance.frequencyMonthly')}</option>\r
    </select>\r
  </div>\r
\r
  <div class="form-group" id="weekly-options" \${(!existing || existing.frequency === 'weekly') ? '' : 'hidden'}>\r
    <label class="form-label" for="allowance-day-of-week">\${t('allowance.weekdayLabel')}</label>\r
    <select class="form-select" id="allowance-day-of-week">\r
      \${DAY_NAMES.map((name, idx) => \`\r
        <option value="\${idx}" \${dayOfWeek === idx ? 'selected' : ''}>\${name}</option>\r
      \`).join('')}\r
    </select>\r
  </div>\r
\r
  <div class="form-group" id="monthly-options" \${existing?.frequency === 'monthly' ? '' : 'hidden'}>\r
    <label class="form-label" for="allowance-day-of-month">\${t('allowance.monthDayLabel')}</label>\r
    <input class="form-input" id="allowance-day-of-month" type="text" inputmode="numeric"\r
      enterkeyhint="done" autocomplete="off" aria-describedby="allowance-day-of-month-hint"\r
      value="\${existing?.dayOfMonth ?? 1}" placeholder="1">\r
    <p class="form-hint" id="allowance-day-of-month-hint">\${t('allowance.monthDayHint')}</p>\r
  </div>\r
</div>\r
`),m=9999.99,h=6;async function g(o,g=null){let _=!!g,{settings:v,children:y}=r(),b=v.currency??`€`,x=y.find(e=>e.id===o),S=g?.dayOfWeek??h,C=e=>({amount:c(e.querySelector(`#allowance-amount`)?.value).value,frequency:e.querySelector(`#allowance-frequency`)?.value,dayOfWeek:parseInt(e.querySelector(`#allowance-day-of-week`)?.value??String(h)),dayOfMonth:parseInt(e.querySelector(`#allowance-day-of-month`)?.value??`1`)}),w=new u({title:e(_?`allowance.titleEdit`:`allowance.titleCreate`),subtitle:x?e(`allowance.subtitle`,{name:t(x.name)}):``,icon:`clock`,tone:`rule`,help:`allowances`,sheet:!0,content:i(p.allowanceForm,{existing:g,currency:b,dayOfWeek:S}),actions:[{label:e(`common.cancel`),value:`cancel`,variant:`secondary`},{label:e(_?`common.save`:`common.create`),value:`submit`,variant:`primary`,pin:!0}],fields:{"allowance-amount":s({max:m,currency:b}),"allowance-day-of-month":a(1,28,()=>e(`validation.dayOfMonth`))},submit:async(t,r)=>{if(!await f(e(_?`pin.reasons.ruleEdit`:`pin.reasons.ruleCreate`)))return!1;let i=C(r.root);_?await n.updateAllowance(g.id,i):await n.createAllowance(o,i)},errorMessage:t=>d(t,e(`allowance.saveFailed`))}).open(),T=document.getElementById(`allowance-frequency`);return T?.addEventListener(`change`,()=>{let e=T.value;document.getElementById(`weekly-options`).hidden=e!==`weekly`,document.getElementById(`monthly-options`).hidden=e!==`monthly`}),await w===`submit`?(l.success(e(_?`allowance.updated`:`allowance.created`)),!0):!1}export{g as t};