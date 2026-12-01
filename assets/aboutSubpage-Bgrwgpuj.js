import{a as e}from"./utils-Iz2pwnxX.js";import{n as t}from"./icons-ClG39VsV.js";/* empty css                   */function n({id:n,title:r,icon:i=`info`,content:a}){return`<section class="about-subpage view-section" aria-labelledby="${n}-title">
    <header class="section-header section-header--h1">
      <div class="section-header__row">
        <h1 class="section-header__title" id="${n}-title">
          ${t(i,{size:24,className:`inline-icon`})}
          <span>${e(r)}</span>
        </h1>
      </div>
    </header>
    ${a}
  </section>`}export{n as t};