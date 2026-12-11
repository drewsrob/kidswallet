import{j as e,s as t}from"./utils-BdM5uGp3.js";import{c as n,m as r}from"./finance-0tQ6GHoy.js";import{i,r as a}from"./empty-state-BtRdcztD.js";var o=a(`<!-- @block: chips -->\r
<ul class="hero-status-chips" aria-label="\${escapeHtml(t('wallet.chipsLabel'))}">\r
  \${chips.map(text => \`<li class="hero-status-chip">\${escapeHtml(text)}</li>\`).join('')}\r
</ul>\r
`);function s(i,a,o=i.openObligations??[]){let s=n(i),c=o.filter(e=>!e.completedAt&&e.openAmount>0).reduce((e,t)=>e+r(t.openAmount),0)/100;return[s.advanceActive&&e(`wallet.chipAdvance`,{amount:t(s.totalDebt,a)}),c>0&&e(`wallet.chipObligations`,{amount:t(c,a)})].filter(Boolean)}function c(e){return e.length===0?``:i(o.chips,{chips:e})}export{c as n,s as t};