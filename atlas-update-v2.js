/* Atlas Update — foreground-only, 60-second client refresh notice. */
(()=>{"use strict";
if(window.PhysAtlasUpdate)return;
window.PhysAtlasUpdate=true;
const script=document.currentScript;const installed=script?.dataset.release||"";const demo=new URLSearchParams(location.search).get("atlasUpdateTest")==="1";let seen=installed,notified="";
const copy={
az:["Sayt yenilənəcək","Yeni versiya hazırdır. Səhifə 60 saniyə sonra yenilənə bilər.","İndi yenilə","Daha sonra","Yenilənməyə qalan vaxt","Yeni versiya hazırdır. İşini bitirəndə yenilə.","Avtomatik yenilənmə dayandırıldı."],
en:["Site update","A new version is ready. The page may refresh in 60 seconds.","Refresh now","Later","Time until refresh","A new version is ready. Refresh when you finish your work.","Automatic refresh paused."],
tr:["Site güncellemesi","Yeni sürüm hazır. Sayfa 60 saniye sonra yenilenebilir.","Şimdi yenile","Daha sonra","Yenilemeye kalan süre","Yeni sürüm hazır. İşin bitince yenile.","Otomatik yenileme durduruldu."],
ru:["Обновление сайта","Новая версия готова. Страница может обновиться через 60 секунд.","Обновить сейчас","Позже","До обновления","Новая версия готова. Обновите страницу, когда закончите работу.","Автообновление приостановлено."],
fr:["Mise à jour du site","Une nouvelle version est prête. La page pourra s'actualiser dans 60 secondes.","Actualiser","Plus tard","Temps avant actualisation","Une nouvelle version est prête. Actualise après avoir terminé.","Actualisation automatique suspendue."]};
const path=location.pathname,assistant=/\/assistant(?:\.html)?\/?$/.test(path);
const page=path==="/" ? "/index.html":path.endsWith("/")?path+"index.html":path;
const urls=["/atlas-release.json"];
const baseline=new Map();
let busy=false,dirty=false,lastAction=Date.now(),deadline=0,pending=false,paused=false,tick=0,box,heading,description,counter,nowButton,laterButton;
const getCopy=()=>copy[document.documentElement.lang?.split("-")[0]]||copy.az;
const node=(tag,cls)=>{const n=document.createElement(tag);if(cls)n.className=cls;return n};
function activity(e){lastAction=Date.now();if(e.type==="input"||e.type==="change")dirty=true}
for(const name of ["pointerdown","keydown","input","change"])document.addEventListener(name,activity,{capture:true,passive:true});
function safeToRefresh(){const e=document.activeElement;return !demo&&!assistant&&!dirty&&!document.hidden&&Date.now()-lastAction>=10000&&!e?.matches("input,textarea,select,[contenteditable=true]")&&!document.querySelector("dialog[open]")}
function reload(){clearInterval(tick);pending=false;if(demo){box?.remove();box=null;return}try{sessionStorage.setItem("pa.update.ack",seen)}catch{}location.reload()}
function dismiss(){clearInterval(tick);pending=false;box?.remove();box=null}
function build(){box=node("aside","pa-update-notice");box.id="pa-update-notice";box.setAttribute("aria-labelledby","pa-update-title");
const top=node("div","pa-update-top"),img=node("img");img.src="/favicon.png";img.alt="";img.width=28;img.height=28;const brand=node("strong");brand.textContent="PhysAtlasPhysics · Atlas Update";top.append(img,brand);
heading=node("h2");heading.id="pa-update-title";heading.setAttribute("role","status");
description=node("p");counter=node("div","pa-update-time");counter.setAttribute("aria-live","off");
const actions=node("div","pa-update-actions");nowButton=node("button");laterButton=node("button");nowButton.type=laterButton.type="button";nowButton.addEventListener("click",reload);laterButton.addEventListener("click",dismiss);actions.append(nowButton,laterButton);box.append(top,heading,description,counter,actions);document.body.append(box)}
function render(){if(!pending||!box)return;const t=getCopy();heading.textContent=t[0];description.textContent=paused?t[5]:t[1];nowButton.textContent=t[2];laterButton.textContent=t[3];const seconds=Math.max(0,Math.ceil((deadline-Date.now())/1000));counter.textContent=paused?t[6]:t[4]+": "+Math.floor(seconds/60)+":"+String(seconds%60).padStart(2,"0");if(!paused&&seconds===0){if(safeToRefresh())reload();else{paused=true;clearInterval(tick);render()}}}
function notify(){if(pending)return;pending=true;paused=false;deadline=Date.now()+60000;build();render();tick=setInterval(render,1000)}
async function signature(url){const ctrl=new AbortController();const timeout=setTimeout(()=>ctrl.abort(),8000);try{const release=url.endsWith(".json");const r=await fetch(url+"?pa_check="+Date.now(),{method:"GET",cache:"no-store",credentials:"same-origin",signal:ctrl.signal});if(!r.ok)return null;if(release){const d=await r.json();return typeof d.version==="string"?d.version:null}return r.headers.get("etag")||r.headers.get("last-modified")||null}catch{return null}finally{clearTimeout(timeout)}}
async function check(){if(busy||document.hidden||demo)return;busy=true;try{const version=await signature(urls[0]);if(!version||document.hidden)return;let ack="";try{ack=sessionStorage.getItem("pa.update.ack")||""}catch{}if(!seen){seen=version;return}if(version!==seen){seen=version;if(version!==notified&&version!==ack){notified=version;notify()}}}finally{busy=false}}
document.addEventListener("visibilitychange",()=>{if(document.hidden&&pending){paused=true;clearInterval(tick)}else if(!document.hidden){render();check()}});
new MutationObserver(()=>{if(pending)render()}).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
if(demo){setTimeout(notify,500)}else{setTimeout(check,800);setInterval(check,15000)}
})();