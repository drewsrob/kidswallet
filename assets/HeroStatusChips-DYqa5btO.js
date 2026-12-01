import{A as e,_ as t,h as n}from"./icons-D32xsj8L.js";import{c as r,m as i}from"./finance-cZoqCSRs.js";function a(n,a,o=n.openObligations??[]){let s=r(n),c=o.filter(e=>!e.completedAt&&e.openAmount>0).reduce((e,t)=>e+i(t.openAmount),0)/100;return[s.advanceActive&&e(`wallet.chipAdvance`,{amount:t(s.totalDebt,a)}),c>0&&e(`wallet.chipObligations`,{amount:t(c,a)})].filter(Boolean)}function o(t){return t.length===0?``:`
    <ul class="hero-status-chips" aria-label="${n(e(`wallet.chipsLabel`))}">
      ${t.map(e=>`<li class="hero-status-chip">${n(e)}</li>`).join(``)}
    </ul>`}export{o as n,a as t};