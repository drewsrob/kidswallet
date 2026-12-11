import{T as e,j as t,n}from"./utils-BdM5uGp3.js";import{c as r,m as i}from"./finance-0tQ6GHoy.js";import{t as a}from"./api-local-BF_qPPyv.js";import"./api-B0m_aPC9.js";import{t as o}from"./state-BfvwiNnZ.js";import{i as s,r as c,t as l}from"./empty-state-BtRdcztD.js";import{n as u}from"./toast-C8I9enf8.js";import{a as d}from"./modal-BkmYoVTZ.js";import{c as f,i as p,l as m,o as h,r as g,s as _}from"./stats-Bnp-QgAW.js";var v=c(`<!-- @block: main -->\r
<section class="view-transactions view-section" aria-labelledby="transactions-page-title">\r
  \${sectionHeader({\r
    level: 1, id: 'transactions-page-title', title: t('transaction.allTitle'),\r
    subtitle: t('transaction.countFor', { count: transactions.length, name: child.name }),\r
  })}\r
\r
  \${transactions.length === 0\r
    ? renderEmptyState({\r
        icon: 'list',\r
        title: t('transaction.emptyTitle'),\r
        text: t('transaction.emptyText'),\r
        actions: [\r
          { id: 'btn-empty-earn', label: t('transaction.earnTitle'), icon: 'plus-circle', variant: 'secondary' },\r
          { id: 'btn-empty-spend', label: t('transaction.spendTitle'), icon: 'minus-circle', variant: 'secondary' },\r
        ],\r
      })\r
    : \`\r
      \${renderCard({\r
        id: 'transactions-total-title', icon: 'coin',         title: t('transaction.totalTitle'), help: 'transactionsTotal',\r
                subtitle: sinceLabel ? t('transaction.totalSince', { date: sinceLabel }) : t('transaction.totalHint'),\r
        className: 'transactions-total',\r
        body: \`\r
          \${renderPeriodStats(totals, null, currency)}\r
          \${finance.advanceActive || openObligationsTotal > 0 ? \`\r
            <dl class="finance-facts transactions-total__finance" aria-label="\${t('transaction.openLabel')}">\r
              \${finance.advanceActive ? \`<div><dt>\${t('finance.openDebt')}</dt><dd>\${formatCurrency(finance.totalDebt, currency)}</dd></div>\` : ''}\r
              \${openObligationsTotal > 0 ? \`<div><dt>\${t('obligations.openCount')}</dt><dd>\${formatCurrency(openObligationsTotal, currency)}</dd></div>\` : ''}\r
            </dl>\` : ''}\`,\r
      })}\r
      \${groups.map(g => \`\r
        <section class="transactions-page__group" aria-labelledby="month-\${g.key}">\r
          \${monthSummary(g)}\r
          \${transactionList(g.items, g.label)}\r
        </section>\r
      \`).join('')}\r
    \`}\r
</section>\r
\r
<!-- @block: monthSummary -->\r
<header class="month-summary">\r
  <h2 class="transactions-page__month" id="month-\${g.key}">\${escapeHtml(g.label)}</h2>\r
  <dl class="month-summary__stats">\r
    <div class="month-summary__stat month-summary__stat--\${g.income ? 'pos' : 'muted'}">\r
      <dt class="sr-only">\${t('dashboard.statIncome')}</dt>\r
      <dd>\${escapeHtml(formatSignedCurrency(g.income, currency))}</dd>\r
    </div>\r
    <div class="month-summary__stat month-summary__stat--\${g.expense ? 'neg' : 'muted'}">\r
      <dt class="sr-only">\${t('dashboard.statExpense')}</dt>\r
      <dd>\${escapeHtml(formatSignedCurrency(-g.expense, currency))}</dd>\r
    </div>\r
    <div class="month-summary__stat month-summary__stat--net">\r
      <dt>\${t('dashboard.statNet')}</dt>\r
      <dd>\${escapeHtml(formatSignedCurrency(g.net, currency))}</dd>\r
    </div>\r
  </dl>\r
</header>\r
`),y=class{childId;_handlers;_loadFailed;_unbindEdit;constructor(e){this.childId=e,this._handlers=[]}async render(){let{children:t,settings:c}=o(),u=t.find(e=>e.id===this.childId);if(!u)return l();n(u.colorPaletteIndex);let d=c.currency??`€`,h=[],_=[];this._loadFailed=!1;try{[h,_]=await Promise.all([a.getTransactions(this.childId),a.getObligations(this.childId)])}catch(e){console.error(e),this._loadFailed=!0}h=[...h].sort((e,t)=>new Date(t.date).getTime()-new Date(e.date).getTime());let y=new Intl.DateTimeFormat(e(),{month:`long`,year:`numeric`}),b=g(h),x=(e,t)=>(e=>e.getFullYear()===t.getFullYear()&&e.getMonth()===t.getMonth())(new Date(e)),S=p(h).map(e=>({...e,label:y.format(e.date),items:m(e.items,_.filter(t=>t.completedAt&&x(t.completedAt,e.date)))}));return s(v.main,{child:u,transactions:h,totals:b,finance:r(u),openObligationsTotal:_.filter(e=>!e.completedAt).reduce((e,t)=>e+i(t.openAmount),0)/100,sinceLabel:b.since?y.format(b.since):``,groups:S,currency:d,monthSummary:e=>s(v.monthSummary,{g:e,currency:d}),transactionList:(e,t)=>f(e,d,t,{obligations:_})})}mount(){this._loadFailed&&u.error(t(`errors.loadFailed`),{action:{label:t(`common.retry`),onClick:()=>this._refresh()}});let e={"btn-empty-earn":()=>this._book(`earn`),"btn-empty-spend":()=>this._book(`spend`)};for(let[t,n]of Object.entries(e)){let e=document.getElementById(t);e&&(e.addEventListener(`click`,n),this._handlers.push({el:e,type:`click`,fn:n}))}let n=document.querySelector(`.view-transactions`);n&&(this._unbindEdit=h(n,this.childId,()=>this._refresh()))}async _book(e){await _(this.childId,e)&&await this._refresh()}async _refresh(){document.querySelector(`.view-transactions`)&&await d(async()=>{let e=await this.render(),t=document.querySelector(`.view-transactions`);t&&(this.unmount(),t.outerHTML=e,this.mount())},()=>[`#transactions-page-title`])}unmount(){this._handlers.forEach(({el:e,type:t,fn:n})=>e.removeEventListener(t,n)),this._handlers=[],this._unbindEdit?.(),this._unbindEdit=null}};export{y as default};