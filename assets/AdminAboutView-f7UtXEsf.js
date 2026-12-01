import{a as e,b as t}from"./utils-Iz2pwnxX.js";import{t as n}from"./security-CgASLs4l.js";import{n as r}from"./icons-ClG39VsV.js";import{c as i,l as a}from"./index-DR8CXsaz.js";import{n as o,t as s}from"./template-BM7iZjMb.js";/* empty css                   */import"./BackupService-qTCabasl.js";var c=s(`<!-- @block: layout -->\r
<section class="view-admin-about view-section" aria-labelledby="about-title">\r
  <header class="section-header section-header--h1">\r
    <div class="section-header__row">\r
      <h1 class="section-header__title" id="about-title">\r
        \${icon('info', { size: 24, className: 'inline-icon' })}<span>\${t('about.title')}</span>\r
      </h1>\r
    </div>\r
  </header>\r
\r
  <div class="about-container">\r
    <!-- Hauptinhalt -->\r
    <div class="about-content">\r
      <!-- App-Präsentation -->\r
      <div class="card about-hero">\r
        <div class="about-logo">\r
          \${icon('finney-kids', { size: 48 })}\r
        </div>\r
        <h2 class="about-app-name">\${t('common.appName')}</h2>\r
        <p class="about-tagline">\${t('common.appDescription')}</p>\r
        \${isPreRelease ? \`<p class="about-stage">\${escapeHtml(t('about.preRelease', { version }))}</p>\` : ''}\r
      </div>\r
\r
      <!-- Beschreibung -->\r
      <div class="card">\r
        <div class="about-description">\r
          \${t('about.description').split(/\\n+/).map(line => \`<p>\${escapeHtml(line)}</p>\`).join('')}\r
        </div>\r
      </div>\r
\r
      <!-- Versionsinformationen -->\r
      <div class="card">\r
        <div class="about-info-section">\r
          <h3 class="about-section-title">\${t('about.technicalInfo')}</h3>\r
          <dl class="about-info-list">\r
            <div class="about-info-item">\r
              <dt class="about-info-label">\${t('about.version')}</dt>\r
              <dd class="about-info-value">\${version}</dd>\r
            </div>\r
            \${build ? \`\r
            <div class="about-info-item">\r
              <dt class="about-info-label">\${t('about.build')}</dt>\r
              <dd class="about-info-value">\${build}</dd>\r
            </div>\r
            \` : ''}\r
            <div class="about-info-item">\r
              <dt class="about-info-label">\${t('about.dataFormatVersion')}</dt>\r
              <dd class="about-info-value">\${dataFormatVersion}</dd>\r
            </div>\r
          </dl>\r
        </div>\r
      </div>\r
\r
      <!-- Weiterführende Links -->\r
      <div class="card">\r
        <div class="about-links-section">\r
          <h3 class="about-section-title">\${t('about.moreInfo')}</h3>\r
          <nav class="about-links-list" aria-label="\${t('about.moreInfo')}">\r
            <a href="#/admin/about/release-notes" class="about-link">\r
              <span>\${t('about.releaseNotes')}</span>\r
              <span class="about-link-icon" aria-hidden="true">\${icon('arrow-right', { size: 20 })}</span>\r
            </a>\r
            <a href="#/admin/about/privacy" class="about-link">\r
              <span>\${t('about.privacy')}</span>\r
              <span class="about-link-icon" aria-hidden="true">\${icon('arrow-right', { size: 20 })}</span>\r
            </a>\r
            <a href="#/admin/about/licenses" class="about-link">\r
              <span>\${t('about.licenses')}</span>\r
              <span class="about-link-icon" aria-hidden="true">\${icon('arrow-right', { size: 20 })}</span>\r
            </a>\r
          </nav>\r
        </div>\r
      </div>\r
    </div>\r
  </div>\r
</section>\r
`),l=class{async render(){return n()?o(c.layout,{icon:r,t,escapeHtml:e,version:i,build:`38`,isPreRelease:a,dataFormatVersion:2}):(location.hash=`#/admin`,`<div></div>`)}};export{l as default};