import{S as e,a as t,s as n}from"./utils-DIXslHkT.js";import{c as r,m as i}from"./finance-HCsepqwF.js";function a(t,a,o=t.openObligations??[]){let s=r(t),c=o.filter(e=>!e.completedAt&&e.openAmount>0).reduce((e,t)=>e+i(t.openAmount),0)/100;return[s.advanceActive&&e(`wallet.chipAdvance`,{amount:n(s.totalDebt,a)}),c>0&&e(`wallet.chipObligations`,{amount:n(c,a)})].filter(Boolean)}function o(n){return n.length===0?``:`
    <ul class="hero-status-chips" aria-label="${t(e(`wallet.chipsLabel`))}">
      ${n.map(e=>`<li class="hero-status-chip">${t(e)}</li>`).join(``)}
    </ul>`}export{o as n,a as t};