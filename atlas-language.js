/* A compact, website-styled language menu. Local SVG flags, no external assets. */
(()=>{
'use strict';
const flags={
az:'<path fill="#00b5e2" d="M0 0h30v7H0z"/><path fill="#ef3340" d="M0 7h30v6H0z"/><path fill="#509e2f" d="M0 13h30v7H0z"/><circle fill="#fff" cx="14.5" cy="10" r="2.8"/><circle fill="#ef3340" cx="15.5" cy="10" r="2.2"/><path fill="#fff" d="m19 8 .5 1.3 1.5.2-1.1 1 .2 1.5-1.1-.7-1.2.7.2-1.5-1-1 1.4-.2z"/>',
en:'<path fill="#21468b" d="M0 0h30v20H0z"/><path stroke="white" stroke-width="5" d="m0 0 30 20M30 0 0 20"/><path stroke="#d21c3c" stroke-width="2" d="m0 0 30 20M30 0 0 20"/><path stroke="white" stroke-width="7" d="M15 0v20M0 10h30"/><path stroke="#d21c3c" stroke-width="4" d="M15 0v20M0 10h30"/>',
ru:'<path fill="#fff" d="M0 0h30v7H0z"/><path fill="#2457ba" d="M0 7h30v6H0z"/><path fill="#d52b1e" d="M0 13h30v7H0z"/>',
tr:'<path fill="#e30a17" d="M0 0h30v20H0z"/><circle cx="12" cy="10" r="5.3" fill="white"/><circle cx="13.5" cy="10" r="4.3" fill="#e30a17"/><path fill="white" d="m19 7 1 2.1 2.4.3-1.7 1.7.4 2.4-2.1-1.1-2.1 1.1.4-2.4-1.7-1.7 2.4-.3z"/>',
fr:'<path fill="#0055a4" d="M0 0h10v20H0z"/><path fill="#fff" d="M10 0h10v20H10z"/><path fill="#ef4135" d="M20 0h10v20H20z"/>'
};
const langs={az:'Azərbaycan dili',en:'English',ru:'Русский',tr:'Türkçe',fr:'Français'},titles={az:'Dil seçimi',en:'Language',ru:'Язык',tr:'Dil seçimi',fr:'Langue'};
const flag=l=>'<svg class="pa22-flag" aria-hidden="true" viewBox="0 0 30 20" preserveAspectRatio="xMidYMid slice">'+(flags[l]||flags.az)+'</svg>';
window.pa22Flag=flag;
window.pa22Languages=langs;
const preference='physatlas.language.confirmed.v22';
let chosen=null;
window.pa22RememberLanguage=code=>{if(!Object.hasOwn(langs,code))return;chosen=code;try{localStorage.setItem(preference,code);localStorage.setItem('physatlas.language.v1',code)}catch(_){}};
window.pa22SavedLanguage=()=>{try{const code=localStorage.getItem(preference);return Object.hasOwn(langs,code)?code:chosen}catch(_){return chosen}};
document.addEventListener('click',e=>{const b=e.target.closest?.('.dil-btn[data-dil],nav.languages a[lang]');if(b)window.pa22RememberLanguage(b.dataset.dil||b.lang)},true);
// One shared outside-click handler; removed menus are not retained by closures.
document.addEventListener('click',e=>{for(const menu of document.querySelectorAll('.pa22-language[open]'))if(!menu.contains(e.target))menu.open=false;});
window.pa22LanguageMenu=function(initial,onChange){
 const menu=document.createElement('details');menu.className='pa22-language';
 const summary=document.createElement('summary'),list=document.createElement('div');list.className='pa22-language-options';menu.append(summary,list);
 let current=langs[initial]?initial:'az';
 const buttons=Object.entries(langs).map(([code,name])=>{const b=document.createElement('button');b.type='button';b.lang=code;b.innerHTML=flag(code)+'<span>'+name+'</span><b>'+code.toUpperCase()+'</b>';b.addEventListener('click',()=>{menu.open=false;window.pa22RememberLanguage(code);onChange(code);sync(code);summary.focus({preventScroll:true})});list.append(b);return [code,b]});
 function sync(l){current=langs[l]?l:'az';summary.innerHTML='<span class="pa22-language-kicker">'+titles[current]+'</span><span class="pa22-language-current">'+flag(current)+'<strong>'+langs[current]+'</strong><svg class="pa22-chevron" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg></span>';summary.setAttribute('aria-label',titles[current]+': '+langs[current]);for(const [key,b] of buttons)b.setAttribute('aria-pressed',String(key===current))}
 menu.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;summary.focus()}});
 sync(current);menu.pa22Sync=sync;return menu
};
window.pa22UpgradeLanguages=function(){
 for(const sel of document.querySelectorAll('select#language,select#pa404-language')){if(sel.dataset.pa22Upgraded)continue;sel.dataset.pa22Upgraded='yes';const menu=window.pa22LanguageMenu(sel.value,code=>{sel.value=code;sel.dispatchEvent(new Event('change',{bubbles:true}))});sel.after(menu);sel.classList.add('pa22-original-select');new MutationObserver(()=>menu.pa22Sync(sel.value)).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})}
 for(const b of document.querySelectorAll('.dil-btn[data-dil]')){const f=b.querySelector('.pa-lang-flag');if(f)f.innerHTML=flag(b.dataset.dil)}
 for(const a of document.querySelectorAll('nav.languages a[lang]'))if(langs[a.lang]&&!a.querySelector('.pa22-flag'))a.insertAdjacentHTML('afterbegin',flag(a.lang));
};
})();
