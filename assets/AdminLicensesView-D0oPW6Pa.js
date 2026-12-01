import{S as e,a as t}from"./utils-DIXslHkT.js";import{n}from"./icons-DYfqzC2T.js";import{t as r}from"./aboutSubpage-6n1I-93l.js";var i=[{name:`@capacitor/android`,version:`8.3.0`,license:`MIT`,scope:`runtime`},{name:`@capacitor/app`,version:`8.1.2`,license:`MIT`,scope:`runtime`},{name:`@capacitor/cli`,version:`8.3.0`,license:`MIT`,scope:`runtime`},{name:`@capacitor/core`,version:`8.3.0`,license:`MIT`,scope:`runtime`},{name:`@capacitor/filesystem`,version:`8.1.5`,license:`MIT`,scope:`runtime`},{name:`@capacitor/share`,version:`8.0.3`,license:`MIT`,scope:`runtime`},{name:`compression`,version:`1.8.1`,license:`MIT`,scope:`runtime`},{name:`concurrently`,version:`9.2.1`,license:`MIT`,scope:`development`},{name:`cross-env`,version:`10.1.0`,license:`MIT`,scope:`development`},{name:`express`,version:`4.22.1`,license:`MIT`,scope:`runtime`},{name:`i18next`,version:`27.2.9`,license:`MIT`,scope:`runtime`},{name:`sharp`,version:`0.34.5`,license:`Apache-2.0`,scope:`runtime`},{name:`vite`,version:`8.0.3`,license:`MIT`,scope:`development`},{name:`vite-plugin-pwa`,version:`2.0.0`,license:`MIT`,scope:`development`}],a=[{id:`capacitor`,name:`Capacitor`,pkg:`@capacitor/core`},{id:`i18next`,name:`i18next`,pkg:`i18next`},{id:`pwa`,name:`Vite PWA`,pkg:`vite-plugin-pwa`},{id:`vite`,name:`Vite`,pkg:`vite`}],o={MIT:`mit`,"Apache-2.0":`apache`,ISC:`isc`,"BSD-2-Clause":`bsd`,"BSD-3-Clause":`bsd`,"0BSD":`bsd`},s=0;function c(n){let r=n??e(`licenses.unknown`),i=`license-explain-${++s}`,a=o[n]??(n?`other`:`unknown`);return{button:`<button type="button" class="license-type" aria-expanded="false" aria-controls="${i}"
        title="${t(e(`licenses.explainHint`))}">${t(r)}</button>`,explanation:`<p class="license-explain" id="${i}" hidden>${t(e(`licenses.types.${a}`))}</p>`}}function l(n){return`<ul class="license-list">${n.map(n=>{let r=c(n.license);return`<li class="license-item">
      <div class="license-row">
        <span class="license-info">
          <span class="license-name">${t(n.name)}</span>
          <span class="license-version">${t(e(`licenses.version`,{version:n.version}))}</span>
        </span>
        ${r.button}
      </div>
      ${r.explanation}
    </li>`}).join(``)}</ul>`}function u(){let n=a.map(e=>({...e,entry:i.find(t=>t.name===e.pkg)})).filter(e=>e.entry).map(({id:n,name:r,entry:i})=>{let a=c(i.license);return`<li class="license-item">
        <div class="license-row">
          <span class="license-info">
            <span class="license-name">${t(r)}</span>
            <span class="license-purpose">${t(e(`licenses.key.${n}`))}</span>
          </span>
          ${a.button}
        </div>
        ${a.explanation}
      </li>`}).join(``);return n?`<article class="card about-prose">
      <h2>${t(e(`licenses.key.title`))}</h2>
      <ul class="license-list">${n}</ul>
    </article>`:``}function d(){let r=i.filter(e=>e.scope===`runtime`),a=i.filter(e=>e.scope===`development`);return i.length?`<details class="card license-details">
      <summary class="license-summary">
        <span class="license-summary__label">
          <span class="license-summary__show">${t(e(`licenses.showAll`))}</span>
          <span class="license-summary__hide">${t(e(`licenses.hideAll`))}</span>
          <span class="about-muted">${t(e(`licenses.count`,{count:i.length}))}</span>
        </span>
        ${n(`chevron-down`,{size:20,className:`license-summary__icon`})}
      </summary>
      <div class="license-details__body about-prose">
        ${r.length?`<section>
          <h2>${t(e(`licenses.runtime.title`))}</h2>
          <p class="about-muted">${t(e(`licenses.runtime.text`))}</p>
          ${l(r)}
        </section>`:``}
        ${a.length?`<details class="license-dev">
          <summary class="license-summary license-summary--minor">
            <span>${t(e(`licenses.development.title`))}
              <span class="about-muted">(${a.length})</span></span>
            ${n(`chevron-down`,{size:18,className:`license-summary__icon`})}
          </summary>
          <p class="about-muted">${t(e(`licenses.development.text`))}</p>
          ${l(a)}
        </details>`:``}
      </div>
    </details>`:``}var f=class{async render(){return s=0,r({id:`licenses`,title:e(`licenses.title`),content:`<div class="card about-prose">${e(`licenses.intro`).split(`
`).map(e=>`<p>${t(e)}</p>`).join(``)}</div>
        ${u()}
        ${d()}
        <p class="license-thanks">${n(`heart`,{size:18,className:`license-thanks__icon`})}
          <span>${t(e(`licenses.thanks`))}</span></p>`})}mount(){document.getElementById(`licenses-title`)?.closest(`section`)?.addEventListener(`click`,e=>{let t=e.target.closest(`.license-type`);if(!t)return;let n=document.getElementById(t.getAttribute(`aria-controls`)),r=t.getAttribute(`aria-expanded`)!==`true`;t.setAttribute(`aria-expanded`,String(r)),n&&(n.hidden=!r)})}};export{f as default};