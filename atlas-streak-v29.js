/* Atlas Streak: private, local calendar-day visit counter. */
(()=>{
"use strict";
if(window.__paStreakV29)return;
window.__paStreakV29=true;
const KEY="physatlas.streak.v1",REQUEST="physatlas.streak.topics.v1";
const root=document.documentElement;
const source=document.currentScript?.src;
if(source&&!document.querySelector('link[data-pa29-streak-style]')){
 const style=document.createElement("link");style.rel="stylesheet";style.href=new URL("atlas-streak-v29.css?v=295",source).href;style.setAttribute("data-pa29-streak-style","");document.head.append(style);
}
const labels={
az:["Atlas Streak","Ardıcıl ziyarət","gün","Ən uzun seriya","Ümumi ziyarət günləri","Bildirişlər açıqdır","Bildirişlər bağlıdır","Bu məlumat yalnız bu brauzerdə saxlanılır.","Bildirişləri söndür və ya aktiv et","gün ardıcıl"],
en:["Atlas Streak","Consecutive visits","days","Longest streak","Total visit days","Notifications on","Notifications off","Saved only in this browser.","Turn notifications on or off","consecutive days"],
ru:["Atlas Streak","Дни подряд","дн.","Лучшая серия","Всего дней посещений","Уведомления включены","Уведомления выключены","Данные хранятся только в этом браузере.","Включить или выключить уведомления","дн. подряд"],
tr:["Atlas Streak","Ardışık ziyaret","gün","En uzun seri","Toplam ziyaret günü","Bildirimler açık","Bildirimler kapalı","Veriler yalnızca bu tarayıcıda saklanır.","Bildirimleri aç veya kapat","gün üst üste"],
fr:["Atlas Streak","Visites consécutives","jours","Plus longue série","Total des jours de visite","Notifications activées","Notifications désactivées","Données conservées uniquement dans ce navigateur.","Activer ou désactiver les notifications","jours de suite"]
};
const extra={
 az:["Bugünkü ziyarət qeydə alındı","Bağla","gün"],
 en:["Today's visit recorded","Close","d"],
 ru:["Сегодняшнее посещение учтено","Закрыть","дн."],
 tr:["Bugünkü ziyaret kaydedildi","Kapat","gün"],
 fr:["Visite du jour enregistrée","Fermer","j"]
};
const local=()=>extra[(root.lang||"az").split("-")[0]]||extra.az;
const words=()=>labels[(root.lang||"az").split("-")[0]]||labels.az;
const today=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)};
const blank=()=>({last:null,current:0,best:0,total:0,shown:null,enabled:true});
let memory=blank(),toast=null,removeTimer=0,displayTimer=0;
const integer=(v)=>Number.isSafeInteger(v)&&v>=0;
function clean(v){
 if(!v||!integer(v.current)||!integer(v.best)||!integer(v.total)||!(v.last===null||Number.isSafeInteger(v.last)))return blank();
 return {last:v.last,current:v.current,best:Math.max(v.best,v.current),total:Math.max(v.total,v.best,v.current),shown:Number.isSafeInteger(v.shown)?v.shown:null,enabled:v.enabled!==false};
}
function read(){try{const v=localStorage.getItem(KEY);return v===null?memory:clean(JSON.parse(v));}catch(_){return memory;}}
function write(v){memory=v;try{localStorage.setItem(KEY,JSON.stringify(v));}catch(_){}return v;}
function visit(){
 const now=today(),s=read();
 if(s.last===null||now>s.last){
  s.current=s.last===now-1?s.current+1:1;
  s.total++;s.best=Math.max(s.best,s.current);s.last=now;
  return write(s);
 }
 return s;
}
function element(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
const ns="http://www.w3.org/2000/svg";
function icon(){
 const svg=document.createElementNS(ns,"svg");svg.setAttribute("viewBox","0 0 64 64");svg.setAttribute("aria-hidden","true");svg.classList.add("pa29-streak-icon");
 for(const angle of [-42,42]){
  const e=document.createElementNS(ns,"ellipse");for(const [k,v] of Object.entries({cx:"32",cy:"32",rx:"30",ry:"13",transform:"rotate("+angle+" 32 32)",fill:"none",stroke:"currentColor","stroke-width":"1.35",opacity:".55"}))e.setAttribute(k,v);
  svg.append(e);
 }
 const flame=document.createElementNS(ns,"path");flame.setAttribute("d","M34 8C39 18 47 24 47 37a15 15 0 0 1-30 0c0-8 4-15 10-21-1 8 2 11 5 13 4-6 4-13 2-21Z");flame.setAttribute("fill","currentColor");svg.append(flame);
 const inner=document.createElementNS(ns,"path");inner.setAttribute("d","M32 32c7 8 8 12 3 16-6 4-13-3-8-9Z");inner.setAttribute("fill","var(--pa29-card,#102015)");svg.append(inner);
 return svg;
}
function number(n){try{return new Intl.NumberFormat(root.lang||"az").format(n)}catch(_){return String(n)}}
function dismiss(){
 clearTimeout(displayTimer);clearTimeout(removeTimer);
 if(toast){toast.remove();toast=null;}
}
function show(){
 if(!document.getElementById("platforma-haqqinda"))return;
 let s=visit(),now=today();
 if(!s.enabled||s.shown===now)return;
 s.shown=now;write(s);dismiss();
 const w=words(),box=element("aside","pa29-streak-toast");
 box.setAttribute("role","status");box.setAttribute("aria-live","polite");box.setAttribute("translate","no");
 const info=element("div","pa29-streak-copy");
 info.append(element("span","pa29-streak-kicker",w[0]),element("strong","pa29-streak-count",number(s.current)+" "+w[9]),element("span","pa29-streak-sub",w[1]));
 const mark=element("div","pa29-toast-mark");mark.append(icon());
 // The banner is a PhysAtlas-designed notification, not a system notification.
 info.children[2].textContent=local()[0];box.append(mark,info);toast=box;
 // Native dialogs occupy the top layer, so mount within an open topics dialog when needed.
 const dialog=document.querySelector("dialog[open]");(dialog||document.body).append(box);
 displayTimer=setTimeout(()=>{if(toast===box){box.classList.add("pa29-streak-leaving");removeTimer=setTimeout(()=>{if(toast===box)dismiss()},300)}},2400);
 refresh();
}
let stats=null,modalStats=null,headerBadges=[],modal=null,modalClose=null;
function count(s){return s.last===today()||s.last===today()-1?s.current:0}
function updateStats(stats,s,w){
 if(!stats)return;
 stats.title.textContent=w[0];stats.caption.textContent=w[1];stats.current.textContent=number(count(s))+" "+w[2];
 stats.bestLabel.textContent=w[3];stats.best.textContent=number(s.best);
 stats.totalLabel.textContent=w[4];stats.total.textContent=number(s.total);
 stats.toggle.textContent=w[s.enabled?5:6];stats.toggle.setAttribute("aria-pressed",String(s.enabled));stats.toggle.setAttribute("aria-label",w[8]);stats.note.textContent=w[7];
}
function refresh(){
 const s=read(),w=words();
 updateStats(stats,s,w);updateStats(modalStats,s,w);
 for(const headerBadge of headerBadges){
  headerBadge.value.textContent=number(count(s))+" "+local()[2];
  headerBadge.button.setAttribute("aria-label",w[0]+": "+number(count(s))+" "+w[2]);
  headerBadge.button.title=w[0];
 }
 if(modalClose){modalClose.setAttribute("aria-label",local()[1]);modalClose.title=local()[1]}
}
function buildStats(id){
 const sec=element("section","pa29-streak-card");sec.setAttribute("translate","no");sec.setAttribute("aria-labelledby",id);
 const head=element("div","pa29-streak-head"),col=element("div","pa29-streak-copy");
 const title=element("h2","pa29-streak-heading");title.id=id;const caption=element("span","pa29-streak-kicker"),current=element("strong","pa29-streak-count");col.append(title,caption,current);head.append(icon(),col);
 const metrics=element("div","pa29-streak-metrics"),a=element("div","pa29-streak-metric"),b=element("div","pa29-streak-metric");
 const best=element("strong"),bestLabel=element("span"),total=element("strong"),totalLabel=element("span");
 a.append(best,bestLabel);b.append(total,totalLabel);metrics.append(a,b);
 const toggle=element("button","pa29-streak-toggle");toggle.type="button";toggle.addEventListener("click",()=>{const state=read();state.enabled=!state.enabled;write(state);if(!state.enabled)dismiss();refresh()});
 const note=element("p","pa29-streak-note");sec.append(head,metrics,toggle,note);
 return {sec,title,caption,current,best,bestLabel,total,totalLabel,toggle,note};
}
function addStats(){
 const about=document.getElementById("platforma-haqqinda");if(!about||stats)return;
 stats=buildStats("pa29-streak-title");
 const anchor=about.querySelector(".platforma-stat")||about.firstElementChild;if(anchor)anchor.after(stats.sec);else about.append(stats.sec);
 refresh();
}
function openStats(){
 if(!modal){
  modal=element("dialog","pa29-streak-dialog");modal.setAttribute("aria-labelledby","pa29-dialog-title");
  modalStats=buildStats("pa29-dialog-title");
  modalClose=element("button","pa29-dialog-close","×");modalClose.type="button";
  modalClose.addEventListener("click",()=>modal.close());
  modal.append(modalClose,modalStats.sec);
  modal.addEventListener("click",e=>{if(e.target===modal)modal.close()});
  document.body.append(modal);
 }
 visit();refresh();
 if(!modal.open){modal.showModal();modalClose.focus({preventScroll:true})}
}
function addHeaderBadge(){
 if(headerBadges.length)return;
 const targets=[
  [document.querySelector("#pa20-header .pa21-header-actions"),false],
  [document.querySelector("#sol-panel .sol-ust-setir"),true]
 ];
 for(const [actions,desktop] of targets){
  if(!actions)continue;
  const btn=element("button","pa29-streak-button"+(desktop?" pa29-streak-desktop":"")),value=element("span","pa29-streak-button-value");
  btn.type="button";btn.setAttribute("aria-haspopup","dialog");btn.setAttribute("translate","no");
  btn.append(icon(),value);btn.addEventListener("click",openStats);
  if(desktop)actions.after(btn);else actions.append(btn);
  headerBadges.push({button:btn,value});
 }
 refresh();
}
function requestOnNextPage(){try{sessionStorage.setItem(REQUEST,String(today()))}catch(_){}}
function takeRequest(){try{const t=sessionStorage.getItem(REQUEST);sessionStorage.removeItem(REQUEST);return t===String(today())}catch(_){return false}}
function init(){
 visit();
 const main=!!document.getElementById("platforma-haqqinda");
 if(main){
  addStats();addHeaderBadge();
  const obs=new MutationObserver(()=>refresh());obs.observe(root,{attributes:true,attributeFilter:["lang"]});
  if(takeRequest()||new URLSearchParams(location.search).get("nav")==="topics")setTimeout(show,180);
 }
 // Use delegated events, not replacements of the site's existing navigation code.
 document.addEventListener("click",e=>{
  const t=e.target instanceof Element?e.target.closest("button,a"):null;if(!t)return;
  if(main&&t.matches('[data-pa20-tab="topics"],[data-v12-open="topics"],[data-v12-filter="topics"],#mobil-menyu-btn')){
   requestAnimationFrame(show);
  }else if(!main&&t.matches("#pa22-page-nav a")){
   try{const u=new URL(t.href,location.href);if(u.origin===location.origin&&u.searchParams.get("nav")==="topics")requestOnNextPage();}catch(_){}
  }
 },true);
 window.addEventListener("storage",e=>{if(e.key===KEY){if(!read().enabled)dismiss();refresh()}});
 window.addEventListener("pageshow",()=>{visit();refresh()});
 document.addEventListener("visibilitychange",()=>{if(!document.hidden){visit();refresh()}});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
