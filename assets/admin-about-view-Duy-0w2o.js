import{E as e,_ as t,a as n}from"./utils-lCljdCG7.js";import{i as r,m as i,r as a}from"./empty-state-2ip7hP9t.js";import{t as o}from"./security-DEYrP1tf.js";import{n as s,r as c}from"./appMetadata-DraXs8ki.js";/* empty css                    */import"./BackupService-pYVER6-x.js";var l=a(`<!-- @block: layout -->\r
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
          \${brandIcon}\r
        </div>\r
        <h2 class="about-app-name">\${t('common.appName')}</h2>\r
        <p class="about-tagline">\${t('common.appDescription')}</p>\r
        \${stageNote ? \`<p class="about-stage">\${escapeHtml(stageNote)}</p>\` : ''}\r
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
`),u={"initial-development":`about.preRelease`,prerelease:`about.testBuild`},d=class{async render(){return o()?r(l.layout,{icon:i,brandIcon:t({size:64,attrs:`aria-hidden="true" focusable="false"`}),t:e,escapeHtml:n,version:s,build:`82`,stageNote:u[c]?e(u[c],{version:s}):``,dataFormatVersion:2}):(location.hash=`#/admin`,`<div></div>`)}};export{d as default};