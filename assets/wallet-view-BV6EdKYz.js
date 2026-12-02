import{E as e,a as t,b as n,n as r,s as i,t as a}from"./utils-lCljdCG7.js";import{c as o,m as s,o as c,t as l,u}from"./finance-B08RQFmt.js";import{t as d}from"./api-local-Cu5q2K-X.js";import"./api-BlGNJYRB.js";import{n as f,t as p}from"./state-BfvwiNnZ.js";import{d as m,i as h,n as g,r as _,s as v,t as y,u as b}from"./empty-state-2ip7hP9t.js";import{n as x}from"./toast-Dozq4qMU.js";import{a as S,n as C,t as w}from"./modal-BC33II4Q.js";import{t as T}from"./errors-CS1dyM4c.js";import{a as E}from"./index-BnDBRxD_.js";import{openChildForm as D}from"./child-form-Q2F39kTF.js";import{t as O}from"./allowance-form-CHamFF0Y.js";import{n as k,r as A,t as ee}from"./status-C4rRSI6O.js";import{t as j}from"./goal-form-C87DfF0V.js";import{n as M,t as te}from"./hero-status-chips-DY1li5Pm.js";import{a as N,c as ne,n as P,o as F,s as re,t as I}from"./stats-BXKhFP8p.js";var L=_(`<!-- @block: toggle -->\r
<div class="slide-toggle" id="\${id}">\r
  <input class="slide-toggle__input" type="checkbox" \${checked ? 'checked' : ''}\${disabled ? ' disabled' : ''} aria-label="\${label}">\r
  <div class="slide-toggle__track" aria-hidden="true"></div>\r
  <div class="slide-toggle__thumb" aria-hidden="true"></div>\r
</div>\r
`);function R({id:e,label:t,checked:n,disabled:r=!1}){return h(L.toggle,{id:e,label:t,checked:n,disabled:r})}function ie(e,t){let n=e.querySelector(`.slide-toggle__input`);if(!n)return()=>{};let r=()=>{t(n.checked)};return n.addEventListener(`change`,r),()=>n.removeEventListener(`change`,r)}var z=_(`<!-- @block: numericField -->\r
<div class="form-group">\r
  <label class="form-label" for="\${id}">\${label}</label>\r
  <div class="input-affix">\r
    <input class="form-input" id="\${id}" type="text" inputmode="decimal"\r
      value="\${formatAmountInput(value)}" aria-required="true" autocomplete="off">\r
    <span class="input-affix__unit" aria-hidden="true">\${escapeHtml(unit)}</span>\r
  </div>\r
</div>\r
\r
<!-- @block: rulesForm -->\r
\${rulesLocked ? \`\r
  <aside class="card card-tinted help-info form-group" aria-labelledby="finance-lock-title">\r
    <p id="finance-lock-title"><strong>\${t('finance.rulesLockedTitle')}</strong></p>\r
    <p>\${t('finance.rulesLockedHint')}</p>\r
  </aside>\` : ''}\r
<div class="form-group">\r
  <label class="form-label">\${t('finance.allowAdvances')}</label>\r
  <div id="finance-toggle" class="form-group-toggle"></div>\r
  <p class="form-hint">\${t('finance.disabledHint')}</p>\r
  \${advancesBlocked ? \`<p class="form-hint">\${t('finance.blockedByObligations')}</p>\` : ''}\r
</div>\r
<fieldset id="finance-options" class="finance-options" \${rulesLocked || !rules.allowAdvances ? 'disabled' : ''}>\r
  <legend class="sr-only">\${t('finance.title')}</legend>\r
  \${numericField('finance-limit', t('finance.maxDebt'), rules.maxDebt, currency)}\r
  <p class="form-hint">\${t('finance.limitHint')}</p>\r
  <div class="form-group">\r
    <label class="form-label" for="finance-model">\${t('finance.feeModel')}</label>\r
    <select class="form-select" id="finance-model">\r
      \${['none', 'fixed', 'interest'].map(model => \`<option value="\${model}" \${rules.feeModel === model ? 'selected' : ''}>\${t(\`finance.models.\${model}\`)}</option>\`).join('')}\r
    </select>\r
  </div>\r
  <div id="finance-fixed">\r
    \${numericField('finance-fee', t('finance.fixedFee'), rules.fixedFee, currency)}\r
    <p class="form-hint">\${t('finance.feeHint')}</p>\r
  </div>\r
  <div id="finance-interest">\r
    \${numericField('finance-percent', t('finance.repaymentPercent'), rules.repaymentPercent, '%')}\r
    <p class="form-hint">\${t('finance.interestHint')}</p>\r
  </div>\r
</fieldset>\r
<p class="form-hint">\${t('finance.repaymentHint')}</p>\r
\r
<!-- @block: lockIcon -->\r
<span class="form-hint" aria-hidden="true">\${icon('lock', { size: 16 })}</span>\r
\r
<!-- @block: repaymentForm -->\r
<div class="form-group">\r
  <label class="form-label" for="repayment-amount">\${t('transaction.amountLabel', { currency: escapeHtml(currency) })}</label>\r
  <input class="form-input" id="repayment-amount" type="text" inputmode="decimal"\r
    value="" aria-required="true" aria-describedby="repayment-hint" autocomplete="off">\r
  <div class="repay-quick" role="group" aria-label="\${t('finance.repayQuick')}">\r
    \${quick.map(q => \`<button type="button" class="btn btn-secondary btn-sm" data-repay-amount="\${formatAmountInput(q.amount)}"\r
      aria-pressed="false" \${q.amount > max ? 'disabled' : ''}>\${q.label}</button>\`).join('')}\r
  </div>\r
  <p class="form-hint" id="repayment-hint">\${t('finance.repayHint', { amount: formatCurrency(max, currency) })}</p>\r
</div>\r
`);function B(e){f({children:p().children.map(t=>t.id===e.id?{...t,...e}:t)})}async function ae(n){let{children:r,settings:i}=p(),a=r.find(e=>e.id===n);if(!a)return!1;let s=a.financialRules??l,c=o(a),u=c.advanceActive,f=i.currency??`€`,m=new w({title:e(`finance.title`),subtitle:t(a.name),icon:`shield`,help:`finance`,sheet:!0,content:h(z.rulesForm,{rulesLocked:u,rules:s,currency:f,numericField:(e,t,n,r)=>h(z.numericField,{id:e,label:t,value:n,unit:r}),advancesBlocked:c.advancesBlocked}),actions:u?[{label:e(`common.close`),value:`close`,variant:`secondary`}]:[{label:e(`common.cancel`),value:`cancel`,variant:`secondary`},{label:e(`common.save`),value:`save`,variant:`primary`,pin:!0}],validate:(t,n)=>{if(!n.root.querySelector(`#finance-toggle .slide-toggle__input`).checked)return!0;let r=n.root.querySelector(`#finance-model`).value,i=[[`finance-limit`,99999,!1]];r===`fixed`&&i.push([`finance-fee`,99999,!0]),r===`interest`&&i.push([`finance-percent`,100,!0]);let a=!0;for(let[t,r,o]of i){let{value:i,empty:s,error:c}=b(n.root.querySelector(`#${t}`).value);(s||c||i>r||!o&&i===0)&&(n.fieldError(t,e(`finance.invalidValue`,{max:r})),a=!1)}return a},submit:async(t,r)=>{if(!await E(e(`finance.pinReason`)))return!1;let i=r.root.querySelector(`#finance-toggle .slide-toggle__input`).checked,a=r.root.querySelector(`#finance-model`).value,o=e=>b(r.root.querySelector(`#${e}`).value).value;return d.updateFinancialRules(n,{...s,allowAdvances:i,...i?{maxDebt:o(`finance-limit`),feeModel:a,fixedFee:a===`fixed`?o(`finance-fee`):s.fixedFee,repaymentPercent:a===`interest`?o(`finance-percent`):s.repaymentPercent}:{}})},errorMessage:t=>T(t,e(`finance.saveFailed`))}),g=m.open(),_=document.getElementById(`finance-toggle`).closest(`.modal-overlay`),v=_.querySelector(`#finance-toggle`);v.innerHTML=R({id:`finance-enabled-toggle`,label:e(`finance.allowAdvances`),checked:s.allowAdvances,disabled:u}),u&&v.insertAdjacentHTML(`beforeend`,h(z.lockIcon));let y=_.querySelector(`#finance-enabled-toggle`),S=()=>{let e=_.querySelector(`#finance-toggle .slide-toggle__input`).checked,t=_.querySelector(`#finance-model`).value;_.querySelector(`#finance-options`).disabled=u||!e,_.querySelector(`#finance-fee`).disabled=t!==`fixed`,_.querySelector(`#finance-percent`).disabled=t!==`interest`},C=ie(y,S);S();let D=e=>{e.target.id===`finance-model`&&S()};_.addEventListener(`change`,D);let O=await g;return C(),_.removeEventListener(`change`,D),O===`save`?(B(m.result),x.success(e(`finance.saved`)),!0):!1}async function oe(t){let{children:n,settings:r}=p(),a=n.find(e=>e.id===t);if(!a)return!1;let s=o(a),c=Math.min(s.availableBalance,s.totalDebt),l=r.currency??`€`,u=[...[1,2,5].map(e=>({amount:e,label:i(e,l)})),{amount:c,label:e(`finance.repayFull`)}],f=new w({title:e(`finance.repay`),icon:`exchange`,help:`finance`,sheet:!0,content:h(z.repaymentForm,{currency:l,quick:u,max:c}),fields:{"repayment-amount":v({max:c,currency:l})},actions:[{label:e(`common.cancel`),value:`cancel`,variant:`secondary`},{label:e(`common.record`),value:`repay`,variant:`primary`,pin:!0}],submit:async(n,r)=>await E(e(`finance.repay`))?d.repayDebt(t,{amount:b(r.root.querySelector(`#repayment-amount`).value).value}):!1,errorMessage:t=>T(t,e(`transaction.bookingFailed`))}),m=f.open(),g=document.getElementById(`repayment-amount`),_=[...g.parentElement.querySelectorAll(`[data-repay-amount]`)];return g.parentElement.addEventListener(`click`,e=>{let t=e.target.closest(`[data-repay-amount]`);t&&(g.value=t.dataset.repayAmount,g.dispatchEvent(new Event(`input`,{bubbles:!0})))}),g.addEventListener(`input`,()=>_.forEach(e=>e.setAttribute(`aria-pressed`,String(e.dataset.repayAmount===g.value)))),await m===`repay`?(B(f.result.child),x.success(e(`finance.repaid`)),!0):!1}var se=_('<!-- @block: control -->\r\n<div class="segmented" id="${escapeHtml(id)}" role="group" aria-label="${escapeHtml(label)}">\r\n  ${options.map(o => `\r\n    <button class="segmented__option" type="button" data-value="${escapeHtml(o.value)}"\r\n      aria-pressed="${o.value === selected}"${o.ariaLabel ? ` aria-label="${escapeHtml(o.ariaLabel)}"` : \'\'}>${escapeHtml(o.label)}</button>\r\n  `).join(\'\')}\r\n</div>\r\n');function V({id:e,label:t,options:n,selected:r}){return h(se.control,{id:e,label:t,options:n,selected:r})}function H(e,t){let n=n=>{let r=n.target.closest(`.segmented__option`);if(!(!r||r.getAttribute(`aria-pressed`)===`true`)){for(let t of e.querySelectorAll(`.segmented__option`))t.setAttribute(`aria-pressed`,String(t===r));t(r.dataset.value)}};return e.addEventListener(`click`,n),()=>e.removeEventListener(`click`,n)}var ce=_(`<!-- @block: form -->\r
<div class="form-group">\r
  <label class="form-label" for="obligation-title">\${t('obligations.titleLabel')}</label>\r
  <input class="form-input" id="obligation-title" maxlength="60" aria-required="true"\r
    placeholder="\${t('obligations.titlePlaceholder')}">\r
</div>\r
<div class="form-group">\r
  <label class="form-label" for="obligation-description">\${t('obligations.descriptionLabel')} (\${t('common.optional')})</label>\r
  <textarea class="form-input" id="obligation-description" maxlength="500" rows="2"></textarea>\r
</div>\r
<div class="form-group">\r
  <label class="form-label" for="obligation-damage">\${t('obligations.damageAmount')}</label>\r
  <div class="input-affix">\r
    <input class="form-input" id="obligation-damage" type="text" inputmode="decimal" aria-required="true" autocomplete="off">\r
    <span class="input-affix__unit" aria-hidden="true">\${escapeHtml(currency)}</span>\r
  </div>\r
</div>\r
<fieldset class="finance-options">\r
  <legend class="form-label">\${t('obligations.share')}</legend>\r
  <div id="obligation-share-control"></div>\r
</fieldset>\r
<div class="form-group">\r
  <label class="form-label" for="obligation-share-custom">\${t('obligations.customShare')}</label>\r
  <div class="input-affix">\r
    <input class="form-input" id="obligation-share-custom" type="text" inputmode="decimal" aria-required="false" autocomplete="off" disabled>\r
    <span class="input-affix__unit" aria-hidden="true">%</span>\r
  </div>\r
  <p class="form-hint">\${t('obligations.shareHint')}</p>\r
</div>\r
<p class="form-hint">\${t('obligations.resultHint')}</p>\r
<dl class="finance-facts obligation-result" aria-live="polite">\r
  <div class="finance-facts__primary">\r
    <dt>\${t('obligations.amountToReplace')}</dt>\r
    <dd id="obligation-result">–</dd>\r
  </div>\r
</dl>\r
<p class="form-hint" id="obligation-result-hint" role="status"></p>\r
`),U=[`5`,`10`,`25`,`50`,`100`,`custom`],W=99999,G=e=>!e.empty&&!e.error&&e.value>=0&&e.value<=100;function K(e){let t=e.querySelector(`#obligation-share-buttons`)?.querySelector(`[aria-pressed="true"]`)?.dataset.value??`50`,n=t===`custom`?b(e.querySelector(`#obligation-share-custom`).value):{value:Number(t)},r=b(e.querySelector(`#obligation-damage`).value);return!G(n)||r.empty||r.error||r.value<=0||r.value>W?{selected:t,amount:null}:{selected:t,damageAmount:r.value,sharePercent:n.value,amount:c(r.value,n.value)}}async function le(n){let{children:r,settings:a}=p(),o=r.find(e=>e.id===n);if(!o)return x.error(e(`errors.childNotFound`)),!1;let s=a.currency??`€`,c=t=>G(b(t))?``:e(`obligations.invalidShare`),l=new w({title:e(`obligations.create`),subtitle:t(o.name),icon:`list`,help:`obligations`,sheet:!0,content:h(ce.form,{currency:s}),fields:{"obligation-title":m(e(`obligations.titleRequired`)),"obligation-damage":v({max:W,currency:s}),"obligation-share-custom":c},actions:[{label:e(`common.cancel`),value:`cancel`,variant:`secondary`},{label:e(`common.create`),value:`create`,variant:`primary`,pin:!0}],validate:(e,t)=>e!==`create`||K(t.root).amount!==0,submit:async(t,r)=>{if(!await E(e(`obligations.create`)))return!1;let i=e=>r.root.querySelector(`#${e}`).value,{damageAmount:a,sharePercent:o}=K(r.root);return await d.createObligation(n,{title:i(`obligation-title`),description:i(`obligation-description`),damageAmount:a,sharePercent:o}),d.getState()},errorMessage:t=>T(t,e(`obligations.saveFailed`))}),u=l.open(),g=document.getElementById(`obligation-title`).closest(`.modal-overlay`),_=g.querySelector(`.modal-actions [data-value="create"]`),y=g.querySelector(`#obligation-share-control`);y.innerHTML=V({id:`obligation-share-buttons`,label:e(`obligations.share`),options:U.map(t=>({value:t,label:t===`custom`?e(`obligations.custom`):`${t}%`,ariaLabel:t===`custom`?e(`obligations.custom`):`${t} ${e(`common.percent`)}`})),selected:`50`});let S=g.querySelector(`#obligation-share-buttons`),D=()=>{let e=S.querySelector(`[aria-pressed="true"]`).dataset.value,t=g.querySelector(`#obligation-share-custom`);t.disabled=e!==`custom`,t.setAttribute(`aria-required`,String(!t.disabled)),t.disabled&&C(g,t.id),O()},O=()=>{let{amount:t}=K(g);g.querySelector(`#obligation-result`).textContent=t===null?`–`:i(t,s),g.querySelector(`#obligation-result-hint`).textContent=t===0?e(`obligations.nothingToReplace`):``,_&&(_.disabled=t===0)},k=H(S,D);g.addEventListener(`input`,O),D();let A=await u;return g.removeEventListener(`input`,O),k(),A===`create`?(f(l.result),x.success(e(`obligations.created`)),!0):!1}var q=_(`<!-- @block: chart -->\r
<figure class="chart chart--\${type}" role="group" aria-label="\${escapeHtml(label)}">\r
  <div class="chart__body" aria-hidden="true">\r
    <div class="chart__canvas">\r
      <span class="chart__y-label" style="top: 0%">\${escapeHtml(yMax)}</span>\r
      <span class="chart__y-label" style="top: 50%">\${escapeHtml(yHalf)}</span>\r
      <svg class="chart__svg" viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false">\r
        \${[0, 50, 100].map(y => \`<line class="chart__grid\${y === 100 ? ' chart__grid--base' : ''}" x1="0" x2="100" y1="\${y}" y2="\${y}" vector-effect="non-scaling-stroke"/>\`).join('')}\r
        \${plotSvg}\r
      </svg>\r
      \${plotOverlay}\r
    </div>\r
    <div class="chart__x">\${xLabels}</div>\r
  </div>\r
  \${legend}\r
  \${dataTable}\r
</figure>\r
\r
<!-- @block: linePlot -->\r
\${lines.map(line => \`<polyline class="chart__line chart__tone--\${line.tone}" points="\${line.points}" vector-effect="non-scaling-stroke"/>\`).join('')}\r
\r
<!-- @block: lineDots -->\r
\${dots.map(dot => \`<span class="chart__dot chart__tone--\${dot.tone}" style="left: \${dot.left}%; top: \${dot.top}%"></span>\`).join('')}\r
\r
<!-- @block: xLabels -->\r
\${labels.map(l => \`<span class="chart__x-label\${l.align}" style="left: \${l.left}%">\${escapeHtml(l.text)}</span>\`).join('')}\r
\r
<!-- @block: legend -->\r
<ul class="chart__legend">\r
  \${series.map(s => \`<li class="chart__legend-item"><span class="chart__swatch chart__tone--\${s.tone}" aria-hidden="true"></span>\${escapeHtml(s.label)}</li>\`).join('')}\r
</ul>\r
\r
<!-- @block: dataTable -->\r
<table class="sr-only">\r
  <caption>\${escapeHtml(label)}</caption>\r
  <thead><tr><th scope="col">\${escapeHtml(periodLabel)}</th>\${series.map(s => \`<th scope="col">\${escapeHtml(s.label)}</th>\`).join('')}</tr></thead>\r
  <tbody>\r
    \${longLabels.map((l, i) => \`<tr><th scope="row">\${escapeHtml(l)}</th>\${series.map(s => \`<td>\${escapeHtml(formatValue(s.values[i]))}</td>\`).join('')}</tr>\`).join('')}\r
  </tbody>\r
</table>\r
`),J={line:e=>({svg:de(e),overlay:fe(e)})};Object.freeze(Object.keys(J));var ue=6;function Y({type:e=`line`,label:t,labels:n,longLabels:r=n,periodLabel:i,series:a,formatValue:o}){let s=J[e];if(!s)throw Error(`Unbekannter Diagrammtyp: ${e}`);let c=n.length,l=me(Math.max(0,...a.flatMap(e=>e.values))),u={series:a,count:c,x:e=>c<=1?50:e/(c-1)*100,y:e=>100-Math.max(0,e)/l*100},d=s(u);return h(q.chart,{type:e,label:t,yMax:o(l),yHalf:o(l/2),plotSvg:d.svg,plotOverlay:d.overlay??``,xLabels:pe(n,u.x),legend:h(q.legend,{series:a}),dataTable:h(q.dataTable,{label:t,periodLabel:i,longLabels:r,series:a,formatValue:o})})}function de({series:e,x:t,y:n}){let r=e.map(e=>({tone:e.tone,points:e.values.map((e,r)=>`${X(t(r))},${X(n(e))}`).join(` `)}));return h(q.linePlot,{lines:r})}function fe({series:e,x:t,y:n}){let r=e.flatMap(e=>e.values.map((r,i)=>({tone:e.tone,left:X(t(i)),top:X(n(r))})));return h(q.lineDots,{dots:r})}function pe(e,t){let n=Math.ceil(e.length/ue),r=e.length-1,i=e.flatMap((i,a)=>a===r||a%n===0&&r-a>=n?[{text:i,align:e.length>1&&a===0?` chart__x-label--start`:a===r&&e.length>1?` chart__x-label--end`:``,left:X(t(a))}]:[]);return h(q.xLabels,{labels:i})}function me(e){if(e<=0)return 1;let t=10**Math.floor(Math.log10(e));return[1,2,2.5,5,10].find(n=>n*t>=e)*t}var X=e=>Math.round(e*100)/100;function he(t,{premium:n=!1}={}){return V({id:`activity-range`,label:e(`dashboard.activityRangeLabel`),selected:t,options:P({premium:n}).map(t=>({value:t.id,label:e(`dashboard.ranges.${t.id}.short`),ariaLabel:e(`dashboard.ranges.${t.id}.long`)}))})}function Z(t,r,a,{type:o=`line`}={}){let s=I(t,r);if(!s.hasEnoughData)return g({variant:`inline`,icon:`trending-up`,text:e(`dashboard.activityNotEnoughData`)});let c=n(),l=s.range.bucket===`week`,u=new Intl.DateTimeFormat(c,l?{day:`numeric`,month:`short`}:{month:`short`}),d=new Intl.DateTimeFormat(c,l?{day:`numeric`,month:`long`}:{month:`long`,year:`numeric`});return Y({type:o,label:e(`dashboard.chartLabel`,{range:e(`dashboard.ranges.${s.range.id}.long`)}),periodLabel:e(`dashboard.chartPeriod`),labels:s.points.map(e=>u.format(e.start)),longLabels:s.points.map(t=>l?e(`dashboard.chartWeekOf`,{date:d.format(t.start)}):d.format(t.start)),series:[{id:`income`,label:e(`dashboard.statIncome`),tone:`pos`,values:s.points.map(e=>e.income)},{id:`expense`,label:e(`dashboard.statExpense`),tone:`neg`,values:s.points.map(e=>e.expense)}],formatValue:e=>i(e,a)})}var Q=_(`<!-- @block: main -->\r
<section class="view-wallet view-section" aria-label="\${t('wallet.label', { name: escapeHtml(child.name) })}">\r
\r
  <div class="wallet-hero">\r
    <div class="wallet-hero__top">\r
      <div class="wallet-hero__identity">\r
        <div class="wallet-avatar" aria-hidden="true">\${icon(child.avatar, { size: 26 })}</div>\r
        <div class="wallet-name">\${escapeHtml(child.name)}</div>\r
      </div>\r
    </div>\r
    <div>\${t('finance.availableBalance')}</div>\r
    <div class="wallet-balance" data-balance="\${finance.availableBalance}">\${formatCurrency(finance.availableBalance, currency)}</div>\r
    \${renderHeroStatusChips(heroChips)}\r
    <footer class="card-footer wallet-hero__footer">\r
      <button class="btn btn-ghost card-footer__action" id="btn-edit-child" type="button"\r
        aria-label="\${t('child.titleEdit', { name: escapeHtml(child.name) })}">\r
        \${icon('edit', { size: 18 })}<span>\${t('common.edit')}</span>\r
      </button>\r
    </footer>\r
  </div>\r
\r
  \${renderStatusList(statuses, t('wallet.statusLabel'))}\r
\r
  <div class="wallet-quick-actions" role="group" aria-label="\${t('wallet.actionsLabel')}">\r
    <button class="quick-action-btn quick-action-btn--success" id="btn-earn" type="button"\r
      aria-label="\${t('transaction.earnTitle')}">\r
      <span class="quick-icon" aria-hidden="true">\${icon('plus-circle', { size: 30 })}</span>\r
      <span>\${t('wallet.income')}</span>\r
    </button>\r
    <button class="quick-action-btn quick-action-btn--danger" id="btn-spend" type="button"\r
      aria-label="\${t('transaction.spendTitle')}">\r
      <span class="quick-icon" aria-hidden="true">\${icon('minus-circle', { size: 30 })}</span>\r
      <span>\${t('wallet.expense')}</span>\r
    </button>\r
  </div>\r
\r
  <section class="card dashboard-card" aria-labelledby="finance-card-title">\r
    \${sectionHeader({ id: 'finance-card-title', icon: 'shield', title: t('finance.title'), help: 'finance' })}\r
    <dl class="finance-facts">\r
      <div class="finance-facts__primary"><dt>\${t('finance.openDebt')}</dt><dd>\${finance.advanceActive\r
        ? formatCurrency(finance.totalDebt, currency) : t('finance.noDebt')}</dd></div>\r
      <div><dt>\${t('finance.totalDebt')}</dt><dd>\${formatCurrency(repayment.total, currency)}</dd></div>\r
      <div><dt>\${t('finance.debtLimit')}</dt><dd>\${finance.allowAdvances\r
        ? formatCurrency(finance.maxDebt, currency) : t('finance.notAllowed')}</dd></div>\r
    </dl>\r
    \${finance.advanceActive ? (label => \`\r
      <div class="finance-repaid">\r
        <div class="progress-bar">\r
          <div class="progress-fill" style="--target-width: \${repayment.percent}%;" role="progressbar"\r
            aria-valuenow="\${repayment.percent}" aria-valuemin="0" aria-valuemax="100" aria-label="\${label}"></div>\r
        </div>\r
        <div class="finance-repaid__label" aria-hidden="true">\${label}</div>\r
      </div>\`)(t('finance.repaidOf', { repaid: formatCurrency(repayment.repaid, currency), total: formatCurrency(repayment.total, currency) })) : ''}\r
    \${manageFooter('btn-financial-rules', t('finance.manage'), finance.advanceActive\r
      ? footerButton({ id: 'btn-repay-debt', label: t('finance.repay'), icon: 'coin', disabled: !(finance.availableBalance > 0) })\r
      : '')}\r
  </section>\r
\r
  <section class="card dashboard-card" aria-labelledby="obligations-card-title">\r
    \${sectionHeader({ id: 'obligations-card-title', icon: 'list', title: t('obligations.title'), help: 'obligations' })}\r
    \${openObligations.length > 0 ? \`\r
      <dl class="finance-facts">\r
        <div class="finance-facts__primary"><dt>\${t('obligations.openCount')}</dt><dd>\${openObligations.length}</dd></div>\r
        <div><dt>\${t('obligations.totalOpen')}</dt><dd>\${formatCurrency(openObligationsTotal, currency)}</dd></div>\r
      </dl>\r
      <div class="obligation-list" role="list" aria-label="\${t('obligations.listLabel')}">\r
        \${openObligations.map(o => \`<div role="listitem">\${obligationItem(o)}</div>\`).join('')}\r
      </div>\r
      \${cardFooter(footerButton({ id: 'btn-create-obligation', label: t('obligations.create'), icon: 'plus' }))}\`\r
      : renderEmptyState({\r
          variant: 'inline', icon: 'list', text: t('obligations.empty'),\r
          actions: [{ id: 'btn-create-obligation', label: t('obligations.create'), icon: 'plus' }],\r
        })}\r
  </section>\r
\r
  <section class="card dashboard-card" aria-labelledby="allowance-card-title">\r
    \${sectionHeader({ id: 'allowance-card-title', icon: 'clock', title: t('allowance.title'), help: 'allowances' })}\r
    \${allowances.length > 0\r
      ? \`<ul class="allowance-list-compact">\r
          \${allowances.map(a => allowanceItem({ allowance: a, currency })).join('')}\r
        </ul>\r
        \${allowanceStatus ? \`<div class="dashboard-card__status">\${renderStatusHint(allowanceStatus)}</div>\` : ''}\r
        \${manageFooter('btn-manage-allowances', t('allowance.manage'))}\`\r
      : renderEmptyState({\r
          variant: 'inline',\r
          icon: 'clock',\r
          text: t('allowance.emptyText'),\r
          actions: [{ id: 'btn-create-allowance', label: t('allowance.create'), icon: 'plus' }],\r
        })}\r
  </section>\r
\r
  <section class="card dashboard-card" aria-labelledby="goals-card-title">\r
    \${sectionHeader({ id: 'goals-card-title', icon: 'target', title: t('goal.title'), help: 'goals' })}\r
    \${activeGoals.length > 0\r
      ? \`<div class="dashboard-goal-list">\r
          \${activeGoals.map(g => goalItem({ goal: g, currency, balance: child.balance })).join('')}\r
        </div>\`\r
      : renderEmptyState({\r
          variant: 'inline',\r
          icon: goals.length > 0 ? 'trophy' : 'target',\r
          text: goals.length > 0 ? t('goal.allDoneText') : t('goal.emptyText'),\r
          actions: [{ id: 'btn-create-goal', label: t('goal.create'), icon: 'plus' }],\r
        })}\r
    \${goals.length > 0 ? manageFooter('btn-manage-goals', t('goal.manage')) : ''}\r
  </section>\r
\r
  <section class="card dashboard-card" aria-labelledby="activity-card-title">\r
    \${sectionHeader({\r
      id: 'activity-card-title', icon: 'trending-up', title: t('dashboard.activityTitle'), help: 'activity',\r
      controls: transactions.length > 0 ? activityRangeControl : null,\r
    })}\r
    \${transactions.length > 0\r
      ? \`<div class="activity-chart" id="activity-chart">\${activityChart}</div>\`\r
      : renderEmptyState({\r
          variant: 'inline',\r
          icon: 'trending-up',\r
          text: t('dashboard.activityEmpty'),\r
        })}\r
  </section>\r
\r
  <section class="card dashboard-card" aria-labelledby="transactions-title">\r
    \${sectionHeader({\r
      id: 'transactions-title', icon: 'list', title: t('transaction.recentTitle'), help: 'transactions',\r
      subtitle: transactions.length > 0 ? t('transaction.recentHint') : null,\r
    })}\r
    \${transactions.length > 0\r
      ? \`\${recentTransactions.length > 0\r
          ? transactionList({ transactions: recentTransactions, currency })\r
          : \`<p class="dashboard-card__hint">\${t('transaction.recentEmpty')}</p>\`}\r
        <div class="card-footer">\r
          <a class="btn btn-ghost card-footer__action" id="link-all-transactions"\r
            href="#/wallet/\${child.id}/transactions">\r
            \${t('transaction.showAll')} \${icon('chevron-right', { size: 18 })}\r
          </a>\r
        </div>\`\r
      : renderEmptyState({\r
          variant: 'inline',\r
          icon: 'list',\r
          text: t('transaction.emptyText'),\r
          actions: [\r
            { id: 'btn-empty-earn', label: t('transaction.earnTitle'), icon: 'plus-circle', variant: 'secondary' },\r
            { id: 'btn-empty-spend', label: t('transaction.spendTitle'), icon: 'minus-circle', variant: 'secondary' },\r
          ],\r
        })}\r
  </section>\r
\r
</section>\r
\r
<!-- @block: allowanceItem -->\r
<li class="allowance-item-compact\${allowance.isActive ? '' : ' inactive'}">\r
  <span class="allowance-item-compact-schedule">\r
    \${allowance.frequency === 'weekly'\r
      ? t('wallet.allowanceRuleWeekly', { amount: \`<strong>\${formatCurrency(allowance.amount, currency)}</strong>\`, day: DAY_NAMES[allowance.dayOfWeek] })\r
      : t('wallet.allowanceRuleMonthly', { amount: \`<strong>\${formatCurrency(allowance.amount, currency)}</strong>\`, day: allowance.dayOfMonth })}\r
  </span>\r
  \${!allowance.isActive ? \`<span class="badge badge-muted">\${t('allowance.pausedBadge')}</span>\` : ''}\r
</li>\r
\r
<!-- @block: obligationItem -->\r
<article class="obligation-item">\r
  <h3>\${escapeHtml(obligation.title)}</h3>\r
  <p class="obligation-amount">\${t('obligations.openShort', { amount: formatCurrency(obligation.openAmount, currency) })}</p>\r
  <p class="obligation-date">\${t('obligations.createdOn', { date: createdDate })}</p>\r
  <div class="finance-repaid">\r
    <div class="progress-bar">\r
      <div class="progress-fill" style="--target-width: \${percent}%;"\r
        role="progressbar" aria-valuenow="\${percent}" aria-valuemin="0" aria-valuemax="100"\r
        aria-label="\${t('obligations.progress', { title: escapeHtml(obligation.title) })}"></div>\r
    </div>\r
    \${repaid > 0 ? \`<div class="finance-repaid__label">\${t('finance.repaidOf', {\r
      repaid: formatCurrency(repaid, currency),\r
      total: formatCurrency(obligation.originalAmount, currency),\r
    })}</div>\` : ''}\r
  </div>\r
</article>\r
\r
<!-- @block: goalItem -->\r
<article class="wallet-goal-card wallet-goal-card--\${status.state}">\r
  <header class="wallet-goal-card__header">\r
    <span class="wallet-goal-card__title">\${icon(goal.icon, { size: 18, className: 'inline-icon' })} <strong>\${escapeHtml(goal.name)}</strong></span>\r
    \${status.state === 'reached' ? renderStatusHint({ tone: 'success', icon: 'trophy', text: status.text }) : ''}\r
  </header>\r
  <div class="progress-bar wallet-goal-card__progress">\r
    <div class="progress-fill\${status.state === 'reached' ? ' complete' : ''}" style="--target-width: \${status.pct}%;"\r
      role="progressbar" aria-valuenow="\${status.pct}" aria-valuemin="0" aria-valuemax="100"\r
      aria-label="\${t('goal.progressLabel', { name: escapeHtml(goal.name) })}"></div>\r
  </div>\r
  <footer class="wallet-goal-card__meta">\r
    <span>\${t('goal.saved', { saved: formatCurrency(Math.min(balance, goal.targetAmount), currency), target: formatCurrency(goal.targetAmount, currency) })}</span>\r
    \${status.state === 'reached' ? '' : \`<span class="wallet-goal-card__rest">\${escapeHtml(status.text)}</span>\`}\r
  </footer>\r
</article>\r
\r
<!-- @block: footerButton -->\r
<button class="btn btn-ghost card-footer__action" id="\${id}" type="button"\${ariaLabel ? \` aria-label="\${ariaLabel}"\` : ''}\${disabled ? ' disabled' : ''}>\r
  \${iconName ? icon(iconName, { size: 18 }) : ''}<span>\${label}</span>\r
</button>\r
\r
<!-- @block: cardFooter -->\r
<div class="card-footer">\${content}</div>\r
`);async function $(e,t){try{return await e()}catch(e){return console.error(e),t(),[]}}var ge=class{childId;child;_handlers;_flashType;_activityRange;_transactions;_currency;_loadFailed;_unbindEdit;_unbindRange;constructor(e){this.childId=e,this.child=null,this._handlers=[],this._flashType=null,this._activityRange=`1m`,this._transactions=[]}async render(){let{children:t,settings:i}=p();if(this.child=t.find(e=>e.id===this.childId),!this.child)return y();r(this.child.colorPaletteIndex),document.getElementById(`toolbar-title`).textContent=this.child.name;let a=i.currency??`€`;this._loadFailed=!1;let c=()=>{this._loadFailed=!0},[l,f,m,g]=await Promise.all([$(()=>d.getTransactions(this.childId),c),$(()=>d.getGoals(this.childId),c),$(()=>d.getAllowances(this.childId),c),$(()=>d.getObligations(this.childId),c)]),_=this.child.balance,v=f.filter(e=>!e.purchasedAt).sort((e,t)=>e.targetAmount-t.targetAmount),b=({allowance:e,currency:t})=>h(Q.allowanceItem,{allowance:e,currency:t}),x=({goal:e,currency:t,balance:n})=>h(Q.goalItem,{goal:e,currency:t,balance:n,status:k(e,n,t)}),S=e=>new Intl.DateTimeFormat(n()).format(new Date(e)),C=e=>h(Q.obligationItem,{obligation:e,currency:a,percent:Math.floor((s(e.originalAmount)-s(e.openAmount))/s(e.originalAmount)*100),repaid:(s(e.originalAmount)-s(e.openAmount))/100,createdDate:S(e.createdAt)}),w=g.filter(e=>!e.completedAt&&e.openAmount>0).sort((e,t)=>new Date(e.createdAt).getTime()-new Date(t.createdAt).getTime()),T=({transactions:t,currency:n})=>re(t,n,e(`transaction.recentTitle`),{variant:`rows`,obligations:g}),E=({id:e,label:t,ariaLabel:n,icon:r,disabled:i=!1})=>h(Q.footerButton,{id:e,label:t,ariaLabel:n,iconName:r,disabled:i}),D=(...e)=>h(Q.cardFooter,{content:e.filter(Boolean).join(``)}),O=(t,n,r=``)=>D(r,E({id:t,label:e(`common.manage`),ariaLabel:n,icon:`settings`})),j=m.filter(e=>e.isActive),N=m.length===0?null:j.length===0?{tone:`attention`,icon:`clock`,text:e(`allowance.paused`)}:(e=>e&&{tone:`info`,icon:`clock`,text:e.text})(A(j)),P=ee({childId:this.childId,allowances:m,goals:f,balance:_}),F=o(this.child),I=w.reduce((e,t)=>e+s(t.openAmount),0)/100,L=te(this.child,a,w);this._transactions=l,this._currency=a;let R=new Date;return R.setHours(0,0,0,0),R.setDate(R.getDate()-6),h(Q.main,{child:this.child,transactions:l,recentTransactions:ne(l.filter(e=>new Date(e.date)>=R),g.filter(e=>e.completedAt&&new Date(e.completedAt)>=R)),goals:f,activeGoals:v,allowances:m,currency:a,balance:_,allowanceItem:b,goalItem:x,transactionList:T,manageFooter:O,footerButton:E,cardFooter:D,allowanceStatus:N,statuses:P,heroChips:L,renderHeroStatusChips:M,finance:F,repayment:u(this.child,l),openObligations:w,openObligationsTotal:I,obligationItem:C,activityRangeControl:he(this._activityRange),activityChart:l.length>0?Z(l,this._activityRange,a):``})}mount(){let t=p().settings.currency??`€`;this._loadFailed&&x.error(e(`errors.loadFailed`),{action:{label:e(`common.retry`),onClick:()=>this._refresh()}});let n=document.querySelector(`.wallet-balance[data-balance]`);if(n){if(this._flashType){let e=this._flashType;this._flashType=null,n.classList.add(`wallet-balance--flash-${e}`),n.addEventListener(`animationend`,()=>n.classList.remove(`wallet-balance--flash-${e}`),{once:!0})}a(n,0,parseFloat(n.dataset.balance),t)}let r={"btn-earn":()=>this._book(`earn`),"btn-spend":()=>this._book(`spend`),"btn-empty-earn":()=>this._book(`earn`),"btn-empty-spend":()=>this._book(`spend`),"btn-edit-child":()=>this._editChild(),"btn-financial-rules":()=>this._editFinancialRules(),"btn-repay-debt":()=>this._repayDebt(),"btn-create-obligation":()=>this._createObligation(),"btn-manage-allowances":()=>this._manageAllowances(),"btn-create-allowance":()=>this._createAllowance(),"btn-manage-goals":()=>{location.hash=`#/wallet/${this.childId}/goals`},"btn-create-goal":()=>this._createGoal()};for(let[e,t]of Object.entries(r)){let n=document.getElementById(e);n&&(n.addEventListener(`click`,t),this._handlers.push({el:n,type:`click`,fn:t}))}let i=document.querySelector(`.view-wallet`);i&&(this._unbindEdit=N(i,this.childId,()=>this._refresh()));let o=document.getElementById(`activity-range`),s=document.getElementById(`activity-chart`);o&&s&&(this._unbindRange=H(o,e=>{this._activityRange=e,s.innerHTML=Z(this._transactions,e,this._currency)}))}async _book(e){await F(this.childId,e)&&(this._flashType=e===`earn`?`pos`:`neg`,await this._refresh())}async _editChild(){await D(this.childId)&&await this._refresh()}async _editFinancialRules(){await ae(this.childId)&&await this._refresh()}async _repayDebt(){await oe(this.childId)&&await this._refresh()}async _createObligation(){await le(this.childId)&&await this._refresh()}_manageAllowances(){location.hash=`#/wallet/${this.childId}/allowances`}async _createAllowance(){await O(this.childId)&&await this._refresh()}async _createGoal(){await j(this.childId)&&await this._refresh()}async _refresh(){if(!document.querySelector(`.view-wallet`))return;let e={"#btn-create-goal":[`#btn-manage-goals`],"#btn-create-allowance":[`#btn-manage-allowances`],"#btn-create-obligation":[`#obligations-card-title`],"#btn-empty-earn":[`#btn-earn`],"#btn-empty-spend":[`#btn-spend`]};await S(async()=>{let e=await this.render(),t=document.querySelector(`.view-wallet`);t&&(this.unmount(),t.outerHTML=e,this.mount())},t=>e[t]??[])}unmount(){this._handlers.forEach(({el:e,type:t,fn:n})=>e.removeEventListener(t,n)),this._handlers=[],this._unbindRange?.(),this._unbindRange=null,this._unbindEdit?.(),this._unbindEdit=null}};export{ge as default};