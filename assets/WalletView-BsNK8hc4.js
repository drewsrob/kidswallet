import{A as e,T as t,_ as n,d as r,f as i,h as a,n as o}from"./icons-BJB-_VqK.js";import{n as s,t as c}from"./EmptyState-C9q6pjzt.js";import{c as l,m as u,o as d,t as f,u as p}from"./finance-COoUeRNE.js";import{t as m}from"./api-wEjUk3AC.js";import{c as h,s as g}from"./security-RVV2Ko9z.js";import{r as _,t as v}from"./errors-B25sBzh_.js";import{a as y,t as b}from"./Modal-CtUJMpfR.js";import{u as x}from"./index-lrl8MzV5.js";import{a as S,l as C,n as w,s as T,t as E,u as D}from"./template-DMLupiYu.js";import{t as O}from"./AllowanceForm-DOXv9aRv.js";import{a as ee,i as te,n as ne,r as re}from"./status-Bo8yl3YM.js";import{t as k}from"./GoalForm-C3GDSwMr.js";import{t as A}from"./ChildForm-D4lAikPZ.js";import{a as j,c as M,n as N,o as P,s as ie,t as F}from"./stats-ByNk1xg2.js";function I(e){h({children:g().children.map(t=>t.id===e.id?{...t,...e}:t)})}async function L(t){let{children:n,settings:r}=g(),i=n.find(e=>e.id===t);if(!i)return!1;let o=i.financialRules??f,s=r.currency??`€`,c=(e,t,n,r)=>`
    <div class="form-group">
      <label class="form-label" for="${e}">${t}</label>
      <div class="input-affix">
        <input class="form-input" id="${e}" type="text" inputmode="decimal"
          value="${T(n)}" aria-required="true" autocomplete="off">
        <span class="input-affix__unit" aria-hidden="true">${a(r)}</span>
      </div>
    </div>`,u=new b({title:e(`finance.title`),subtitle:a(i.name),icon:`shield`,help:`finance`,sheet:!0,content:`
      <div class="form-group">
        <label class="form-label" for="finance-enabled">
          <input id="finance-enabled" type="checkbox" ${o.allowAdvances?`checked`:``}>
          ${e(`finance.allowAdvances`)}
        </label>
        <p class="form-hint">${e(`finance.disabledHint`)}</p>
        ${l(i).advancesBlocked?`<p class="form-hint">${e(`finance.blockedByObligations`)}</p>`:``}
      </div>
      <fieldset id="finance-options" class="finance-options" ${o.allowAdvances?``:`disabled`}>
        <legend class="sr-only">${e(`finance.title`)}</legend>
        ${c(`finance-limit`,e(`finance.maxDebt`),o.maxDebt,s)}
        <p class="form-hint">${e(`finance.limitHint`)}</p>
        <div class="form-group">
          <label class="form-label" for="finance-model">${e(`finance.feeModel`)}</label>
          <select class="form-select" id="finance-model">
            ${[`none`,`fixed`,`interest`].map(t=>`<option value="${t}" ${o.feeModel===t?`selected`:``}>${e(`finance.models.${t}`)}</option>`).join(``)}
          </select>
        </div>
        <div id="finance-fixed" ${o.feeModel===`fixed`?``:`hidden`}>
          ${c(`finance-fee`,e(`finance.fixedFee`),o.fixedFee,s)}
          <p class="form-hint">${e(`finance.feeHint`)}</p>
        </div>
        <div id="finance-interest" ${o.feeModel===`interest`?``:`hidden`}>
          ${c(`finance-percent`,e(`finance.repaymentPercent`),o.repaymentPercent,`%`)}
          <p class="form-hint">${e(`finance.interestHint`)}</p>
        </div>
      </fieldset>
      <p class="form-hint">${e(`finance.repaymentHint`)}</p>
    `,actions:[{label:e(`common.cancel`),value:`cancel`,variant:`secondary`},{label:e(`common.save`),value:`save`,variant:`primary`,pin:!0}],validate:(t,n)=>{if(!n.root.querySelector(`#finance-enabled`).checked)return!0;let r=n.root.querySelector(`#finance-model`).value,i=[[`finance-limit`,99999,!1]];r===`fixed`&&i.push([`finance-fee`,99999,!0]),r===`interest`&&i.push([`finance-percent`,100,!0]);let a=!0;for(let[t,r,o]of i){let{value:i,empty:s,error:c}=C(n.root.querySelector(`#${t}`).value);(s||c||i>r||!o&&i===0)&&(n.fieldError(t,e(`finance.invalidValue`,{max:r})),a=!1)}return a},submit:async(n,r)=>{if(!await x(e(`finance.pinReason`)))return!1;let i=r.root.querySelector(`#finance-enabled`).checked,a=r.root.querySelector(`#finance-model`).value,s=e=>C(r.root.querySelector(`#${e}`).value).value;return m.updateFinancialRules(t,{...o,allowAdvances:i,...i?{maxDebt:s(`finance-limit`),feeModel:a,fixedFee:a===`fixed`?s(`finance-fee`):o.fixedFee,repaymentPercent:a===`interest`?s(`finance-percent`):o.repaymentPercent}:{}})},errorMessage:t=>v(t,e(`finance.saveFailed`))}),d=u.open(),p=document.getElementById(`finance-enabled`).closest(`.modal-overlay`),h=()=>{p.querySelector(`#finance-options`).disabled=!p.querySelector(`#finance-enabled`).checked,p.querySelector(`#finance-fixed`).hidden=p.querySelector(`#finance-model`).value!==`fixed`,p.querySelector(`#finance-interest`).hidden=p.querySelector(`#finance-model`).value!==`interest`};p.addEventListener(`change`,h);let y=await d;return p.removeEventListener(`change`,h),y===`save`?(I(u.result),_.success(e(`finance.saved`)),!0):!1}async function R(t){let{children:r,settings:i}=g(),o=r.find(e=>e.id===t);if(!o)return!1;let s=l(o),c=Math.min(s.availableBalance,s.totalDebt),u=i.currency??`€`,d=[...[1,2,5].map(e=>({amount:e,label:n(e,u)})),{amount:c,label:e(`finance.repayFull`)}],f=new b({title:e(`finance.repay`),icon:`exchange`,help:`finance`,sheet:!0,content:`
      <div class="form-group">
        <label class="form-label" for="repayment-amount">${e(`transaction.amountLabel`,{currency:a(u)})}</label>
        <input class="form-input" id="repayment-amount" type="text" inputmode="decimal"
          value="" aria-required="true" aria-describedby="repayment-hint" autocomplete="off">
        <div class="repay-quick" role="group" aria-label="${e(`finance.repayQuick`)}">
          ${d.map(e=>`<button type="button" class="btn btn-secondary btn-sm" data-repay-amount="${T(e.amount)}"
            aria-pressed="false" ${e.amount>c?`disabled`:``}>${e.label}</button>`).join(``)}
        </div>
        <p class="form-hint" id="repayment-hint">${e(`finance.repayHint`,{amount:n(c,u)})}</p>
      </div>`,fields:{"repayment-amount":S({max:c,currency:u})},actions:[{label:e(`common.cancel`),value:`cancel`,variant:`secondary`},{label:e(`common.record`),value:`repay`,variant:`primary`,pin:!0}],submit:async(n,r)=>await x(e(`finance.repay`))?m.repayDebt(t,{amount:C(r.root.querySelector(`#repayment-amount`).value).value}):!1,errorMessage:t=>v(t,e(`transaction.bookingFailed`))}),p=f.open(),h=document.getElementById(`repayment-amount`),y=[...h.parentElement.querySelectorAll(`[data-repay-amount]`)];return h.parentElement.addEventListener(`click`,e=>{let t=e.target.closest(`[data-repay-amount]`);t&&(h.value=t.dataset.repayAmount,h.dispatchEvent(new Event(`input`,{bubbles:!0})))}),h.addEventListener(`input`,()=>y.forEach(e=>e.setAttribute(`aria-pressed`,String(e.dataset.repayAmount===h.value)))),await p===`repay`?(I(f.result.child),_.success(e(`finance.repaid`)),!0):!1}var z=[`5`,`10`,`25`,`50`,`100`,`custom`],B=99999,V=e=>!e.empty&&!e.error&&e.value>=0&&e.value<=100;function H(e){let t=e.querySelector(`[name="obligation-share"]:checked`).value,n=t===`custom`?C(e.querySelector(`#obligation-share-custom`).value):{value:Number(t)},r=C(e.querySelector(`#obligation-damage`).value);return!V(n)||r.empty||r.error||r.value<=0||r.value>B?{selected:t,amount:null}:{selected:t,damageAmount:r.value,sharePercent:n.value,amount:d(r.value,n.value)}}async function U(t){let{children:r,settings:i}=g(),o=r.find(e=>e.id===t);if(!o)return _.error(e(`errors.childNotFound`)),!1;let s=i.currency??`€`,c=t=>V(C(t))?``:e(`obligations.invalidShare`),l=new b({title:e(`obligations.create`),subtitle:a(o.name),icon:`list`,help:`obligations`,sheet:!0,content:`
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
          <span class="input-affix__unit" aria-hidden="true">${a(s)}</span>
        </div>
      </div>
      <fieldset class="finance-options">
        <legend class="form-label">${e(`obligations.share`)}</legend>
        <div class="repay-quick">
          ${z.map(t=>`
            <label class="form-label">
              <input type="radio" name="obligation-share" value="${t}" ${t===`50`?`checked`:``}>
              ${t===`custom`?e(`obligations.custom`):`${t} %`}
            </label>`).join(``)}
        </div>
        <div class="form-group" id="obligation-custom" hidden>
          <label class="form-label" for="obligation-share-custom">${e(`obligations.customShare`)}</label>
          <div class="input-affix">
            <input class="form-input" id="obligation-share-custom" type="text" inputmode="decimal" aria-required="true" autocomplete="off">
            <span class="input-affix__unit" aria-hidden="true">%</span>
          </div>
          <p class="form-hint">${e(`obligations.shareHint`)}</p>
        </div>
      </fieldset>
      <p class="form-hint">${e(`obligations.resultHint`)}</p>
      <dl class="finance-facts obligation-result" aria-live="polite">
        <div class="finance-facts__primary">
          <dt>${e(`obligations.amountToReplace`)}</dt>
          <dd id="obligation-result">–</dd>
        </div>
      </dl>
      <p class="form-hint" id="obligation-result-hint" role="status"></p>`,fields:{"obligation-title":D(e(`obligations.titleRequired`)),"obligation-damage":S({max:B,currency:s}),"obligation-share-custom":c},actions:[{label:e(`common.cancel`),value:`cancel`,variant:`secondary`},{label:e(`common.create`),value:`create`,variant:`primary`,pin:!0}],validate:(e,t)=>e!==`create`||H(t.root).amount!==0,submit:async(n,r)=>{if(!await x(e(`obligations.create`)))return!1;let i=e=>r.root.querySelector(`#${e}`).value,{damageAmount:a,sharePercent:o}=H(r.root);return await m.createObligation(t,{title:i(`obligation-title`),description:i(`obligation-description`),damageAmount:a,sharePercent:o}),m.getState()},errorMessage:t=>v(t,e(`obligations.saveFailed`))}),u=l.open(),d=document.getElementById(`obligation-title`).closest(`.modal-overlay`),f=d.querySelector(`.modal-actions [data-value="create"]`),p=()=>{let{selected:t,amount:r}=H(d);d.querySelector(`#obligation-custom`).hidden=t!==`custom`,d.querySelector(`#obligation-share-custom`).disabled=t!==`custom`,d.querySelector(`#obligation-result`).textContent=r===null?`–`:n(r,s),d.querySelector(`#obligation-result-hint`).textContent=r===0?e(`obligations.nothingToReplace`):``,f&&(f.disabled=r===0)};d.addEventListener(`input`,p),d.addEventListener(`change`,p),p();let y=await u;return d.removeEventListener(`input`,p),d.removeEventListener(`change`,p),y===`create`?(h(l.result),_.success(e(`obligations.created`)),!0):!1}var W={line:e=>({svg:q(e),overlay:J(e)})};Object.freeze(Object.keys(W));var G=6;function K({type:e=`line`,label:t,labels:n,longLabels:r=n,periodLabel:i,series:o,formatValue:s}){let c=W[e];if(!c)throw Error(`Unbekannter Diagrammtyp: ${e}`);let l=n.length,u=ce(Math.max(0,...o.flatMap(e=>e.values))),d={series:o,count:l,x:e=>l<=1?50:e/(l-1)*100,y:e=>100-Math.max(0,e)/u*100},f=c(d);return`
    <figure class="chart chart--${e}" role="group" aria-label="${a(t)}">
      <div class="chart__body" aria-hidden="true">
        <div class="chart__canvas">
          <span class="chart__y-label" style="top: 0%">${a(s(u))}</span>
          <span class="chart__y-label" style="top: 50%">${a(s(u/2))}</span>
          <svg class="chart__svg" viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false">
            ${[0,50,100].map(e=>`<line class="chart__grid${e===100?` chart__grid--base`:``}" x1="0" x2="100" y1="${e}" y2="${e}" vector-effect="non-scaling-stroke"/>`).join(``)}
            ${f.svg}
          </svg>
          ${f.overlay??``}
        </div>
        <div class="chart__x">${ae(n,d.x)}</div>
      </div>
      ${oe(o)}
      ${se({label:t,periodLabel:i,longLabels:r,series:o,formatValue:s})}
    </figure>`}function q({series:e,x:t,y:n}){return e.map(e=>{let r=e.values.map((e,r)=>`${Y(t(r))},${Y(n(e))}`).join(` `);return`<polyline class="chart__line chart__tone--${e.tone}" points="${r}" vector-effect="non-scaling-stroke"/>`}).join(``)}function J({series:e,x:t,y:n}){return e.map(e=>e.values.map((r,i)=>`<span class="chart__dot chart__tone--${e.tone}" style="left: ${Y(t(i))}%; top: ${Y(n(r))}%"></span>`).join(``)).join(``)}function ae(e,t){let n=Math.ceil(e.length/G),r=e.length-1;return e.map((i,o)=>o===r||o%n===0&&r-o>=n?`<span class="chart__x-label${e.length>1&&o===0?` chart__x-label--start`:o===r&&e.length>1?` chart__x-label--end`:``}" style="left: ${Y(t(o))}%">${a(i)}</span>`:``).join(``)}function oe(e){return`<ul class="chart__legend">
    ${e.map(e=>`<li class="chart__legend-item"><span class="chart__swatch chart__tone--${e.tone}" aria-hidden="true"></span>${a(e.label)}</li>`).join(``)}
  </ul>`}function se({label:e,periodLabel:t,longLabels:n,series:r,formatValue:i}){return`<table class="sr-only">
    <caption>${a(e)}</caption>
    <thead><tr><th scope="col">${a(t)}</th>${r.map(e=>`<th scope="col">${a(e.label)}</th>`).join(``)}</tr></thead>
    <tbody>
      ${n.map((e,t)=>`<tr><th scope="row">${a(e)}</th>${r.map(e=>`<td>${a(i(e.values[t]))}</td>`).join(``)}</tr>`).join(``)}
    </tbody>
  </table>`}function ce(e){if(e<=0)return 1;let t=10**Math.floor(Math.log10(e));return[1,2,2.5,5,10].find(n=>n*t>=e)*t}var Y=e=>Math.round(e*100)/100;function le({id:e,label:t,options:n,selected:r}){return`
    <div class="segmented" id="${a(e)}" role="group" aria-label="${a(t)}">
      ${n.map(e=>`
        <button class="segmented__option" type="button" data-value="${a(e.value)}"
          aria-pressed="${e.value===r}"${e.ariaLabel?` aria-label="${a(e.ariaLabel)}"`:``}>${a(e.label)}</button>
      `).join(``)}
    </div>`}function X(e,t){let n=n=>{let r=n.target.closest(`.segmented__option`);if(!(!r||r.getAttribute(`aria-pressed`)===`true`)){for(let t of e.querySelectorAll(`.segmented__option`))t.setAttribute(`aria-pressed`,String(t===r));t(r.dataset.value)}};return e.addEventListener(`click`,n),()=>e.removeEventListener(`click`,n)}function ue(t,{premium:n=!1}={}){return le({id:`activity-range`,label:e(`dashboard.activityRangeLabel`),selected:t,options:N({premium:n}).map(t=>({value:t.id,label:e(`dashboard.ranges.${t.id}.short`),ariaLabel:e(`dashboard.ranges.${t.id}.long`)}))})}function Z(r,i,a,{type:o=`line`}={}){let c=F(r,i);if(!c.hasEnoughData)return s({variant:`inline`,icon:`trending-up`,text:e(`dashboard.activityNotEnoughData`)});let l=t(),u=c.range.bucket===`week`,d=new Intl.DateTimeFormat(l,u?{day:`numeric`,month:`short`}:{month:`short`}),f=new Intl.DateTimeFormat(l,u?{day:`numeric`,month:`long`}:{month:`long`,year:`numeric`});return K({type:o,label:e(`dashboard.chartLabel`,{range:e(`dashboard.ranges.${c.range.id}.long`)}),periodLabel:e(`dashboard.chartPeriod`),labels:c.points.map(e=>d.format(e.start)),longLabels:c.points.map(t=>u?e(`dashboard.chartWeekOf`,{date:f.format(t.start)}):f.format(t.start)),series:[{id:`income`,label:e(`dashboard.statIncome`),tone:`pos`,values:c.points.map(e=>e.income)},{id:`expense`,label:e(`dashboard.statExpense`),tone:`neg`,values:c.points.map(e=>e.expense)}],formatValue:e=>n(e,a)})}var Q=E(`<!-- @block: main -->\r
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
    <div class="wallet-balance" data-balance="\${child.balance}">\${formatCurrency(child.balance, currency)}</div>\r
    \${heroChips.length > 0 ? \`\r
      <ul class="wallet-chips" aria-label="\${t('wallet.chipsLabel')}">\r
        \${heroChips.map(c => \`<li class="wallet-chip wallet-chip--\${c.tone}"><span class="wallet-chip__dot" aria-hidden="true"></span>\${escapeHtml(c.text)}</li>\`).join('')}\r
      </ul>\` : ''}\r
    \${heroFacts.length > 0 ? \`\r
      <ul class="wallet-hero__facts" aria-label="\${t('wallet.factsLabel')}">\r
        \${heroFacts.map(f => \`<li>\${icon(f.icon, { size: 14 })}<span>\${escapeHtml(f.text)}</span></li>\`).join('')}\r
      </ul>\` : ''}\r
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
`);async function $(e,t){try{return await e()}catch(e){return console.error(e),t(),[]}}var de=class{constructor(e){this.childId=e,this.child=null,this._handlers=[],this._flashType=null,this._activityRange=`1m`,this._transactions=[]}async render(){let{children:r,settings:a}=g();if(this.child=r.find(e=>e.id===this.childId),!this.child)return c();i(this.child.colorPaletteIndex),document.getElementById(`toolbar-title`).textContent=this.child.name;let s=a.currency??`€`;this._loadFailed=!1;let d=()=>{this._loadFailed=!0},[f,h,_,v]=await Promise.all([$(()=>m.getTransactions(this.childId),d),$(()=>m.getGoals(this.childId),d),$(()=>m.getAllowances(this.childId),d),$(()=>m.getObligations(this.childId),d)]),y=this.child.balance,b=h.filter(e=>!e.purchasedAt).sort((e,t)=>e.targetAmount-t.targetAmount),x=({allowance:e,currency:t})=>w(Q.allowanceItem,{allowance:e,currency:t}),S=({goal:e,currency:t,balance:n})=>w(Q.goalItem,{goal:e,currency:t,balance:n,status:re(e,n,t)}),C=e=>new Intl.DateTimeFormat(t()).format(new Date(e)),T=e=>w(Q.obligationItem,{obligation:e,currency:s,percent:Math.floor((u(e.originalAmount)-u(e.openAmount))/u(e.originalAmount)*100),repaid:(u(e.originalAmount)-u(e.openAmount))/100,createdDate:C(e.createdAt)}),E=v.filter(e=>!e.completedAt&&e.openAmount>0).sort((e,t)=>new Date(e.createdAt)-new Date(t.createdAt)),D=({transactions:t,currency:n})=>ie(t,n,e(`transaction.recentTitle`),{variant:`rows`,obligations:v}),O=({id:e,label:t,ariaLabel:n,icon:r,disabled:i=!1})=>`
      <button class="btn btn-ghost card-footer__action" id="${e}" type="button"${n?` aria-label="${n}"`:``}${i?` disabled`:``}>
        ${r?o(r,{size:18}):``}<span>${t}</span>
      </button>`,k=(...e)=>`<div class="card-footer">${e.filter(Boolean).join(``)}</div>`,A=(t,n,r=``)=>k(r,O({id:t,label:e(`common.manage`),ariaLabel:n,icon:`settings`})),j=_.filter(e=>e.isActive),N=_.length===0?null:j.length===0?{tone:`attention`,icon:`clock`,text:e(`allowance.paused`)}:(e=>e&&{tone:`info`,icon:`clock`,text:e.text})(ee(j)),P=ne({childId:this.childId,allowances:_,goals:h,balance:y}),F=te({goals:h,transactions:f}),I=l(this.child),L=E.reduce((e,t)=>e+u(t.openAmount),0)/100,R=[I.advanceActive&&{tone:`advance`,text:e(`wallet.chipAdvance`,{amount:n(I.totalDebt,s)})},E.length>0&&{tone:`obligation`,text:e(`wallet.chipObligations`,{amount:n(L,s)})}].filter(Boolean);this._transactions=f,this._currency=s;let z=new Date;return z.setHours(0,0,0,0),z.setDate(z.getDate()-6),w(Q.main,{child:this.child,transactions:f,recentTransactions:M(f.filter(e=>new Date(e.date)>=z),v.filter(e=>e.completedAt&&new Date(e.completedAt)>=z)),goals:h,activeGoals:b,allowances:_,currency:s,balance:y,allowanceItem:x,goalItem:S,transactionList:D,manageFooter:A,footerButton:O,cardFooter:k,allowanceStatus:N,statuses:P,heroFacts:F,heroChips:R,finance:I,repayment:p(this.child,f),openObligations:E,openObligationsTotal:L,obligationItem:T,activityRangeControl:ue(this._activityRange),activityChart:f.length>0?Z(f,this._activityRange,s):``})}mount(){let t=g().settings.currency??`€`;this._loadFailed&&_.error(e(`errors.loadFailed`),{action:{label:e(`common.retry`),onClick:()=>this._refresh()}});let n=document.querySelector(`.wallet-balance[data-balance]`);if(n){if(this._flashType){let e=this._flashType;this._flashType=null,n.classList.add(`wallet-balance--flash-${e}`),n.addEventListener(`animationend`,()=>n.classList.remove(`wallet-balance--flash-${e}`),{once:!0})}r(n,0,parseFloat(n.dataset.balance),t)}let i={"btn-earn":()=>this._book(`earn`),"btn-spend":()=>this._book(`spend`),"btn-empty-earn":()=>this._book(`earn`),"btn-empty-spend":()=>this._book(`spend`),"btn-edit-child":()=>this._editChild(),"btn-financial-rules":()=>this._editFinancialRules(),"btn-repay-debt":()=>this._repayDebt(),"btn-create-obligation":()=>this._createObligation(),"btn-manage-allowances":()=>this._manageAllowances(),"btn-create-allowance":()=>this._createAllowance(),"btn-manage-goals":()=>{location.hash=`#/wallet/${this.childId}/goals`},"btn-create-goal":()=>this._createGoal()};for(let[e,t]of Object.entries(i)){let n=document.getElementById(e);n&&(n.addEventListener(`click`,t),this._handlers.push({el:n,type:`click`,fn:t}))}let a=document.querySelector(`.view-wallet`);a&&(this._unbindEdit=j(a,this.childId,()=>this._refresh()));let o=document.getElementById(`activity-range`),s=document.getElementById(`activity-chart`);o&&s&&(this._unbindRange=X(o,e=>{this._activityRange=e,s.innerHTML=Z(this._transactions,e,this._currency)}))}async _book(e){await P(this.childId,e)&&(this._flashType=e===`earn`?`pos`:`neg`,await this._refresh())}async _editChild(){await A(this.childId)&&await this._refresh()}async _editFinancialRules(){await L(this.childId)&&await this._refresh()}async _repayDebt(){await R(this.childId)&&await this._refresh()}async _createObligation(){await U(this.childId)&&await this._refresh()}_manageAllowances(){location.hash=`#/wallet/${this.childId}/allowances`}async _createAllowance(){await O(this.childId)&&await this._refresh()}async _createGoal(){await k(this.childId)&&await this._refresh()}async _refresh(){if(!document.querySelector(`.view-wallet`))return;let e={"#btn-create-goal":[`#btn-manage-goals`],"#btn-create-allowance":[`#btn-manage-allowances`],"#btn-create-obligation":[`#obligations-card-title`],"#btn-empty-earn":[`#btn-earn`],"#btn-empty-spend":[`#btn-spend`]};await y(async()=>{let e=await this.render(),t=document.querySelector(`.view-wallet`);t&&(this.unmount(),t.outerHTML=e,this.mount())},t=>e[t]??[])}unmount(){this._handlers.forEach(({el:e,type:t,fn:n})=>e.removeEventListener(t,n)),this._handlers=[],this._unbindRange?.(),this._unbindRange=null,this._unbindEdit?.(),this._unbindEdit=null}};export{de as default};