import{a as e,b as t,s as n}from"./utils-Iz2pwnxX.js";import{c as r,m as i}from"./finance-HCsepqwF.js";function a(e,a,o=e.openObligations??[]){let s=r(e),c=o.filter(e=>!e.completedAt&&e.openAmount>0).reduce((e,t)=>e+i(t.openAmount),0)/100;return[s.advanceActive&&t(`wallet.chipAdvance`,{amount:n(s.totalDebt,a)}),c>0&&t(`wallet.chipObligations`,{amount:n(c,a)})].filter(Boolean)}function o(n){return n.length===0?``:`
    <ul class="hero-status-chips" aria-label="${e(t(`wallet.chipsLabel`))}">
      ${n.map(t=>`<li class="hero-status-chip">${e(t)}</li>`).join(``)}
    </ul>`}export{o as n,a as t};