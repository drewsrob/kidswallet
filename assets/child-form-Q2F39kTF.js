import{E as e,a as t,s as n}from"./utils-lCljdCG7.js";import{t as r}from"./api-local-Cu5q2K-X.js";import"./api-BlGNJYRB.js";import{n as i,t as a}from"./state-BfvwiNnZ.js";import{f as o,i as s,p as c,r as l}from"./empty-state-2ip7hP9t.js";import{n as u}from"./toast-Dozq4qMU.js";import{t as d}from"./modal-BC33II4Q.js";import{t as f}from"./errors-CS1dyM4c.js";import{a as p}from"./index-BnDBRxD_.js";var m=l(`<!-- @block: childForm -->\r
<div class="form-group">\r
  <label class="form-label" for="child-name">\${t('child.nameLabel')}</label>\r
  <input class="form-input" id="child-name" type="text"\r
    value="\${escapeHtml(existing?.name ?? '')}"\r
    placeholder="\${t('child.namePlaceholder')}" maxlength="50" autocomplete="off" aria-required="true">\r
</div>\r
\r
\${!isEdit ? \`\r
  <div class="form-group">\r
    <label class="form-label" for="child-balance">\${t('child.startBalanceLabel', { currency })}</label>\r
    <input class="form-input" id="child-balance" type="number" inputmode="decimal"\r
      min="0" max="99999" step="0.01" value="0" placeholder="0.00">\r
    <span class="form-hint" id="child-balance-hint">\${t('child.startBalanceHint')}</span>\r
  </div>\r
\` : ''}\r
\r
<div class="form-group">\r
  <p class="form-label">\${t('child.avatarLabel')}</p>\r
  \${renderAvatarPicker(selectedAvatar, 'modal-avatar-picker')}\r
</div>\r
\r
<div class="form-group">\r
  <p class="form-label">\${t('child.colorLabel')}</p>\r
  \${renderColorPicker(selectedPalette, 'modal-color-picker')}\r
</div>\r
\r
\${!isEdit ? allowanceFields() : ''}\r
\r
<!-- @block: allowanceFields -->\r
<hr class="form-divider">\r
<p class="form-section-title">\r
  \${icon('coin', { size: 16, className: 'inline-icon' })}\r
  \${t('child.allowanceSetup')} <span class="form-hint">(\${t('common.optional')})</span>\r
</p>\r
\r
<div class="allowance-inline-row">\r
  <div class="form-group">\r
    <label class="form-label" for="inline-allowance-amount">\${t('transaction.amountLabel', { currency })}</label>\r
    <input class="form-input" id="inline-allowance-amount"\r
      type="number" inputmode="decimal" min="0" max="9999.99" step="0.01" placeholder="\${t('child.allowanceAmountPlaceholder')}">\r
  </div>\r
\r
  <div class="form-group">\r
    <label class="form-label" for="inline-allowance-day">\${t('allowance.weekdayLabel')}</label>\r
    <select class="form-select" id="inline-allowance-day">\r
      \${DAY_NAMES.map((name, idx) => \`\r
        <option value="\${idx}" \${idx === 6 ? 'selected' : ''}>\${name}</option>\r
      \`).join('')}\r
    </select>\r
  </div>\r
</div>\r
\r
<span class="form-hint">\r
  \${t('child.allowanceEmptyHint')}\r
</span>\r
`);async function h(l=null){let h=!!l,{children:g,settings:_}=a(),v=_.currency??`€`,y=h?g.find(e=>e.id===l):null,b=y?.avatar??`star`,x=y?.colorPaletteIndex??0,S=s(m.childForm,{existing:y,currency:v,selectedAvatar:b,selectedPalette:x,isEdit:h,allowanceFields:()=>s(m.allowanceFields,{currency:v})}),C=()=>{},w=()=>{},T=(e,t)=>parseFloat(e.querySelector(`#${t}`)?.value??``),E=new d({title:h?e(`child.titleEdit`,{name:t(y.name)}):e(`child.titleCreate`),subtitle:e(h?`child.subtitleEdit`:`child.subtitleCreate`),icon:`user`,help:`children`,sheet:!0,content:S,actions:[{label:e(`common.cancel`),value:`cancel`,variant:`secondary`},{label:e(h?`common.save`:`common.create`),value:`submit`,variant:`primary`,pin:!0}],validate:(t,r)=>{let i=!0;if(r.root.querySelector(`#child-name`)?.value?.trim()||(r.fieldError(`child-name`,e(`validation.nameRequired`)),i=!1),!h){let t=T(r.root,`child-balance`);t<0?(r.fieldError(`child-balance`,e(`validation.amountNotNegative`)),i=!1):t>99999&&(r.fieldError(`child-balance`,e(`validation.amountMax`,{max:n(99999,v)})),i=!1);let a=T(r.root,`inline-allowance-amount`);a<0?(r.fieldError(`inline-allowance-amount`,e(`validation.amountNotNegative`)),i=!1):a>9999.99&&(r.fieldError(`inline-allowance-amount`,e(`validation.amountMax`,{max:n(9999.99,v)})),i=!1)}return i},submit:async(t,n)=>{if(!await p(e(h?`pin.reasons.childEdit`:`pin.reasons.childCreate`)))return!1;let i=n.root.querySelector(`#child-name`).value.trim();if(h)return{saved:await r.updateChild(l,{name:i,avatar:b,colorPaletteIndex:x})};let a=await r.createChild({name:i,avatar:b,colorPaletteIndex:x,balance:T(n.root,`child-balance`)||0}),o=T(n.root,`inline-allowance-amount`),s=parseInt(n.root.querySelector(`#inline-allowance-day`)?.value??`6`),c=!1;if(o>0)try{await r.createAllowance(a.id,{amount:o,frequency:`weekly`,dayOfWeek:isNaN(s)?6:s,dayOfMonth:null})}catch(e){console.error(e),c=!0}return{saved:a,ruleFailed:c}},errorMessage:t=>f(t,e(`child.saveFailed`))}),D=E.open();C=c(`modal-avatar-picker`,e=>{b=e}),w=o(`modal-color-picker`,e=>{x=e});let O=await D;if(C(),w(),O!==`submit`)return null;let{saved:k,ruleFailed:A}=E.result,j=t(k.name);h?u.success(e(`child.updated`)):A?u.warning(e(`child.createdRuleFailed`,{name:j})):u.success(e(`child.created`,{name:j}));try{i({children:await r.getChildren()})}catch{}return k}export{h as openChildForm};