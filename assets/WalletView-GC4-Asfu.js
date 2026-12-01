import{S as e,_ as t,a as n,n as r,s as i,t as a}from"./utils-DIXslHkT.js";import{c as o,m as s,o as c,t as l,u}from"./finance-HCsepqwF.js";import{t as d}from"./api-local-Dog8WFzd.js";import"./api-DdEZi3tr.js";import{c as f,s as p}from"./security-Dyplg02h.js";import{n as m}from"./icons-DYfqzC2T.js";import{r as h,t as g}from"./errors-CEqShfM7.js";import{a as _,n as v,t as y}from"./Modal-CWGz-Te8.js";import{m as b,p as x,u as S}from"./index-Dlkibk_0.js";import{a as C,l as w,n as T,s as E,t as D,u as O}from"./template-CiBhQNTs.js";import{t as k}from"./AllowanceForm-Cw_MDzHY.js";import{n as A,r as j,t as ee}from"./status-Be5RM9iy.js";import{t as M}from"./GoalForm-CE4N6rCX.js";import{t as N}from"./ChildForm-D7xed_ZG.js";import{n as te,t as P}from"./HeroStatusChips-ByegqQf7.js";import{a as F,c as ne,n as I,o as L,s as R,t as z}from"./stats-0cgb1iB8.js";function B({id:e,label:t,checked:n,disabled:r=!1}){return`
    <div class="slide-toggle" id="${e}">
      <input class="slide-toggle__input" type="checkbox" ${n?`checked`:``}${r?` disabled`:``} aria-label="${t}">
      <div class="slide-toggle__track" aria-hidden="true"></div>
      <div class="slide-toggle__thumb" aria-hidden="true"></div>
    </div>`}function re(e,t){let n=e.querySelector(`.slide-toggle__input`);if(!n)return()=>{};let r=()=>{t(n.checked)};return n.addEventListener(`change`,r),()=>n.removeEventListener(`change`,r)}function V(e){f({children:p().children.map(t=>t.id===e.id?{...t,...e}:t)})}async function ie(t){let{children:r,settings:i}=p(),a=r.find(e=>e.id===t);if(!a)return!1;let s=a.financialRules??l,c=o(a),u=c.advanceActive,f=i.currency??`€`,_=(e,t,r,i)=>`
    <div class="form-group">
      <label class="form-label" for="${e}">${t}</label>
      <div class="input-affix">
        <input class="form-input" id="${e}" type="text" inputmode="decimal"
          value="${E(r)}" aria-required="true" autocomplete="off">
        <span class="input-affix__unit" aria-hidden="true">${n(i)}</span>
      </div>
    </div>`,v=new y({title:e(`finance.title`),subtitle:n(a.name),icon:`shield`,help:`finance`,sheet:!0,content:`
      ${u?`
        <aside class="card card-tinted help-info form-group" aria-labelledby="finance-lock-title">
          <p id="finance-lock-title"><strong>${e(`finance.rulesLockedTitle`)}</strong></p>
          <p>${e(`finance.rulesLockedHint`)}</p>
        </aside>`:``}
      <div class="form-group">
        <label class="form-label">${e(`finance.allowAdvances`)}</label>
        <div id="finance-toggle" class="form-group-toggle"></div>
        <p class="form-hint">${e(`finance.disabledHint`)}</p>
        ${c.advancesBlocked?`<p class="form-hint">${e(`finance.blockedByObligations`)}</p>`:``}
      </div>
      <fieldset id="finance-options" class="finance-options" ${u||!s.allowAdvances?`disabled`:``}>
        <legend class="sr-only">${e(`finance.title`)}</legend>
        ${_(`finance-limit`,e(`finance.maxDebt`),s.maxDebt,f)}
        <p class="form-hint">${e(`finance.limitHint`)}</p>
        <div class="form-group">
          <label class="form-label" for="finance-model">${e(`finance.feeModel`)}</label>
          <select class="form-select" id="finance-model">
            ${[`none`,`fixed`,`interest`].map(t=>`<option value="${t}" ${s.feeModel===t?`selected`:``}>${e(`finance.models.${t}`)}</option>`).join(``)}
          </select>
        </div>
        <div id="finance-fixed">
          ${_(`finance-fee`,e(`finance.fixedFee`),s.fixedFee,f)}
          <p class="form-hint">${e(`finance.feeHint`)}</p>
        </div>
        <div id="finance-interest">
          ${_(`finance-percent`,e(`finance.repaymentPercent`),s.repaymentPercent,`%`)}
          <p class="form-hint">${e(`finance.interestHint`)}</p>
        </div>
      </fieldset>
      <p class="form-hint">${e(`finance.repaymentHint`)}</p>
    `,actions:u?[{label:e(`common.close`),value:`close`,variant:`secondary`}]:[{label:e(`common.cancel`),value:`cancel`,variant:`secondary`},{label:e(`common.save`),value:`save`,variant:`primary`,pin:!0}],validate:(t,n)=>{if(!n.root.querySelector(`#finance-toggle .slide-toggle__input`).checked)return!0;let r=n.root.querySelector(`#finance-model`).value,i=[[`finance-limit`,99999,!1]];r===`fixed`&&i.push([`finance-fee`,99999,!0]),r===`interest`&&i.push([`finance-percent`,100,!0]);let a=!0;for(let[t,r,o]of i){let{value:i,empty:s,error:c}=w(n.root.querySelector(`#${t}`).value);(s||c||i>r||!o&&i===0)&&(n.fieldError(t,e(`finance.invalidValue`,{max:r})),a=!1)}return a},submit:async(n,r)=>{if(!await S(e(`finance.pinReason`)))return!1;let i=r.root.querySelector(`#finance-toggle .slide-toggle__input`).checked,a=r.root.querySelector(`#finance-model`).value,o=e=>w(r.root.querySelector(`#${e}`).value).value;return d.updateFinancialRules(t,{...s,allowAdvances:i,...i?{maxDebt:o(`finance-limit`),feeModel:a,fixedFee:a===`fixed`?o(`finance-fee`):s.fixedFee,repaymentPercent:a===`interest`?o(`finance-percent`):s.repaymentPercent}:{}})},errorMessage:t=>g(t,e(`finance.saveFailed`))}),b=v.open(),x=document.getElementById(`finance-toggle`).closest(`.modal-overlay`),C=x.querySelector(`#finance-toggle`);C.innerHTML=B({id:`finance-enabled-toggle`,label:e(`finance.allowAdvances`),checked:s.allowAdvances,disabled:u}),u&&C.insertAdjacentHTML(`beforeend`,`<span class="form-hint" aria-hidden="true">${m(`lock`,{size:16})}</span>`);let T=x.querySelector(`#finance-enabled-toggle`),D=()=>{let e=x.querySelector(`#finance-toggle .slide-toggle__input`).checked,t=x.querySelector(`#finance-model`).value;x.querySelector(`#finance-options`).disabled=u||!e,x.querySelector(`#finance-fee`).disabled=t!==`fixed`,x.querySelector(`#finance-percent`).disabled=t!==`interest`},O=re(T,D);D();let k=e=>{e.target.id===`finance-model`&&D()};x.addEventListener(`change`,k);let A=await b;return O(),x.removeEventListener(`change`,k),A===`save`?(V(v.result),h.success(e(`finance.saved`)),!0):!1}async function ae(t){let{children:r,settings:a}=p(),s=r.find(e=>e.id===t);if(!s)return!1;let c=o(s),l=Math.min(c.availableBalance,c.totalDebt),u=a.currency??`€`,f=[...[1,2,5].map(e=>({amount:e,label:i(e,u)})),{amount:l,label:e(`finance.repayFull`)}],m=new y({title:e(`finance.repay`),icon:`exchange`,help:`finance`,sheet:!0,content:`
      <div class="form-group">
        <label class="form-label" for="repayment-amount">${e(`transaction.amountLabel`,{currency:n(u)})}</label>
        <input class="form-input" id="repayment-amount" type="text" inputmode="decimal"
          value="" aria-required="true" aria-describedby="repayment-hint" autocomplete="off">
        <div class="repay-quick" role="group" aria-label="${e(`finance.repayQuick`)}">
          ${f.map(e=>`<button type="button" class="btn btn-secondary btn-sm" data-repay-amount="${E(e.amount)}"
            aria-pressed="false" ${e.amount>l?`disabled`:``}>${e.label}</button>`).join(``)}
        </div>
        <p class="form-hint" id="repayment-hint">${e(`finance.repayHint`,{amount:i(l,u)})}</p>
      </div>`,fields:{"repayment-amount":C({max:l,currency:u})},actions:[{label:e(`common.cancel`),value:`cancel`,variant:`secondary`},{label:e(`common.record`),value:`repay`,variant:`primary`,pin:!0}],submit:async(n,r)=>await S(e(`finance.repay`))?d.repayDebt(t,{amount:w(r.root.querySelector(`#repayment-amount`).value).value}):!1,errorMessage:t=>g(t,e(`transaction.bookingFailed`))}),_=m.open(),v=document.getElementById(`repayment-amount`),b=[...v.parentElement.querySelectorAll(`[data-repay-amount]`)];return v.parentElement.addEventListener(`click`,e=>{let t=e.target.closest(`[data-repay-amount]`);t&&(v.value=t.dataset.repayAmount,v.dispatchEvent(new Event(`input`,{bubbles:!0})))}),v.addEventListener(`input`,()=>b.forEach(e=>e.setAttribute(`aria-pressed`,String(e.dataset.repayAmount===v.value)))),await _===`repay`?(V(m.result.child),h.success(e(`finance.repaid`)),!0):!1}function H({id:e,label:t,options:r,selected:i}){return`
    <div class="segmented" id="${n(e)}" role="group" aria-label="${n(t)}">
      ${r.map(e=>`
        <button class="segmented__option" type="button" data-value="${n(e.value)}"
          aria-pressed="${e.value===i}"${e.ariaLabel?` aria-label="${n(e.ariaLabel)}"`:``}>${n(e.label)}</button>
      `).join(``)}
    </div>`}function U(e,t){let n=n=>{let r=n.target.closest(`.segmented__option`);if(!(!r||r.getAttribute(`aria-pressed`)===`true`)){for(let t of e.querySelectorAll(`.segmented__option`))t.setAttribute(`aria-pressed`,String(t===r));t(r.dataset.value)}};return e.addEventListener(`click`,n),()=>e.removeEventListener(`click`,n)}var W=[`5`,`10`,`25`,`50`,`100`,`custom`],G=99999,K=e=>!e.empty&&!e.error&&e.value>=0&&e.value<=100;function q(e){let t=e.querySelector(`#obligation-share-buttons`)?.querySelector(`[aria-pressed="true"]`)?.dataset.value??`50`,n=t===`custom`?w(e.querySelector(`#obligation-share-custom`).value):{value:Number(t)},r=w(e.querySelector(`#obligation-damage`).value);return!K(n)||r.empty||r.error||r.value<=0||r.value>G?{selected:t,amount:null}:{selected:t,damageAmount:r.value,sharePercent:n.value,amount:c(r.value,n.value)}}async function oe(t){let{children:r,settings:a}=p(),o=r.find(e=>e.id===t);if(!o)return h.error(e(`errors.childNotFound`)),!1;let s=a.currency??`€`,c=t=>K(w(t))?``:e(`obligations.invalidShare`),l=new y({title:e(`obligations.create`),subtitle:n(o.name),icon:`list`,help:`obligations`,sheet:!0,content:`
      <div class="form-group">
        <label class="form-label" for="obligation-title">${e(`obligations.titleLabel`)}</label>
        <input class="form-input" id="obligation-title" maxlength="60" aria-required="true"
          placeholder="${e(`obligations.titlePlaceholder`)}">
      </div>
      <div class="form-group">
        <label class="form-label" for="obligation-description">${e(`obligations.descriptionLabel`)} (${e(`common.optional`)})</label>
        <textarea class="form-input" id="obligation-description" maxlength="500" rows="2"></textarea>
      </div>
      <div class="form-group">
        <label class="form-label" for="obligation-damage">${e(`obligations.damageAmount`)}</label>
        <div class="input-affix">
          <input class="form-input" id="obligation-damage" type="text" inputmode="decimal" aria-required="true" autocomplete="off">
          <span class="input-affix__unit" aria-hidden="true">${n(s)}</span>
        </div>
      </div>
      <fieldset class="finance-options">
        <legend class="form-label">${e(`obligations.share`)}</legend>
        <div id="obligation-share-control"></div>
      </fieldset>
      <div class="form-group">
        <label class="form-label" for="obligation-share-custom">${e(`obligations.customShare`)}</label>
        <div class="input-affix">
          <input class="form-input" id="obligation-share-custom" type="text" inputmode="decimal" aria-required="false" autocomplete="off" disabled>
          <span class="input-affix__unit" aria-hidden="true">%</span>
        </div>
        <p class="form-hint">${e(`obligations.shareHint`)}</p>
      </div>
      <p class="form-hint">${e(`obligations.resultHint`)}</p>
      <dl class="finance-facts obligation-result" aria-live="polite">
        <div class="finance-facts__primary">
          <dt>${e(`obligations.amountToReplace`)}</dt>
          <dd id="obligation-result">–</dd>
        </div>
      </dl>
      <p class="form-hint" id="obligation-result-hint" role="status"></p>`,fields:{"obligation-title":O(e(`obligations.titleRequired`)),"obligation-damage":C({max:G,currency:s}),"obligation-share-custom":c},actions:[{label:e(`common.cancel`),value:`cancel`,variant:`secondary`},{label:e(`common.create`),value:`create`,variant:`primary`,pin:!0}],validate:(e,t)=>e!==`create`||q(t.root).amount!==0,submit:async(n,r)=>{if(!await S(e(`obligations.create`)))return!1;let i=e=>r.root.querySelector(`#${e}`).value,{damageAmount:a,sharePercent:o}=q(r.root);return await d.createObligation(t,{title:i(`obligation-title`),description:i(`obligation-description`),damageAmount:a,sharePercent:o}),d.getState()},errorMessage:t=>g(t,e(`obligations.saveFailed`))}),u=l.open(),m=document.getElementById(`obligation-title`).closest(`.modal-overlay`),_=m.querySelector(`.modal-actions [data-value="create"]`),b=m.querySelector(`#obligation-share-control`);b.innerHTML=H({id:`obligation-share-buttons`,label:e(`obligations.share`),options:W.map(t=>({value:t,label:t===`custom`?e(`obligations.custom`):`${t}%`,ariaLabel:t===`custom`?e(`obligations.custom`):`${t} ${e(`common.percent`)}`})),selected:`50`});let x=m.querySelector(`#obligation-share-buttons`),T=()=>{let e=x.querySelector(`[aria-pressed="true"]`).dataset.value,t=m.querySelector(`#obligation-share-custom`);t.disabled=e!==`custom`,t.setAttribute(`aria-required`,String(!t.disabled)),t.disabled&&v(m,t.id),E()},E=()=>{let{amount:t}=q(m);m.querySelector(`#obligation-result`).textContent=t===null?`–`:i(t,s),m.querySelector(`#obligation-result-hint`).textContent=t===0?e(`obligations.nothingToReplace`):``,_&&(_.disabled=t===0)},D=U(x,T);m.addEventListener(`input`,E),T();let k=await u;return m.removeEventListener(`input`,E),D(),k===`create`?(f(l.result),h.success(e(`obligations.created`)),!0):!1}var J={line:e=>({svg:le(e),overlay:ue(e)})};Object.freeze(Object.keys(J));var se=6;function ce({type:e=`line`,label:t,labels:r,longLabels:i=r,periodLabel:a,series:o,formatValue:s}){let c=J[e];if(!c)throw Error(`Unbekannter Diagrammtyp: ${e}`);let l=r.length,u=pe(Math.max(0,...o.flatMap(e=>e.values))),d={series:o,count:l,x:e=>l<=1?50:e/(l-1)*100,y:e=>100-Math.max(0,e)/u*100},f=c(d);return`
    <figure class="chart chart--${e}" role="group" aria-label="${n(t)}">
      <div class="chart__body" aria-hidden="true">
        <div class="chart__canvas">
          <span class="chart__y-label" style="top: 0%">${n(s(u))}</span>
          <span class="chart__y-label" style="top: 50%">${n(s(u/2))}</span>
          <svg class="chart__svg" viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false">
            ${[0,50,100].map(e=>`<line class="chart__grid${e===100?` chart__grid--base`:``}" x1="0" x2="100" y1="${e}" y2="${e}" vector-effect="non-scaling-stroke"/>`).join(``)}
            ${f.svg}
          </svg>
          ${f.overlay??``}
        </div>
        <div class="chart__x">${Y(r,d.x)}</div>
      </div>
      ${de(o)}
      ${fe({label:t,periodLabel:a,longLabels:i,series:o,formatValue:s})}
    </figure>`}function le({series:e,x:t,y:n}){return e.map(e=>{let r=e.values.map((e,r)=>`${X(t(r))},${X(n(e))}`).join(` `);return`<polyline class="chart__line chart__tone--${e.tone}" points="${r}" vector-effect="non-scaling-stroke"/>`}).join(``)}function ue({series:e,x:t,y:n}){return e.map(e=>e.values.map((r,i)=>`<span class="chart__dot chart__tone--${e.tone}" style="left: ${X(t(i))}%; top: ${X(n(r))}%"></span>`).join(``)).join(``)}function Y(e,t){let r=Math.ceil(e.length/se),i=e.length-1;return e.map((a,o)=>o===i||o%r===0&&i-o>=r?`<span class="chart__x-label${e.length>1&&o===0?` chart__x-label--start`:o===i&&e.length>1?` chart__x-label--end`:``}" style="left: ${X(t(o))}%">${n(a)}</span>`:``).join(``)}function de(e){return`<ul class="chart__legend">
    ${e.map(e=>`<li class="chart__legend-item"><span class="chart__swatch chart__tone--${e.tone}" aria-hidden="true"></span>${n(e.label)}</li>`).join(``)}
  </ul>`}function fe({label:e,periodLabel:t,longLabels:r,series:i,formatValue:a}){return`<table class="sr-only">
    <caption>${n(e)}</caption>
    <thead><tr><th scope="col">${n(t)}</th>${i.map(e=>`<th scope="col">${n(e.label)}</th>`).join(``)}</tr></thead>
    <tbody>
      ${r.map((e,t)=>`<tr><th scope="row">${n(e)}</th>${i.map(e=>`<td>${n(a(e.values[t]))}</td>`).join(``)}</tr>`).join(``)}
    </tbody>
  </table>`}function pe(e){if(e<=0)return 1;let t=10**Math.floor(Math.log10(e));return[1,2,2.5,5,10].find(n=>n*t>=e)*t}var X=e=>Math.round(e*100)/100;function me(t,{premium:n=!1}={}){return H({id:`activity-range`,label:e(`dashboard.activityRangeLabel`),selected:t,options:I({premium:n}).map(t=>({value:t.id,label:e(`dashboard.ranges.${t.id}.short`),ariaLabel:e(`dashboard.ranges.${t.id}.long`)}))})}function Z(n,r,a,{type:o=`line`}={}){let s=z(n,r);if(!s.hasEnoughData)return b({variant:`inline`,icon:`trending-up`,text:e(`dashboard.activityNotEnoughData`)});let c=t(),l=s.range.bucket===`week`,u=new Intl.DateTimeFormat(c,l?{day:`numeric`,month:`short`}:{month:`short`}),d=new Intl.DateTimeFormat(c,l?{day:`numeric`,month:`long`}:{month:`long`,year:`numeric`});return ce({type:o,label:e(`dashboard.chartLabel`,{range:e(`dashboard.ranges.${s.range.id}.long`)}),periodLabel:e(`dashboard.chartPeriod`),labels:s.points.map(e=>u.format(e.start)),longLabels:s.points.map(t=>l?e(`dashboard.chartWeekOf`,{date:d.format(t.start)}):d.format(t.start)),series:[{id:`income`,label:e(`dashboard.statIncome`),tone:`pos`,values:s.points.map(e=>e.income)},{id:`expense`,label:e(`dashboard.statExpense`),tone:`neg`,values:s.points.map(e=>e.expense)}],formatValue:e=>i(e,a)})}var Q=D(`<!-- @block: main -->\r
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
`);async function $(e,t){try{return await e()}catch(e){return console.error(e),t(),[]}}var he=class{constructor(e){this.childId=e,this.child=null,this._handlers=[],this._flashType=null,this._activityRange=`1m`,this._transactions=[]}async render(){let{children:n,settings:i}=p();if(this.child=n.find(e=>e.id===this.childId),!this.child)return x();r(this.child.colorPaletteIndex),document.getElementById(`toolbar-title`).textContent=this.child.name;let a=i.currency??`€`;this._loadFailed=!1;let c=()=>{this._loadFailed=!0},[l,f,h,g]=await Promise.all([$(()=>d.getTransactions(this.childId),c),$(()=>d.getGoals(this.childId),c),$(()=>d.getAllowances(this.childId),c),$(()=>d.getObligations(this.childId),c)]),_=this.child.balance,v=f.filter(e=>!e.purchasedAt).sort((e,t)=>e.targetAmount-t.targetAmount),y=({allowance:e,currency:t})=>T(Q.allowanceItem,{allowance:e,currency:t}),b=({goal:e,currency:t,balance:n})=>T(Q.goalItem,{goal:e,currency:t,balance:n,status:A(e,n,t)}),S=e=>new Intl.DateTimeFormat(t()).format(new Date(e)),C=e=>T(Q.obligationItem,{obligation:e,currency:a,percent:Math.floor((s(e.originalAmount)-s(e.openAmount))/s(e.originalAmount)*100),repaid:(s(e.originalAmount)-s(e.openAmount))/100,createdDate:S(e.createdAt)}),w=g.filter(e=>!e.completedAt&&e.openAmount>0).sort((e,t)=>new Date(e.createdAt)-new Date(t.createdAt)),E=({transactions:t,currency:n})=>R(t,n,e(`transaction.recentTitle`),{variant:`rows`,obligations:g}),D=({id:e,label:t,ariaLabel:n,icon:r,disabled:i=!1})=>`
      <button class="btn btn-ghost card-footer__action" id="${e}" type="button"${n?` aria-label="${n}"`:``}${i?` disabled`:``}>
        ${r?m(r,{size:18}):``}<span>${t}</span>
      </button>`,O=(...e)=>`<div class="card-footer">${e.filter(Boolean).join(``)}</div>`,k=(t,n,r=``)=>O(r,D({id:t,label:e(`common.manage`),ariaLabel:n,icon:`settings`})),M=h.filter(e=>e.isActive),N=h.length===0?null:M.length===0?{tone:`attention`,icon:`clock`,text:e(`allowance.paused`)}:(e=>e&&{tone:`info`,icon:`clock`,text:e.text})(j(M)),F=ee({childId:this.childId,allowances:h,goals:f,balance:_}),I=o(this.child),L=w.reduce((e,t)=>e+s(t.openAmount),0)/100,z=P(this.child,a,w);this._transactions=l,this._currency=a;let B=new Date;return B.setHours(0,0,0,0),B.setDate(B.getDate()-6),T(Q.main,{child:this.child,transactions:l,recentTransactions:ne(l.filter(e=>new Date(e.date)>=B),g.filter(e=>e.completedAt&&new Date(e.completedAt)>=B)),goals:f,activeGoals:v,allowances:h,currency:a,balance:_,allowanceItem:y,goalItem:b,transactionList:E,manageFooter:k,footerButton:D,cardFooter:O,allowanceStatus:N,statuses:F,heroChips:z,renderHeroStatusChips:te,finance:I,repayment:u(this.child,l),openObligations:w,openObligationsTotal:L,obligationItem:C,activityRangeControl:me(this._activityRange),activityChart:l.length>0?Z(l,this._activityRange,a):``})}mount(){let t=p().settings.currency??`€`;this._loadFailed&&h.error(e(`errors.loadFailed`),{action:{label:e(`common.retry`),onClick:()=>this._refresh()}});let n=document.querySelector(`.wallet-balance[data-balance]`);if(n){if(this._flashType){let e=this._flashType;this._flashType=null,n.classList.add(`wallet-balance--flash-${e}`),n.addEventListener(`animationend`,()=>n.classList.remove(`wallet-balance--flash-${e}`),{once:!0})}a(n,0,parseFloat(n.dataset.balance),t)}let r={"btn-earn":()=>this._book(`earn`),"btn-spend":()=>this._book(`spend`),"btn-empty-earn":()=>this._book(`earn`),"btn-empty-spend":()=>this._book(`spend`),"btn-edit-child":()=>this._editChild(),"btn-financial-rules":()=>this._editFinancialRules(),"btn-repay-debt":()=>this._repayDebt(),"btn-create-obligation":()=>this._createObligation(),"btn-manage-allowances":()=>this._manageAllowances(),"btn-create-allowance":()=>this._createAllowance(),"btn-manage-goals":()=>{location.hash=`#/wallet/${this.childId}/goals`},"btn-create-goal":()=>this._createGoal()};for(let[e,t]of Object.entries(r)){let n=document.getElementById(e);n&&(n.addEventListener(`click`,t),this._handlers.push({el:n,type:`click`,fn:t}))}let i=document.querySelector(`.view-wallet`);i&&(this._unbindEdit=F(i,this.childId,()=>this._refresh()));let o=document.getElementById(`activity-range`),s=document.getElementById(`activity-chart`);o&&s&&(this._unbindRange=U(o,e=>{this._activityRange=e,s.innerHTML=Z(this._transactions,e,this._currency)}))}async _book(e){await L(this.childId,e)&&(this._flashType=e===`earn`?`pos`:`neg`,await this._refresh())}async _editChild(){await N(this.childId)&&await this._refresh()}async _editFinancialRules(){await ie(this.childId)&&await this._refresh()}async _repayDebt(){await ae(this.childId)&&await this._refresh()}async _createObligation(){await oe(this.childId)&&await this._refresh()}_manageAllowances(){location.hash=`#/wallet/${this.childId}/allowances`}async _createAllowance(){await k(this.childId)&&await this._refresh()}async _createGoal(){await M(this.childId)&&await this._refresh()}async _refresh(){if(!document.querySelector(`.view-wallet`))return;let e={"#btn-create-goal":[`#btn-manage-goals`],"#btn-create-allowance":[`#btn-manage-allowances`],"#btn-create-obligation":[`#obligations-card-title`],"#btn-empty-earn":[`#btn-earn`],"#btn-empty-spend":[`#btn-spend`]};await _(async()=>{let e=await this.render(),t=document.querySelector(`.view-wallet`);t&&(this.unmount(),t.outerHTML=e,this.mount())},t=>e[t]??[])}unmount(){this._handlers.forEach(({el:e,type:t,fn:n})=>e.removeEventListener(t,n)),this._handlers=[],this._unbindRange?.(),this._unbindRange=null,this._unbindEdit?.(),this._unbindEdit=null}};export{he as default};