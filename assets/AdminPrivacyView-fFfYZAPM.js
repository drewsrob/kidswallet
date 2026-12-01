import{a as e,b as t,h as n}from"./utils-Iz2pwnxX.js";import{n as r}from"./icons-ClG39VsV.js";import{s as i}from"./index-DR8CXsaz.js";import{t as a}from"./aboutSubpage-Bgrwgpuj.js";var o={reviewedVersion:`0.10.0`,reviewedDate:`2026-12-01`},s=[`noAccounts`,`noAds`,`noTracking`,`localStorage`],c=[`local`,`noTracking`,`noTransfer`,`backup`,`web`,`changes`],l=t=>t.split(`
`).map(t=>`<p>${e(t)}</p>`).join(``);function u(){let n=[i?.url&&{href:i.url,label:t(`privacy.contact.repository`),external:!0},i?.email&&{href:`mailto:${i.email}`,label:i.email,external:!0}].filter(Boolean),a=n.length?`<div class="about-links-list privacy-contact-links">${n.map(t=>`<a class="about-link" href="${e(t.href)}" target="_blank" rel="noopener noreferrer">
        <span>${e(t.label)}</span>
        <span class="about-link-icon" aria-hidden="true">${r(`external-link`,{size:20})}</span>
      </a>`).join(``)}</div>`:``;return`<article class="card about-prose">
      <h2>${e(t(`privacy.contact.title`))}</h2>
      ${l(t(n.length?`privacy.contact.text`:`privacy.contact.unavailable`))}
      ${a}
    </article>`}var d=class{async render(){let i=s.map(n=>`<li>${r(`check`,{size:18,className:`privacy-summary__icon`})}
        <span>${e(t(`privacy.summary.${n}`))}</span></li>`).join(``),d=c.map(n=>`<article class="card about-prose">
        <h2>${e(t(`privacy.${n}.title`))}</h2>
        ${l(t(`privacy.${n}.text`))}
      </article>`).join(``),f=new Intl.DateTimeFormat(n(),{dateStyle:`long`,timeZone:`UTC`}).format(new Date(`${o.reviewedDate}T00:00:00Z`));return a({id:`privacy`,title:t(`about.privacy`),icon:`shield`,content:`<div class="card about-prose">
          <p>${e(t(`privacy.intro`))}</p>
          <ul class="privacy-summary" aria-label="${e(t(`privacy.summary.label`))}">${i}</ul>
        </div>
        ${d}
        ${u()}
        <p class="about-muted">${e(t(`privacy.asOf`,{version:o.reviewedVersion}))}<br>
          <time datetime="${e(o.reviewedDate)}">${e(f)}</time></p>`})}};export{d as default};