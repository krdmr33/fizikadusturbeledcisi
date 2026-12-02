(()=>{
'use strict';
const root=document.documentElement,script=document.currentScript,base=script?.dataset.paRoot||'./',selected=script?.dataset.paActive||'topics';
const words={az:['Əsas','Mövzular','Axtarış','Atlas','Digər'],en:['Home','Topics','Search','Atlas','More'],ru:['Главная','Темы','Поиск','Атлас','Ещё'],tr:['Ana sayfa','Konular','Ara','Atlas','Diğer'],fr:['Accueil','Sujets','Recherche','Atlas','Autres']};
const tabs=['home','topics','search','atlas','more'];
const icons=['<path d="m3 10 9-7 9 7v11h-6v-7H9v7H3z"/>','<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>','<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>','<ellipse cx="12" cy="12" rx="11" ry="4.5"/><ellipse cx="12" cy="12" rx="11" ry="4.5" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="11" ry="4.5" transform="rotate(120 12 12)"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>','<circle cx="4" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="20" cy="12" r="1.5"/>'];
const nav=document.createElement('nav');nav.id='pa22-page-nav';
const links=tabs.map((t,i)=>{const a=document.createElement('a');a.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+icons[i]+'</svg><span></span>';a.dataset.paTab=t;if(t===selected)a.setAttribute('aria-current','page');nav.append(a);return a});
document.body.append(nav);document.body.classList.add('pa22-has-nav');
function sync(){const lang=words[root.lang]?root.lang:'az',w=words[lang];nav.setAttribute('aria-label',w[1]);for(let i=0;i<links.length;i++){const prefix=selected==='error'&&location.protocol!=='file:'?'/':base;const u=new URL(prefix+'index.html',location.href);u.searchParams.set('lang',lang);u.searchParams.set('theme',root.dataset.paPalette||'neon-matrix');u.searchParams.set('nav',tabs[i]);links[i].href=u.href;links[i].lastElementChild.textContent=w[i]}}
new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['lang','data-pa-palette']});sync();
window.pa22UpgradeLanguages?.();
})();

(()=>{
const source=document.currentScript;
if(!source||document.getElementById('pa25-mobile-style'))return;
const link=document.createElement('link');
link.id='pa25-mobile-style';link.rel='stylesheet';link.media='(max-width:760px)';
link.href=new URL('atlas-mobile-dock.css',source.src).href;
document.head.append(link);
})();
(()=>{
'use strict';
const root=document.documentElement, mobile=matchMedia('(max-width:760px)');
const dock=document.getElementById('pa20-nav')||document.getElementById('pa22-page-nav');
if(!dock||dock.dataset.pa25Bound)return;
dock.dataset.pa25Bound='1';
const vv=window.visualViewport;
let shift=0,frame=0;
function set(name,value){
 if(root.style.getPropertyValue(name)!==value)root.style.setProperty(name,value);
}
function clear(){
 for(const key of ['--pa25-dock-offset','--pa25-dock-height','--pa25-visible-height'])root.style.removeProperty(key);
 root.classList.remove('pa25-short-viewport');shift=0;
}
function align(){
 frame=0;
 if(!mobile.matches){clear();return}
 const rect=dock.getBoundingClientRect();
 if(!rect.height)return;
 // Fixed elements can follow the layout or the visual viewport depending on
 // mobile browser chrome. Measure the actual element instead of assuming a
 // specific phone model; never fight pinch zoom or run a continuous loop.
 if(vv&&Math.abs(vv.scale-1)<.02&&vv.height>0){
  const visibleBottom=vv.offsetTop+vv.height;
  const delta=rect.bottom-visibleBottom;
  if(Number.isFinite(delta)&&Math.abs(delta)>1){
   const next=Math.max(-window.innerHeight,Math.min(window.innerHeight,Math.round(shift+delta)));
   if(next!==shift){shift=next;set('--pa25-dock-offset',shift+'px')}
  }
  set('--pa25-visible-height',Math.round(vv.height)+'px');
  root.classList.toggle('pa25-short-viewport',vv.height<350);
 }else{
  if(shift){shift=0;set('--pa25-dock-offset','0px')}
  root.style.removeProperty('--pa25-visible-height');
  root.classList.toggle('pa25-short-viewport',window.innerHeight<350);
 }
 set('--pa25-dock-height',Math.ceil(rect.height)+'px');
}
function schedule(){
 if(!frame)frame=requestAnimationFrame(align);
}
let observer;
if(typeof ResizeObserver==='function'){observer=new ResizeObserver(schedule);observer.observe(dock)}
window.addEventListener('resize',schedule,{passive:true});
window.addEventListener('orientationchange',schedule,{passive:true});
window.addEventListener('pageshow',schedule,{passive:true});
vv?.addEventListener('resize',schedule,{passive:true});
vv?.addEventListener('scroll',schedule,{passive:true});
if(mobile.addEventListener)mobile.addEventListener('change',schedule);else mobile.addListener(schedule);
document.getElementById('pa25-mobile-style')?.addEventListener('load',schedule,{once:true});
schedule();
})();
