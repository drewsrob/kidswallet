import{E as e,b as t}from"./utils-lCljdCG7.js";import{i as n,r}from"./empty-state-2ip7hP9t.js";import{t as i}from"./appMetadata-DraXs8ki.js";import{t as a}from"./about-subpage-zJM0CjBm.js";var o={reviewedVersion:`0.8.0`,reviewedDate:`2026-12-01`},s=r(`<!-- @block: content -->\r
<div class="card about-prose">\r
  <p>\${escapeHtml(t('privacy.intro'))}</p>\r
  <ul class="privacy-summary" aria-label="\${escapeHtml(t('privacy.summary.label'))}">\${summaryKeys.map(key => \`<li>\${icon('check', { size: 18, className: 'privacy-summary__icon' })}\r
      <span>\${escapeHtml(t(\`privacy.summary.\${key}\`))}</span></li>\`).join('')}</ul>\r
</div>\r
\${sectionKeys.map(key => \`<article class="card about-prose">\r
    <h2>\${escapeHtml(t(\`privacy.\${key}.title\`))}</h2>\r
    \${paragraphs(t(\`privacy.\${key}.text\`))}\r
  </article>\`).join('')}\r
\${contact}\r
<p class="about-muted">\${escapeHtml(t('privacy.asOf', { version: reviewedVersion }))}<br>\r
  <time datetime="\${escapeHtml(reviewedDate)}">\${escapeHtml(reviewed)}</time></p>\r
\r
<!-- @block: paragraphs -->\r
\${text.split('\\n').map(p => \`<p>\${escapeHtml(p)}</p>\`).join('')}\r
\r
<!-- @block: contact -->\r
<article class="card about-prose">\r
  <h2>\${escapeHtml(t('privacy.contact.title'))}</h2>\r
  \${paragraphs(t(links.length ? 'privacy.contact.text' : 'privacy.contact.unavailable'))}\r
  \${links.length ? \`<div class="about-links-list privacy-contact-links">\${links.map(link => \`<a class="about-link" href="\${escapeHtml(link.href)}" target="_blank" rel="noopener noreferrer">\r
      <span>\${escapeHtml(link.label)}</span>\r
      <span class="about-link-icon" aria-hidden="true">\${icon('external-link', { size: 20 })}</span>\r
    </a>\`).join('')}</div>\` : ''}\r
</article>\r
`),c=[`noAccounts`,`noAds`,`noTracking`,`localStorage`],l=[`local`,`noTracking`,`noTransfer`,`backup`,`web`,`changes`],u=e=>n(s.paragraphs,{text:e});function d(){let t=[i?.url&&{href:i.url,label:e(`privacy.contact.repository`),external:!0},i?.email&&{href:`mailto:${i.email}`,label:i.email,external:!0}].filter(Boolean);return n(s.contact,{links:t,paragraphs:u})}var f=class{async render(){let r=new Intl.DateTimeFormat(t(),{dateStyle:`long`,timeZone:`UTC`}).format(new Date(`${o.reviewedDate}T00:00:00Z`));return a({id:`privacy`,title:e(`about.privacy`),icon:`shield`,content:n(s.content,{summaryKeys:c,sectionKeys:l,paragraphs:u,contact:d(),reviewedVersion:o.reviewedVersion,reviewedDate:o.reviewedDate,reviewed:r})})}};export{f as default};