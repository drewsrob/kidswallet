import{S as e,_ as t,a as n}from"./utils-DLAqyv1s.js";import{n as r}from"./icons-BrCp99g8.js";import{s as i}from"./index-DOuu1xvf.js";import{t as a}from"./aboutSubpage-BTdrCUiE.js";var o={reviewedVersion:`0.10.0`,reviewedDate:`2026-12-01`},s=[`noAccounts`,`noAds`,`noTracking`,`localStorage`],c=[`local`,`noTracking`,`noTransfer`,`backup`,`web`,`changes`],l=e=>e.split(`
`).map(e=>`<p>${n(e)}</p>`).join(``);function u(){let t=[i?.url&&{href:i.url,label:e(`privacy.contact.repository`),external:!0},i?.email&&{href:`mailto:${i.email}`,label:i.email,external:!0}].filter(Boolean),a=t.length?`<div class="about-links-list privacy-contact-links">${t.map(e=>`<a class="about-link" href="${n(e.href)}" target="_blank" rel="noopener noreferrer">
        <span>${n(e.label)}</span>
        <span class="about-link-icon" aria-hidden="true">${r(`external-link`,{size:20})}</span>
      </a>`).join(``)}</div>`:``;return`<article class="card about-prose">
      <h2>${n(e(`privacy.contact.title`))}</h2>
      ${l(e(t.length?`privacy.contact.text`:`privacy.contact.unavailable`))}
      ${a}
    </article>`}var d=class{async render(){let i=s.map(t=>`<li>${r(`check`,{size:18,className:`privacy-summary__icon`})}
        <span>${n(e(`privacy.summary.${t}`))}</span></li>`).join(``),d=c.map(t=>`<article class="card about-prose">
        <h2>${n(e(`privacy.${t}.title`))}</h2>
        ${l(e(`privacy.${t}.text`))}
      </article>`).join(``),f=new Intl.DateTimeFormat(t(),{dateStyle:`long`,timeZone:`UTC`}).format(new Date(`${o.reviewedDate}T00:00:00Z`));return a({id:`privacy`,title:e(`about.privacy`),icon:`shield`,content:`<div class="card about-prose">
          <p>${n(e(`privacy.intro`))}</p>
          <ul class="privacy-summary" aria-label="${n(e(`privacy.summary.label`))}">${i}</ul>
        </div>
        ${d}
        ${u()}
        <p class="about-muted">${n(e(`privacy.asOf`,{version:o.reviewedVersion}))}<br>
          <time datetime="${n(o.reviewedDate)}">${n(f)}</time></p>`})}};export{d as default};