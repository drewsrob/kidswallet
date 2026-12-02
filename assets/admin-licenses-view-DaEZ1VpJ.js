import{E as e}from"./utils-lCljdCG7.js";import{i as t,r as n}from"./empty-state-2ip7hP9t.js";import{t as r}from"./about-subpage-zJM0CjBm.js";var i=[{name:`@capacitor/android`,version:`8.3.0`,license:`MIT`,scope:`runtime`},{name:`@capacitor/app`,version:`8.1.2`,license:`MIT`,scope:`runtime`},{name:`@capacitor/cli`,version:`8.3.0`,license:`MIT`,scope:`runtime`},{name:`@capacitor/core`,version:`8.3.0`,license:`MIT`,scope:`runtime`},{name:`@capacitor/filesystem`,version:`8.1.5`,license:`MIT`,scope:`runtime`},{name:`@capacitor/share`,version:`8.0.3`,license:`MIT`,scope:`runtime`},{name:`@types/node`,version:`22.20.7`,license:`MIT`,scope:`development`},{name:`compression`,version:`1.8.1`,license:`MIT`,scope:`runtime`},{name:`concurrently`,version:`9.2.1`,license:`MIT`,scope:`development`},{name:`cross-env`,version:`10.1.0`,license:`MIT`,scope:`development`},{name:`express`,version:`4.22.1`,license:`MIT`,scope:`runtime`},{name:`i18next`,version:`27.2.9`,license:`MIT`,scope:`runtime`},{name:`sharp`,version:`0.34.5`,license:`Apache-2.0`,scope:`runtime`},{name:`typescript`,version:`7.0.2`,license:`Apache-2.0`,scope:`development`},{name:`vite`,version:`8.0.3`,license:`MIT`,scope:`development`},{name:`vite-plugin-pwa`,version:`2.0.0`,license:`MIT`,scope:`development`}],a=n(`<!-- @block: content -->\r
<div class="card about-prose">\${t('licenses.intro').split('\\n').map(p => \`<p>\${escapeHtml(p)}</p>\`).join('')}</div>\r
\${keyComponents}\r
\${fullList}\r
<p class="license-thanks">\${icon('heart', { size: 18, className: 'license-thanks__icon' })}\r
  <span>\${escapeHtml(t('licenses.thanks'))}</span></p>\r
\r
<!-- @block: badgeButton -->\r
<button type="button" class="license-type" aria-expanded="false" aria-controls="\${id}"\r
  title="\${escapeHtml(t('licenses.explainHint'))}">\${escapeHtml(label)}</button>\r
\r
<!-- @block: badgeExplanation -->\r
<p class="license-explain" id="\${id}" hidden>\${escapeHtml(t(\`licenses.types.\${type}\`))}</p>\r
\r
<!-- @block: licenseItem -->\r
<li class="license-item">\r
  <div class="license-row">\r
    <span class="license-info">\r
      <span class="license-name">\${escapeHtml(name)}</span>\r
      <span class="\${detailClass}">\${escapeHtml(detail)}</span>\r
    </span>\r
    \${badge.button}\r
  </div>\r
  \${badge.explanation}\r
</li>\r
\r
<!-- @block: licenseList -->\r
<ul class="license-list">\${items}</ul>\r
\r
<!-- @block: keyComponents -->\r
<article class="card about-prose">\r
  <h2>\${escapeHtml(t('licenses.key.title'))}</h2>\r
  <ul class="license-list">\${items}</ul>\r
</article>\r
\r
<!-- @block: fullList -->\r
<details class="card license-details">\r
  <summary class="license-summary">\r
    <span class="license-summary__label">\r
      <span class="license-summary__show">\${escapeHtml(t('licenses.showAll'))}</span>\r
      <span class="license-summary__hide">\${escapeHtml(t('licenses.hideAll'))}</span>\r
      <span class="about-muted">\${escapeHtml(t('licenses.count', { count }))}</span>\r
    </span>\r
    \${icon('chevron-down', { size: 20, className: 'license-summary__icon' })}\r
  </summary>\r
  <div class="license-details__body about-prose">\r
    \${runtimeList ? \`<section>\r
      <h2>\${escapeHtml(t('licenses.runtime.title'))}</h2>\r
      <p class="about-muted">\${escapeHtml(t('licenses.runtime.text'))}</p>\r
      \${runtimeList}\r
    </section>\` : ''}\r
    \${developmentList ? \`<details class="license-dev">\r
      <summary class="license-summary license-summary--minor">\r
        <span>\${escapeHtml(t('licenses.development.title'))}\r
          <span class="about-muted">(\${developmentCount})</span></span>\r
        \${icon('chevron-down', { size: 18, className: 'license-summary__icon' })}\r
      </summary>\r
      <p class="about-muted">\${escapeHtml(t('licenses.development.text'))}</p>\r
      \${developmentList}\r
    </details>\` : ''}\r
  </div>\r
</details>\r
`),o=[{id:`capacitor`,name:`Capacitor`,pkg:`@capacitor/core`},{id:`i18next`,name:`i18next`,pkg:`i18next`},{id:`pwa`,name:`Vite PWA`,pkg:`vite-plugin-pwa`},{id:`vite`,name:`Vite`,pkg:`vite`}],s={MIT:`mit`,"Apache-2.0":`apache`,ISC:`isc`,"BSD-2-Clause":`bsd`,"BSD-3-Clause":`bsd`,"0BSD":`bsd`},c=0;function l(n){let r=n??e(`licenses.unknown`),i=`license-explain-${++c}`,o=s[n]??(n?`other`:`unknown`);return{button:t(a.badgeButton,{id:i,label:r}),explanation:t(a.badgeExplanation,{id:i,type:o})}}function u(e,n,r,i){return t(a.licenseItem,{name:e,detailClass:n,detail:r,badge:l(i)})}function d(n){let r=n.map(t=>u(t.name,`license-version`,e(`licenses.version`,{version:t.version}),t.license)).join(``);return t(a.licenseList,{items:r})}function f(){let n=o.map(e=>({...e,entry:i.find(t=>t.name===e.pkg)})).filter(e=>!!e.entry).map(({id:t,name:n,entry:r})=>u(n,`license-purpose`,e(`licenses.key.${t}`),r.license)).join(``);return n?t(a.keyComponents,{items:n}):``}function p(){let e=i.filter(e=>e.scope===`runtime`),n=i.filter(e=>e.scope===`development`);return i.length?t(a.fullList,{count:i.length,runtimeList:e.length?d(e):``,developmentList:n.length?d(n):``,developmentCount:n.length}):``}var m=class{async render(){return c=0,r({id:`licenses`,title:e(`licenses.title`),content:t(a.content,{keyComponents:f(),fullList:p()})})}mount(){document.getElementById(`licenses-title`)?.closest(`section`)?.addEventListener(`click`,e=>{let t=e.target.closest(`.license-type`);if(!t)return;let n=document.getElementById(t.getAttribute(`aria-controls`)),r=t.getAttribute(`aria-expanded`)!==`true`;t.setAttribute(`aria-expanded`,String(r)),n&&(n.hidden=!r)})}};export{m as default};