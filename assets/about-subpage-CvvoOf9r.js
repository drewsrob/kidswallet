import{i as e,r as t}from"./empty-state-CFoMAgZk.js";/* empty css                    */var n=t(`<!-- @block: subpage -->\r
<section class="about-subpage view-section" aria-labelledby="\${id}-title">\r
  <header class="section-header section-header--h1">\r
    <div class="section-header__row">\r
      <h1 class="section-header__title" id="\${id}-title">\r
        \${icon(titleIcon, { size: 24, className: 'inline-icon' })}\r
        <span>\${escapeHtml(title)}</span>\r
      </h1>\r
    </div>\r
  </header>\r
  \${content}\r
</section>\r
`);function r({id:t,title:r,icon:i=`info`,content:a}){return e(n.subpage,{id:t,title:r,titleIcon:i,content:a})}export{r as t};