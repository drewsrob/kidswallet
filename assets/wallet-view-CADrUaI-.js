import{T as e,a as t,j as n,n as r,s as i,t as a}from"./utils-BdM5uGp3.js";import{c as o,m as s,o as c,t as l,u}from"./finance-0tQ6GHoy.js";import{t as d}from"./api-local-BF_qPPyv.js";import"./api-B0m_aPC9.js";import{n as f,t as p}from"./state-BfvwiNnZ.js";import{d as m,i as h,r as g,s as _,t as v,u as y}from"./empty-state-BtRdcztD.js";import{n as b}from"./toast-C8I9enf8.js";import{a as x,n as S,t as C}from"./modal-BkmYoVTZ.js";import{t as w}from"./errors-CFPXZmN7.js";import{a as T}from"./index-Dl2jliC2.js";import{openChildForm as E}from"./child-form-C21HEMTl.js";import{t as D}from"./allowance-form-Cu3Xd8kL.js";import{i as O,n as k,r as A}from"./status-CMHG6mbG.js";import{t as j}from"./goal-form-CVLTQaiX.js";import{n as ee,t as te}from"./hero-status-chips-caRGABI-.js";import{a as M,c as ne,l as re,n as N,o as P,s as F,t as I}from"./stats-Bnp-QgAW.js";var L=g(`<!-- @block: toggle -->\r
<div class="slide-toggle" id="\${id}">\r
  <input class="slide-toggle__input" type="checkbox" \${checked ? 'checked' : ''}\${disabled ? ' disabled' : ''} aria-label="\${label}">\r
  <div class="slide-toggle__track" aria-hidden="true"></div>\r
  <div class="slide-toggle__thumb" aria-hidden="true"></div>\r
</div>\r
`);function ie({id:e,label:t,checked:n,disabled:r=!1}){return h(L.toggle,{id:e,label:t,checked:n,disabled:r})}function ae(e,t){let n=e.querySelector(`.slide-toggle__input`);if(!n)return()=>{};let r=()=>{t(n.checked)};return n.addEventListener(`change`,r),()=>n.removeEventListener(`change`,r)}var R=g(`<!-- @block: numericField -->\r
<div class="form-group">\r
  <label class="form-label" for="\${id}">\${label}</label>\r
  <div class="input-affix">\r
    <input class="form-input" id="\${id}" type="text" inputmode="decimal"\r
      value="\${formatAmountInput(value)}" aria-required="true" autocomplete="off">\r
    <span class="input-affix__unit" aria-hidden="true">\${escapeHtml(unit)}</span>\r
  </div>\r
</div>\r
\r
<!-- @block: rulesLocked -->\r
<aside class="card card-tinted help-info" aria-labelledby="finance-lock-title">\r
  <p id="finance-lock-title"><strong>\${t('finance.rulesLockedTitle')}</strong></p>\r
  <p>\${t('finance.rulesLockedHint')}</p>\r
</aside>\r
\r
<!-- @block: rulesForm -->\r
<div class="form-group">\r
  <label class="form-label">\${t('finance.allowAdvances')}</label>\r
  <div id="finance-toggle" class="form-group-toggle"></div>\r
  <p class="form-hint">\${t('finance.disabledHint')}</p>\r
  \${advancesBlocked ? \`<p class="form-hint">\${t('finance.blockedByObligations')}</p>\` : ''}\r
</div>\r
<fieldset id="finance-options" class="finance-options" \${!rules.allowAdvances ? 'disabled' : ''}>\r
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
`);function z(e){f({children:p().children.map(t=>t.id===e.id?{...t,...e}:t)})}async function oe(e){let{children:r,settings:i}=p(),a=r.find(t=>t.id===e);if(!a)return!1;let s=a.financialRules??l,c=o(a),u=i.currency??`€`;if(c.advanceActive)return await new C({title:n(`finance.title`),subtitle:t(a.name),icon:`shield`,help:`finance`,sheet:!0,content:h(R.rulesLocked),actions:[{label:n(`common.close`),value:`close`,variant:`secondary`}]}).open(),!1;let f=new C({title:n(`finance.title`),subtitle:t(a.name),icon:`shield`,help:`finance`,sheet:!0,content:h(R.rulesForm,{rules:s,currency:u,numericField:(e,t,n,r)=>h(R.numericField,{id:e,label:t,value:n,unit:r}),advancesBlocked:c.advancesBlocked}),actions:[{label:n(`common.cancel`),value:`cancel`,variant:`secondary`},{label:n(`common.save`),value:`save`,variant:`primary`,pin:!0}],validate:(e,t)=>{if(!t.root.querySelector(`#finance-toggle .slide-toggle__input`).checked)return!0;let r=t.root.querySelector(`#finance-model`).value,i=[[`finance-limit`,99999,!1]];r===`fixed`&&i.push([`finance-fee`,99999,!0]),r===`interest`&&i.push([`finance-percent`,100,!0]);let a=!0;for(let[e,r,o]of i){let{value:i,empty:s,error:c}=y(t.root.querySelector(`#${e}`).value);(s||c||i>r||!o&&i===0)&&(t.fieldError(e,n(`finance.invalidValue`,{max:r})),a=!1)}return a},submit:async(t,r)=>{if(!await T(n(`finance.pinReason`)))return!1;let i=r.root.querySelector(`#finance-toggle .slide-toggle__input`).checked,a=r.root.querySelector(`#finance-model`).value,o=e=>y(r.root.querySelector(`#${e}`).value).value;return d.updateFinancialRules(e,{...s,allowAdvances:i,...i?{maxDebt:o(`finance-limit`),feeModel:a,fixedFee:a===`fixed`?o(`finance-fee`):s.fixedFee,repaymentPercent:a===`interest`?o(`finance-percent`):s.repaymentPercent}:{}})},errorMessage:e=>w(e,n(`finance.saveFailed`))}),m=f.open(),g=document.getElementById(`finance-toggle`).closest(`.modal-overlay`),_=g.querySelector(`#finance-toggle`);_.innerHTML=ie({id:`finance-enabled-toggle`,label:n(`finance.allowAdvances`),checked:s.allowAdvances});let v=g.querySelector(`#finance-enabled-toggle`),x=()=>{let e=g.querySelector(`#finance-toggle .slide-toggle__input`).checked,t=g.querySelector(`#finance-model`).value;g.querySelector(`#finance-options`).disabled=!e,g.querySelector(`#finance-fee`).disabled=t!==`fixed`,g.querySelector(`#finance-percent`).disabled=t!==`interest`},S=ae(v,x);x();let E=e=>{e.target.id===`finance-model`&&x()};g.addEventListener(`change`,E);let D=await m;return S(),g.removeEventListener(`change`,E),D===`save`?(z(f.result),b.success(n(`finance.saved`)),!0):!1}async function se(e){let{children:t,settings:r}=p(),a=t.find(t=>t.id===e);if(!a)return!1;let s=o(a),c=Math.min(s.availableBalance,s.totalDebt),l=r.currency??`€`,u=[...[1,2,5].map(e=>({amount:e,label:i(e,l)})),{amount:c,label:n(`finance.repayFull`)}],f=new C({title:n(`finance.repay`),icon:`exchange`,help:`finance`,sheet:!0,content:h(R.repaymentForm,{currency:l,quick:u,max:c}),fields:{"repayment-amount":_({max:c,currency:l})},actions:[{label:n(`common.cancel`),value:`cancel`,variant:`secondary`},{label:n(`common.record`),value:`repay`,variant:`primary`,pin:!0}],submit:async(t,r)=>await T(n(`finance.repay`))?d.repayDebt(e,{amount:y(r.root.querySelector(`#repayment-amount`).value).value}):!1,errorMessage:e=>w(e,n(`transaction.bookingFailed`))}),m=f.open(),g=document.getElementById(`repayment-amount`),v=[...g.parentElement.querySelectorAll(`[data-repay-amount]`)];return g.parentElement.addEventListener(`click`,e=>{let t=e.target.closest(`[data-repay-amount]`);t&&(g.value=t.dataset.repayAmount,g.dispatchEvent(new Event(`input`,{bubbles:!0})))}),g.addEventListener(`input`,()=>v.forEach(e=>e.setAttribute(`aria-pressed`,String(e.dataset.repayAmount===g.value)))),await m===`repay`?(z(f.result.child),b.success(n(`finance.repaid`)),!0):!1}var ce=g('<!-- @block: control -->\r\n<div class="segmented" id="${escapeHtml(id)}" role="group" aria-label="${escapeHtml(label)}">\r\n  ${options.map(o => `\r\n    <button class="segmented__option" type="button" data-value="${escapeHtml(o.value)}"\r\n      aria-pressed="${o.value === selected}"${o.ariaLabel ? ` aria-label="${escapeHtml(o.ariaLabel)}"` : \'\'}>${escapeHtml(o.label)}</button>\r\n  `).join(\'\')}\r\n</div>\r\n');function B({id:e,label:t,options:n,selected:r}){return h(ce.control,{id:e,label:t,options:n,selected:r})}function V(e,t){let n=n=>{let r=n.target.closest(`.segmented__option`);if(!(!r||r.getAttribute(`aria-pressed`)===`true`)){for(let t of e.querySelectorAll(`.segmented__option`))t.setAttribute(`aria-pressed`,String(t===r));t(r.dataset.value)}};return e.addEventListener(`click`,n),()=>e.removeEventListener(`click`,n)}var le=g(`<!-- @block: form -->\r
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
<fieldset class="finance-options obligation-share">\r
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
`),H=[`5`,`10`,`25`,`50`,`100`,`custom`],U=99999,W=e=>!e.empty&&!e.error&&e.value>=0&&e.value<=100;function G(e){let t=e.querySelector(`#obligation-share-buttons`)?.querySelector(`[aria-pressed="true"]`)?.dataset.value??`50`,n=t===`custom`?y(e.querySelector(`#obligation-share-custom`).value):{value:Number(t)},r=y(e.querySelector(`#obligation-damage`).value);return!W(n)||r.empty||r.error||r.value<=0||r.value>U?{selected:t,amount:null}:{selected:t,damageAmount:r.value,sharePercent:n.value,amount:c(r.value,n.value)}}async function ue(e){let{children:r,settings:a}=p(),o=r.find(t=>t.id===e);if(!o)return b.error(n(`errors.childNotFound`)),!1;let s=a.currency??`€`,c=e=>W(y(e))?``:n(`obligations.invalidShare`),l=new C({title:n(`obligations.create`),subtitle:t(o.name),icon:`list`,help:`obligations`,sheet:!0,content:h(le.form,{currency:s}),fields:{"obligation-title":m(n(`obligations.titleRequired`)),"obligation-damage":_({max:U,currency:s}),"obligation-share-custom":c},actions:[{label:n(`common.cancel`),value:`cancel`,variant:`secondary`},{label:n(`common.create`),value:`create`,variant:`primary`,pin:!0}],validate:(e,t)=>e!==`create`||G(t.root).amount!==0,submit:async(t,r)=>{if(!await T(n(`obligations.create`)))return!1;let i=e=>r.root.querySelector(`#${e}`).value,{damageAmount:a,sharePercent:o}=G(r.root);return await d.createObligation(e,{title:i(`obligation-title`),description:i(`obligation-description`),damageAmount:a,sharePercent:o}),d.getState()},errorMessage:e=>w(e,n(`obligations.saveFailed`))}),u=l.open(),g=document.getElementById(`obligation-title`).closest(`.modal-overlay`),v=g.querySelector(`.modal-actions [data-value="create"]`),x=g.querySelector(`#obligation-share-control`);x.innerHTML=B({id:`obligation-share-buttons`,label:n(`obligations.share`),options:H.map(e=>({value:e,label:e===`custom`?n(`obligations.custom`):`${e}%`,ariaLabel:e===`custom`?n(`obligations.custom`):n(`format.percent`,{value:e})})),selected:`50`});let E=g.querySelector(`#obligation-share-buttons`),D=()=>{let e=E.querySelector(`[aria-pressed="true"]`).dataset.value,t=g.querySelector(`#obligation-share-custom`);t.disabled=e!==`custom`,t.setAttribute(`aria-required`,String(!t.disabled)),t.disabled&&S(g,t.id),O()},O=()=>{let{amount:e}=G(g);g.querySelector(`#obligation-result`).textContent=e===null?`–`:i(e,s),g.querySelector(`#obligation-result-hint`).textContent=e===0?n(`obligations.nothingToReplace`):``,v&&(v.disabled=e===0)},k=V(E,D);g.addEventListener(`input`,O),D();let A=await u;return g.removeEventListener(`input`,O),k(),A===`create`?(f(l.result),b.success(n(`obligations.created`)),!0):!1}var K=g(`<!-- @block: chart -->\r
<figure class="chart chart--\${type}" role="group" aria-label="\${escapeHtml(label)}">\r
  <div class="chart__body">\r
    <div class="chart__y" aria-hidden="true">\r
      <span class="chart__y-sizer">\${escapeHtml(yMax)}</span>\r
      <span class="chart__y-label" style="top: 0%">\${escapeHtml(yMax)}</span>\r
      <span class="chart__y-label" style="top: 50%">\${escapeHtml(yHalf)}</span>\r
    </div>\r
    <div class="chart__canvas">\r
      <svg class="chart__svg" viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false" aria-hidden="true">\r
        \${[0, 50, 100].map(y => \`<line class="chart__grid\${y === 100 ? ' chart__grid--base' : ''}" x1="0" x2="100" y1="\${y}" y2="\${y}" vector-effect="non-scaling-stroke"/>\`).join('')}\r
        \${plotSvg}\r
      </svg>\r
      \${plotOverlay}\r
    </div>\r
    \${xLabels}\r
  </div>\r
  \${legend}\r
  \${details}\r
  \${dataTable}\r
</figure>\r
\r
<!-- @block: linePlot -->\r
\${lines.map(line => \`<polyline class="chart__line chart__tone--\${line.tone}" points="\${line.points}" vector-effect="non-scaling-stroke"/>\`).join('')}\r
\r
<!-- @block: lineDots -->\r
<div aria-hidden="true">\r
  \${dots.map(dot => \`<span class="chart__dot chart__tone--\${dot.tone}" style="left: \${dot.left}%; top: \${dot.top}%"></span>\`).join('')}\r
</div>\r
\r
<!-- @block: barPlot -->\r
<div class="chart__bands"\${interactive ? '' : ' aria-hidden="true"'}>\r
  \${bands.map(b => \`<\${interactive ? 'button' : 'span'} class="chart__band"\${interactive\r
      ? \` type="button" data-chart-index="\${b.index}" aria-pressed="\${b.active}" tabindex="\${b.active ? 0 : -1}" aria-label="\${escapeHtml(b.ariaLabel)}"\`\r
      : ''}>\r
    \${b.bars.map(bar => \`<span class="chart__bar chart__tone--\${bar.tone}\${bar.visible ? '' : ' chart__bar--empty'}" style="height: \${bar.height}%"></span>\`).join('')}\r
  </\${interactive ? 'button' : 'span'}>\`).join('')}\r
</div>\r
\r
<!-- @block: xLabels -->\r
<div class="chart__x" aria-hidden="true">\r
  \${labels.map(l => \`<span class="chart__x-label\${l.align}" style="left: \${l.left}%">\${escapeHtml(l.text)}</span>\`).join('')}\r
</div>\r
\r
<!-- @block: bandLabels -->\r
<div class="chart__x chart__x--bands" style="grid-template-columns: repeat(\${count}, minmax(0, 1fr))" aria-hidden="true">\r
  \${cells.map(c => \`<span class="chart__x-label" style="grid-column: \${c.column}; max-width: \${c.span * 100}%">\${escapeHtml(c.text)}</span>\`).join('')}\r
</div>\r
\r
<!-- @block: details -->\r
<div class="chart__details">\r
  <div class="chart__details-content" aria-live="polite">\${details[selected]}</div>\r
  \${details.map((d, i) => \`<template data-chart-detail="\${i}">\${d}</template>\`).join('')}\r
</div>\r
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
`),q={line:{layout:`points`,render:e=>({svg:pe(e),overlay:me(e)})},bar:{layout:`bands`,render:(e,t)=>({overlay:he(e,t)})}};Object.freeze(Object.keys(q));var J=6;function de(e){let{type:t=`line`,label:n,labels:r,longLabels:i=r,periodLabel:a,series:o,formatValue:s,details:c}=e,l=q[t];if(!l)throw Error(`Unbekannter Diagrammtyp: ${t}`);let u=r.length,d=ve(Math.max(0,...o.flatMap(e=>e.values))),f={series:o,count:u,x:l.layout===`bands`?e=>(e+.5)/Math.max(u,1)*100:e=>u<=1?50:e/(u-1)*100,y:e=>100-Math.max(0,e)/d*100},p=t===`bar`&&!!c?.length,m=ge(e.selected??u-1,u),g=l.render(f,{...e,selected:m});return h(K.chart,{type:t,label:n,yMax:s(d),yHalf:s(d/2),plotSvg:g.svg??``,plotOverlay:g.overlay??``,xLabels:l.layout===`bands`?_e(r):Y(r,f.x),legend:h(K.legend,{series:o}),details:p?h(K.details,{details:c,selected:m}):``,dataTable:h(K.dataTable,{label:n,periodLabel:a,longLabels:i,series:o,formatValue:s})})}function fe(e){let t=(e,t=!1)=>{let n=e.closest(`.chart`);if(!n)return;let r=e.dataset.chartIndex;for(let t of n.querySelectorAll(`[data-chart-index]`)){let n=t===e;t.setAttribute(`aria-pressed`,String(n)),t.tabIndex=n?0:-1}let i=n.querySelector(`template[data-chart-detail="${r}"]`),a=n.querySelector(`.chart__details-content`);i&&a&&a.replaceChildren(i.content.cloneNode(!0)),t&&e.focus()},n=n=>{let r=n.target.closest(`[data-chart-index]`);r&&e.contains(r)&&t(r)},r=n=>{let r=n.target.closest(`[data-chart-index]`);if(!r||!e.contains(r))return;let i=[...r.parentElement.querySelectorAll(`[data-chart-index]`)],a=i.indexOf(r),o={ArrowLeft:a-1,ArrowRight:a+1,Home:0,End:i.length-1}[n.key];o===void 0||!i[o]||(n.preventDefault(),t(i[o],!0))};return e.addEventListener(`click`,n),e.addEventListener(`keydown`,r),()=>{e.removeEventListener(`click`,n),e.removeEventListener(`keydown`,r)}}function pe({series:e,x:t,y:n}){let r=e.map(e=>({tone:e.tone,points:e.values.map((e,r)=>`${X(t(r))},${X(n(e))}`).join(` `)}));return h(K.linePlot,{lines:r})}function me({series:e,x:t,y:n}){let r=e.flatMap(e=>e.values.map((r,i)=>({tone:e.tone,left:X(t(i)),top:X(n(r))})));return h(K.lineDots,{dots:r})}function he({series:e,count:t,y:n},{labels:r,longLabels:i=r,formatValue:a,details:o,selected:s}){let c=!!o?.length,l=Array.from({length:t},(t,r)=>({index:r,active:r===s,ariaLabel:`${i[r]}: ${e.map(e=>`${e.label} ${a(e.values[r])}`).join(`, `)}`,bars:e.map(e=>({tone:e.tone,height:X(100-n(e.values[r])),visible:e.values[r]>0}))}));return h(K.barPlot,{bands:l,interactive:c})}var ge=(e,t)=>Math.min(Math.max(0,e),Math.max(0,t-1));function _e(e){let t=Math.ceil(e.length/J),n=e.length-1,r=e.flatMap((e,r)=>r===n||r%t===0&&n-r>=t?[{text:e,column:r+1,span:t}]:[]);return h(K.bandLabels,{cells:r,count:e.length})}function Y(e,t){let n=Math.ceil(e.length/J),r=e.length-1,i=e.flatMap((i,a)=>a===r||a%n===0&&r-a>=n?[{text:i,align:e.length>1&&a===0?` chart__x-label--start`:a===r&&e.length>1?` chart__x-label--end`:``,left:X(t(a))}]:[]);return h(K.xLabels,{labels:i})}function ve(e){if(e<=0)return 1;let t=10**Math.floor(Math.log10(e));return[1,2,2.5,5,10].find(n=>n*t>=e)*t}var X=e=>Math.round(e*100)/100,ye=g(`<!-- @block: detail -->
<div class="stat-group">
  \${count > 0
    ? renderPeriodStats(totals, title, currency)
    : \`<h3 class="stat-group__title">\${escapeHtml(title)}</h3>\`}
  <p class="activity-detail__note">\${escapeHtml(notes.join(' · '))}</p>
</div>
`);function be(e,{premium:t=!1}={}){return B({id:`activity-range`,label:n(`dashboard.activityRangeLabel`),selected:e,options:N({premium:t}).map(e=>({value:e.id,label:n(`dashboard.ranges.${e.id}.short`),ariaLabel:n(`dashboard.ranges.${e.id}.long`)}))})}var xe=e=>new Date(e.getFullYear(),e.getMonth(),e.getDate()+6);function Z(t,r,a,{type:o=`bar`}={}){let s=I(t,r),c=e(),l=s.range.bucket===`week`,u=new Intl.DateTimeFormat(c,{month:`short`}),d=new Intl.DateTimeFormat(c,l?{day:`numeric`,month:`short`}:{month:`long`,year:`numeric`}),f=s.points.length-1,p=s.points.map(e=>l?n(`dashboard.chartWeek`,{week:M(e.start),range:d.formatRange(e.start,xe(e.start))}):d.format(e.start)),m=s.points.map((e,t)=>{let r=[e.count>0?n(`dashboard.chartTransactions`,{count:e.count}):n(`dashboard.chartNoTransactions`)];return e.advances&&r.push(n(`dashboard.chartAdvances`,{amount:i(e.advances,a)})),e.repayments&&r.push(n(`dashboard.chartRepayments`,{amount:i(e.repayments,a)})),h(ye.detail,{title:p[t],count:e.count,totals:e,notes:r,currency:a})}),g=s.points.findLastIndex(e=>e.count>0);return de({type:o,label:n(`dashboard.chartLabel`,{range:n(`dashboard.ranges.${s.range.id}.long`)}),periodLabel:n(`dashboard.chartPeriod`),labels:s.points.map(e=>l?n(`dashboard.chartWeekShort`,{week:M(e.start)}):u.format(e.start)),longLabels:p,series:[{id:`income`,label:n(`dashboard.statIncome`),tone:`pos`,values:s.points.map(e=>e.income)},{id:`expense`,label:n(`dashboard.statExpense`),tone:`neg`,values:s.points.map(e=>e.expense)}],formatValue:e=>i(e,a),details:m,selected:g>=0?g:f})}var Q=g(`<!-- @block: main -->\r
<section class="view-wallet view-section" aria-label="\${t('wallet.label', { name: escapeHtml(child.name) })}">\r
\r
  \${renderCard({\r
    id: 'wallet-hero-title', icon: child.avatar, title: child.name,\r
    subtitle: t('finance.availableBalance'),\r
    className: 'wallet-hero hero-card',\r
    body: \`\r
      <div class="wallet-balance" data-balance="\${finance.availableBalance}">\${formatCurrency(finance.availableBalance, currency)}</div>\r
      \${renderHeroStatusChips(heroChips)}\`,\r
    footer: [{\r
      id: 'btn-edit-child', label: t('common.edit'), icon: 'edit',\r
      ariaLabel: t('child.titleEdit', { name: escapeHtml(child.name) }),\r
    }],\r
  })}\r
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
  \${renderCard({\r
    id: 'finance-card-title', icon: 'shield', title: t('finance.title'), help: 'finance',\r
    subtitle: t('finance.cardHint'),\r
    body: \`\r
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
        </div>\`)(t('finance.repaidOf', { repaid: formatCurrency(repayment.repaid, currency), total: formatCurrency(repayment.total, currency) })) : ''}\`,\r
    footer: [\r
      finance.advanceActive && { id: 'btn-repay-debt', label: t('finance.repay'), icon: 'coin', disabled: !(finance.availableBalance > 0) },\r
      manageAction('btn-financial-rules', t('finance.manage')),\r
    ],\r
  })}\r
\r
  \${renderCard({\r
    id: 'obligations-card-title', icon: 'list', title: t('obligations.title'), help: 'obligations',\r
    subtitle: t('obligations.cardHint'),\r
    body: openObligations.length > 0 ? \`\r
      <dl class="finance-facts">\r
        <div class="finance-facts__primary"><dt>\${t('obligations.openCount')}</dt><dd>\${openObligations.length}</dd></div>\r
        <div><dt>\${t('obligations.totalOpen')}</dt><dd>\${formatCurrency(openObligationsTotal, currency)}</dd></div>\r
      </dl>\r
      <div class="obligation-list" role="list" aria-label="\${t('obligations.listLabel')}">\r
        \${openObligations.map(o => \`<div role="listitem">\${obligationItem(o)}</div>\`).join('')}\r
      </div>\`\r
      : renderEmptyState({ variant: 'inline', icon: 'list', text: t('obligations.empty') }),\r
    footer: [{ id: 'btn-create-obligation', label: t('obligations.create'), icon: 'plus' }],\r
  })}\r
\r
  \${renderCard({\r
    id: 'allowance-card-title', icon: 'clock', title: t('allowance.title'), help: 'allowances',\r
    subtitle: t('allowance.cardHint'),\r
    body: allowances.length > 0\r
      ? \`<ul class="allowance-list-compact">\r
          \${allowances.map(a => allowanceItem({ allowance: a, currency })).join('')}\r
        </ul>\r
        \${allowanceStatus ? \`<div class="dashboard-card__status">\${renderStatusHint(allowanceStatus)}</div>\` : ''}\`\r
      : renderEmptyState({\r
          variant: 'inline',\r
          icon: 'clock',\r
          text: t('allowance.emptyText'),\r
        }),\r
    footer: [allowances.length > 0\r
      ? manageAction('btn-manage-allowances', t('allowance.manage'))\r
      : { id: 'btn-create-allowance', label: t('allowance.create'), icon: 'plus' }],\r
  })}\r
\r
  \${renderCard({\r
    id: 'goals-card-title', icon: 'target', title: t('goal.title'), help: 'goals',\r
    subtitle: t('goal.cardHint'),\r
    body: activeGoals.length > 0\r
      ? \`<div class="dashboard-goal-list">\r
          \${activeGoals.map(g => goalItem({ goal: g, currency, balance: child.balance })).join('')}\r
        </div>\`\r
      : renderEmptyState({\r
          variant: 'inline',\r
          icon: goals.length > 0 ? 'trophy' : 'target',\r
          text: goals.length > 0 ? t('goal.allDoneText') : t('goal.emptyText'),\r
        }),\r
    footer: [\r
      activeGoals.length === 0 && { id: 'btn-create-goal', label: t('goal.create'), icon: 'plus' },\r
      goals.length > 0 && manageAction('btn-manage-goals', t('goal.manage')),\r
    ],\r
  })}\r
\r
  \${renderCard({\r
    id: 'activity-card-title', icon: 'trending-up', title: t('dashboard.activityTitle'), help: 'activity',\r
    controls: transactions.length > 0 ? activityRangeControl : null,\r
    subtitle: t('dashboard.activityCardHint'),\r
    body: transactions.length > 0\r
      ? \`<div class="activity-chart" id="activity-chart">\${activityChart}</div>\`\r
      : renderEmptyState({\r
          variant: 'inline',\r
          icon: 'trending-up',\r
          text: t('dashboard.activityEmpty'),\r
        }),\r
  })}\r
\r
  \${renderCard({\r
    id: 'transactions-title', icon: 'list', title: t('transaction.recentTitle'), help: 'transactions',\r
    subtitle: t('transaction.recentHint'),\r
    body: transactions.length > 0\r
      ? (recentTransactions.length > 0\r
          ? transactionList({ transactions: recentTransactions, currency })\r
          : \`<p class="dashboard-card__hint">\${t('transaction.recentEmpty')}</p>\`)\r
      : renderEmptyState({\r
          variant: 'inline',\r
          icon: 'list',\r
          text: t('transaction.emptyText'),\r
        }),\r
    footer: transactions.length > 0\r
      ? [{\r
          id: 'link-all-transactions', label: t('transaction.showAll'), iconEnd: 'chevron-right',\r
          href: \`#/wallet/\${child.id}/transactions\`,\r
        }]\r
      : [\r
          { id: 'btn-empty-earn', label: t('transaction.earnTitle'), icon: 'plus-circle' },\r
          { id: 'btn-empty-spend', label: t('transaction.spendTitle'), icon: 'minus-circle' },\r
        ],\r
  })}\r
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
`);async function $(e,t){try{return await e()}catch(e){return console.error(e),t(),[]}}var Se=class{childId;child;_handlers;_flashType;_activityRange;_transactions;_currency;_loadFailed;_unbindEdit;_unbindRange;constructor(e){this.childId=e,this.child=null,this._handlers=[],this._flashType=null,this._activityRange=`1m`,this._transactions=[]}async render(){let{children:t,settings:i}=p();if(this.child=t.find(e=>e.id===this.childId),!this.child)return v();r(this.child.colorPaletteIndex),document.getElementById(`toolbar-title`).textContent=this.child.name;let a=i.currency??`€`;this._loadFailed=!1;let c=()=>{this._loadFailed=!0},[l,f,m,g]=await Promise.all([$(()=>d.getTransactions(this.childId),c),$(()=>d.getGoals(this.childId),c),$(()=>d.getAllowances(this.childId),c),$(()=>d.getObligations(this.childId),c)]),_=this.child.balance,y=f.filter(e=>!e.purchasedAt).sort((e,t)=>e.targetAmount-t.targetAmount),b=({allowance:e,currency:t})=>h(Q.allowanceItem,{allowance:e,currency:t}),x=({goal:e,currency:t,balance:n})=>h(Q.goalItem,{goal:e,currency:t,balance:n,status:A(e,n,t)}),S=t=>new Intl.DateTimeFormat(e()).format(new Date(t)),C=e=>h(Q.obligationItem,{obligation:e,currency:a,percent:Math.floor((s(e.originalAmount)-s(e.openAmount))/s(e.originalAmount)*100),repaid:(s(e.originalAmount)-s(e.openAmount))/100,createdDate:S(e.createdAt)}),w=g.filter(e=>!e.completedAt&&e.openAmount>0).sort((e,t)=>new Date(e.createdAt).getTime()-new Date(t.createdAt).getTime()),T=({transactions:e,currency:t})=>ne(e,t,n(`transaction.recentTitle`),{variant:`rows`,obligations:g}),E=(e,t)=>({id:e,label:n(`common.manage`),ariaLabel:t,icon:`settings`}),D=m.filter(e=>e.isActive),j=m.length===0?null:D.length===0?{tone:`attention`,icon:`clock`,text:n(`allowance.paused`)}:(e=>e&&{tone:`info`,icon:`clock`,text:e.text})(O(D)),M=k({childId:this.childId,allowances:m,goals:f,balance:_}),N=o(this.child),P=w.reduce((e,t)=>e+s(t.openAmount),0)/100,F=te(this.child,a,w);this._transactions=l,this._currency=a;let I=new Date;return I.setHours(0,0,0,0),I.setDate(I.getDate()-6),h(Q.main,{child:this.child,transactions:l,recentTransactions:re(l.filter(e=>new Date(e.date)>=I),g.filter(e=>e.completedAt&&new Date(e.completedAt)>=I)),goals:f,activeGoals:y,allowances:m,currency:a,balance:_,allowanceItem:b,goalItem:x,transactionList:T,manageAction:E,allowanceStatus:j,statuses:M,heroChips:F,renderHeroStatusChips:ee,finance:N,repayment:u(this.child,l),openObligations:w,openObligationsTotal:P,obligationItem:C,activityRangeControl:be(this._activityRange),activityChart:l.length>0?Z(l,this._activityRange,a):``})}mount(){let e=p().settings.currency??`€`;this._loadFailed&&b.error(n(`errors.loadFailed`),{action:{label:n(`common.retry`),onClick:()=>this._refresh()}});let t=document.querySelector(`.wallet-balance[data-balance]`);if(t){if(this._flashType){let e=this._flashType;this._flashType=null,t.classList.add(`wallet-balance--flash-${e}`),t.addEventListener(`animationend`,()=>t.classList.remove(`wallet-balance--flash-${e}`),{once:!0})}a(t,0,parseFloat(t.dataset.balance),e)}let r={"btn-earn":()=>this._book(`earn`),"btn-spend":()=>this._book(`spend`),"btn-empty-earn":()=>this._book(`earn`),"btn-empty-spend":()=>this._book(`spend`),"btn-edit-child":()=>this._editChild(),"btn-financial-rules":()=>this._editFinancialRules(),"btn-repay-debt":()=>this._repayDebt(),"btn-create-obligation":()=>this._createObligation(),"btn-manage-allowances":()=>this._manageAllowances(),"btn-create-allowance":()=>this._createAllowance(),"btn-manage-goals":()=>{location.hash=`#/wallet/${this.childId}/goals`},"btn-create-goal":()=>this._createGoal()};for(let[e,t]of Object.entries(r)){let n=document.getElementById(e);n&&(n.addEventListener(`click`,t),this._handlers.push({el:n,type:`click`,fn:t}))}let i=document.querySelector(`.view-wallet`);i&&(this._unbindEdit=P(i,this.childId,()=>this._refresh()));let o=document.getElementById(`activity-range`),s=document.getElementById(`activity-chart`);if(o&&s){let e=V(o,e=>{this._activityRange=e,s.innerHTML=Z(this._transactions,e,this._currency)}),t=fe(s);this._unbindRange=()=>{e(),t()}}}async _book(e){await F(this.childId,e)&&(this._flashType=e===`earn`?`pos`:`neg`,await this._refresh())}async _editChild(){await E(this.childId)&&await this._refresh()}async _editFinancialRules(){await oe(this.childId)&&await this._refresh()}async _repayDebt(){await se(this.childId)&&await this._refresh()}async _createObligation(){await ue(this.childId)&&await this._refresh()}_manageAllowances(){location.hash=`#/wallet/${this.childId}/allowances`}async _createAllowance(){await D(this.childId)&&await this._refresh()}async _createGoal(){await j(this.childId)&&await this._refresh()}async _refresh(){if(!document.querySelector(`.view-wallet`))return;let e={"#btn-create-goal":[`#btn-manage-goals`],"#btn-create-allowance":[`#btn-manage-allowances`],"#btn-create-obligation":[`#obligations-card-title`],"#btn-empty-earn":[`#btn-earn`],"#btn-empty-spend":[`#btn-spend`]};await x(async()=>{let e=await this.render(),t=document.querySelector(`.view-wallet`);t&&(this.unmount(),t.outerHTML=e,this.mount())},t=>e[t]??[])}unmount(){this._handlers.forEach(({el:e,type:t,fn:n})=>e.removeEventListener(t,n)),this._handlers=[],this._unbindRange?.(),this._unbindRange=null,this._unbindEdit?.(),this._unbindEdit=null}};export{Se as default};