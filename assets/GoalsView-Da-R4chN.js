import{S as e,a as t,n,s as r,t as i}from"./utils-DLAqyv1s.js";import{c as a,m as o}from"./finance-HCsepqwF.js";import{t as s}from"./api-local-Dog8WFzd.js";import"./api-DdEZi3tr.js";import{c,s as l}from"./security-BPgxqciO.js";import{n as u}from"./icons-BrCp99g8.js";import{r as d,t as f}from"./errors-DOsAUET0.js";import{a as p,r as m,t as h}from"./Modal-C0KGBAsx.js";import{p as g}from"./index-CKU6IoaC.js";import{a as _,l as v,n as y,s as b,t as x}from"./template-CYU9wyTb.js";import{n as S}from"./status-B7XCEK1c.js";import{t as C}from"./GoalForm-BNEyiLrt.js";var w=x(`<!-- @block: main -->\r
<section class="view-goals view-section" aria-label="\${t('goal.pageLabel', { name: escapeHtml(child.name) })}">\r
\r
  <div class="goals-balance-info">\r
    <span class="goals-balance-label">\${t('goal.availableBalance')}</span>\r
    <span class="goals-balance-amount" id="current-balance" data-balance="\${child.balance}">\r
      \${formatCurrency(child.balance, currency)}\r
    </span>\r
  </div>\r
\r
  \${sectionHeader({\r
    level: 1, title: t('goal.title'),\r
    action: { id: 'btn-new-goal', variant: 'primary', icon: 'plus', label: t('goal.create') },\r
  })}\r
\r
  \${activeGoals.length > 0\r
    ? \`<ul class="goals-list" aria-label="\${t('goal.activeLabel')}">\r
        \${activeGoals.map(g => goalCard({ goal: g, currency })).join('')}\r
      </ul>\`\r
    : renderEmptyState({\r
        icon: doneGoals.length > 0 ? 'trophy' : 'target',\r
        title: doneGoals.length > 0 ? t('goal.allDoneTitle') : t('goal.emptyTitle'),\r
        text: doneGoals.length > 0 ? t('goal.allDoneText') : t('goal.emptyText'),\r
        actions: [{ action: 'create', label: t('goal.create'), icon: 'plus' }],\r
      })}\r
\r
  \${doneGoals.length > 0 ? \`\r
    <section aria-labelledby="goals-done-title" class="mt-lg">\r
      \${sectionHeader({ id: 'goals-done-title', icon: 'trophy', title: t('goal.purchasedTitle') })}\r
      <ul class="goals-list goals-list--completed">\r
        \${doneGoals.map(g => goalCard({ goal: g, currency, completed: true })).join('')}\r
      </ul>\r
    </section>\r
  \` : ''}\r
\r
</section>\r
\r
<!-- @block: goalCard -->\r
<li class="goal-card\${isPurchased ? ' purchased' : (isReachable ? ' reachable' : '')}\${status?.state === 'almost' ? ' goal-card--almost' : ''}" data-goal-id="\${goal.id}">\r
  <div class="goal-header">\r
    <span class="goal-icon" aria-hidden="true">\${icon(goal.icon, { size: 28 })}</span>\r
    <div class="goal-info">\r
      <div class="goal-name">\${escapeHtml(goal.name)}</div>\r
      <div class="goal-amounts">\r
        \${isPurchased\r
          ? t('goal.paid', { amount: \`<strong>\${          formatCurrency(goal.purchasePrice ?? goal.targetAmount, currency)}</strong>\` })\r
          : isReachable\r
            ? t('goal.canBuy', { amount: \`<strong class="goal-reachable">\${formatCurrency(goal.targetAmount, currency)}</strong>\` })\r
            : escapeHtml(status.text)\r
        }\r
      </div>\r
    </div>\r
    \${isPurchased ? \`\r
      <span class="goal-complete-badge goal-purchased-badge" aria-label="\${t('goal.purchasedBadge')}">\r
        🎉 \${t('goal.purchasedBadgeText')}\r
      </span>\r
    \` : isReachable ? renderStatusHint({ tone: 'success', icon: 'trophy', text: status.text }) : ''}\r
  </div>\r
\r
  \${!isPurchased ? \`\r
    <div>\r
      <div class="goal-progress-label">\r
        <span>\${t('goal.targetShort', { amount: formatCurrency(goal.targetAmount, currency) })}</span><span>\${pct}%</span>\r
      </div>\r
      <div class="progress-bar">\r
        <div class="progress-fill\${isReachable ? ' complete' : ''}" style="--target-width: \${pct}%;"\r
          role="progressbar" aria-valuenow="\${pct}" aria-valuemin="0" aria-valuemax="100"\r
          aria-label="\${t('goal.progressLabel', { name: escapeHtml(goal.name) })}"></div>\r
      </div>\r
    </div>\r
  \` : ''}\r
\r
  <footer class="card-footer">\r
    \${!isPurchased && isReachable ? \`\r
      <button class="btn btn-ghost card-footer__action goal-footer__buy" data-action="purchase" data-goal-id="\${goal.id}" type="button">\r
        \${icon('shopping-bag', { size: 18 })}<span>\${t('goal.buyWithAmount', { amount: formatCurrency(goal.targetAmount, currency) })}</span>\r
      </button>\r
    \` : ''}\r
    \${!isPurchased ? \`\r
      <button class="btn btn-ghost card-footer__action" data-action="edit" data-goal-id="\${goal.id}" type="button"\r
        aria-label="\${t(isReachable ? 'goal.adjustLabel' : 'goal.editLabel', { name: escapeHtml(goal.name) })}">\r
        \${icon('edit', { size: 18 })}<span>\${isReachable ? t('goal.adjust') : t('common.edit')}</span>\r
      </button>\r
    \` : ''}\r
    <button class="btn btn-ghost card-footer__action card-footer__action--danger" data-action="delete" data-goal-id="\${goal.id}" type="button"\r
      aria-label="\${t('goal.deleteLabel', { name: escapeHtml(goal.name) })}">\r
      \${icon('trash', { size: 18 })}<span>\${t('common.delete')}</span>\r
    </button>\r
  </footer>\r
</li>\r
`),T=99999,E=class{constructor(e){this.childId=e,this.child=null,this.goals=[],this._handlers=[]}_makeGoalCard(e,t){return({goal:n,currency:r=e})=>{let i=!!n.purchasedAt,a=!i&&t>=n.targetAmount,o=i?null:S(n,t,r),s=o?o.pct:100;return y(w.goalCard,{goal:n,currency:r,pct:s,isPurchased:i,isReachable:a,walletBalance:t,status:o})}}async render(){let{children:e,settings:t}=l();if(this.child=e.find(e=>e.id===this.childId),!this.child)return g();n(this.child.colorPaletteIndex);let r=t.currency??`€`;try{this.goals=await s.getGoals(this.childId)}catch(e){console.error(e),this.goals=[],this._loadFailed=!0}let i=this.child.balance,a=this.goals.filter(e=>!e.purchasedAt).sort((e,t)=>i/t.targetAmount-i/e.targetAmount),o=this.goals.filter(e=>!!e.purchasedAt),c=this._makeGoalCard(r,i);return y(w.main,{child:this.child,activeGoals:a,doneGoals:o,currency:r,goalCard:c})}mount(){let{settings:e}=l(),t=e.currency??`€`,n=document.getElementById(`current-balance`);n&&n.dataset.balance&&i(n,0,parseFloat(n.dataset.balance),t),this._loadFailed&&(this._loadFailed=!1,this._showLoadError());let r=document.querySelector(`.view-goals`);if(!r)return;let a=document.getElementById(`btn-new-goal`);if(a){let e=()=>this._createGoal();a.addEventListener(`click`,e),this._handlers.push({el:a,type:`click`,fn:e})}let o=e=>{let t=e.target.closest(`[data-action]`);if(!t)return;let{action:n,goalId:r}=t.dataset;n===`create`&&this._createGoal(),n===`edit`&&this._editGoal(r),n===`purchase`&&this._purchaseGoal(r),n===`delete`&&this._deleteGoal(r)};r.addEventListener(`click`,o),this._handlers.push({el:r,type:`click`,fn:o})}async _createGoal(){await C(this.childId)&&await this._refresh()}async _editGoal(e,t){let n=this.goals.find(t=>t.id===e);if(!n)return;let r=!n.purchasedAt&&this.child.balance>=n.targetAmount;await C(this.childId,n,{adjust:r,...t})&&await this._refresh()}async _purchaseGoal(n){let i=this.goals.find(e=>e.id===n);if(!i)return;let{settings:p}=l(),m=p.currency??`€`,g=a(this.child),y=o(g.availableBalance),x=y+o(g.remainingAdvance),S=g.advanceActive?0:g.fixedFee,C=e=>v(e.querySelector(`#goal-purchase-price`)?.value),w=new h({title:e(`goal.purchaseTitle`,{name:t(i.name)}),icon:`shopping-bag`,tone:`goal`,help:`goals`,sheet:!0,content:`
        <dl class="goal-purchase-planned">
          <dt>${e(`goal.plannedPrice`)}</dt>
          <dd>${r(i.targetAmount,m)}</dd>
        </dl>
        <div class="form-group form-group--primary">
          <label class="form-label" for="goal-purchase-price">${e(`goal.actualPrice`,{currency:t(m)})}</label>
          <div class="input-affix">
            <input class="form-input form-input--amount" id="goal-purchase-price" type="text" inputmode="decimal"
              enterkeyhint="done" aria-required="true" autocomplete="off" aria-describedby="goal-purchase-hint"
              value="${b(i.targetAmount)}">
            <span class="input-affix__unit" aria-hidden="true">${t(m)}</span>
          </div>
          <p class="form-hint" id="goal-purchase-hint" aria-live="polite"></p>
        </div>
        <div class="goal-purchase-shortfall" id="goal-purchase-shortfall" role="alert" hidden>
          <p>${e(`goal.notEnoughFunds`)}</p>
          ${g.allowAdvances&&g.advancesBlocked?`<p>${e(`finance.blockedByObligations`)}</p>`:``}
          <button type="button" class="btn btn-secondary btn-sm" data-value="adjust">
            ${u(`edit`,{size:16})} ${e(`goal.adjustGoal`)}
          </button>
        </div>`,actions:[{label:e(`common.cancel`),value:`cancel`,variant:`secondary`},{label:e(`goal.buy`),value:`buy`,variant:`primary`}],fields:{"goal-purchase-price":_({max:T,currency:m})},validate:(e,t)=>e!==`buy`||o(C(t.root).value)<=x,submit:(e,t)=>e===`buy`?s.updateGoal(i.id,{purchaseGoal:!0,purchasePrice:C(t.root).value}):void 0,errorMessage:t=>f(t,e(`goal.purchaseFailed`))}),E=w.open(),D=document.getElementById(`goal-purchase-price`).closest(`.modal`),O=D.querySelector(`#goal-purchase-hint`),k=D.querySelector(`#goal-purchase-shortfall`),A=D.querySelector(`.modal-actions [data-value="buy"]`),j=()=>{let{value:t,error:n,empty:i}=C(D),a=!i&&!n&&t>0&&t<=T,s=a?o(t):0,c=s<=x;if(k.hidden=!a||c,A.disabled=a&&!c,!a||!c){O.textContent=``;return}let l=Math.max(0,s-y)/100;O.innerHTML=l>0?e(S>0?`goal.purchaseAdvanceFee`:`goal.purchaseAdvance`,{amount:`<strong>${r(l,m)}</strong>`,fee:r(S,m)}):e(`goal.purchaseBalanceAfter`,{amount:`<strong>${r((y-s)/100,m)}</strong>`})};D.addEventListener(`input`,j),j();let M=await E;if(M===`adjust`){await this._editGoal(i.id,{targetAmount:C(D).value});return}if(M!==`buy`)return;let{child:N}=w.result;c({children:l().children.map(e=>e.id===this.childId?{...e,...N}:e)}),this.child={...this.child,...N},d.success(e(`goal.purchased`,{name:t(i.name)})),await this._refresh()}async _deleteGoal(n){let r=this.goals.find(e=>e.id===n);r&&await m(e(`goal.deleteTitle`),e(`goal.deleteMessage`,{name:t(r.name)}))&&await this._doDelete(r)}async _doDelete(t){try{await s.deleteGoal(t.id),d.success(e(`goal.deleted`)),await this._refresh()}catch(n){console.error(n),d.error(f(n,e(`goal.deleteFailed`)),{action:{label:e(`common.retry`),onClick:()=>this._doDelete(t)}})}}async _refresh(){try{this.goals=await s.getGoals(this.childId)}catch(e){console.error(e),this._showLoadError();return}let{settings:e,children:t}=l();this.child=t.find(e=>e.id===this.childId)||this.child;let n=e.currency??`€`,r=this.child.balance,i=this.goals.filter(e=>!e.purchasedAt).sort((e,t)=>r/t.targetAmount-r/e.targetAmount),a=this.goals.filter(e=>!!e.purchasedAt),o=this._makeGoalCard(n,r),c=document.querySelector(`.view-goals`);c&&await p(()=>{this._handlers.forEach(({el:e,type:t,fn:n})=>e.removeEventListener(t,n)),this._handlers=[],c.outerHTML=y(w.main,{child:this.child,activeGoals:i,doneGoals:a,currency:n,goalCard:o}),this.mount()},()=>[`#btn-new-goal`])}_showLoadError(){d.error(e(`errors.loadFailed`),{action:{label:e(`common.retry`),onClick:()=>this._refresh()}})}unmount(){this._handlers.forEach(({el:e,type:t,fn:n})=>e.removeEventListener(t,n)),this._handlers=[]}};export{E as default};