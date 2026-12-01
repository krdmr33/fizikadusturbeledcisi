(()=>{'use strict';
const D=PA_CARTOONS,root=document.documentElement,$=id=>document.getElementById(id),q=new URLSearchParams(location.search),validLang=l=>Object.hasOwn(D.texts,l)?l:'az',validTheme=t=>['neon-matrix','gece-ag','solar-gold','atlas-pearl'].includes(t)?t:'neon-matrix';
const stored=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const remember=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
let lang=validLang(q.get('lang')||stored('physatlas.language.v1')),theme=validTheme(q.get('pearl')==='1'?'atlas-pearl':q.get('theme')|| (stored('pa20-mobile-pearl')==='yes'?'atlas-pearl':stored('physatlas.palette.v17'))),topic=Number(q.get('topic')||0);
if(!Number.isInteger(topic)||topic<1||topic>28)topic=0;
let loaded=false;const video=$('film');let last=-1;
const nativeTracks={};let nativeFullscreen=false;let captionsEnabled=true;
function syncNativeCaptions(){
 for(const [l,t] of Object.entries(nativeTracks))t.mode=l===lang?(nativeFullscreen&&captionsEnabled?'showing':'hidden'):'disabled';
}
function installNativeCaptions(){
 if(typeof video.addTextTrack!=='function'||typeof VTTCue!=='function')return;
 const names={az:'Azərbaycan dili',en:'English',ru:'Русский',fr:'Français',tr:'Türkçe'};
 try{for(const [l,lines] of Object.entries(D.captions)){
  const track=video.addTextTrack('subtitles',names[l],l);nativeTracks[l]=track;track.mode='hidden';
  lines.forEach((line,i)=>track.addCue(new VTTCue(i*5,(i+1)*5,line)));
 }syncNativeCaptions()}catch(e){}
}
document.addEventListener('fullscreenchange',()=>{nativeFullscreen=!!document.fullscreenElement;syncNativeCaptions()});
video.addEventListener('webkitbeginfullscreen',()=>{nativeFullscreen=true;syncNativeCaptions()});
video.addEventListener('webkitendfullscreen',()=>{nativeFullscreen=false;syncNativeCaptions()});
function tr(k){return D.texts[lang][k]||k}
function applyCaption(){let i=Math.max(0,Math.min(41,Math.floor(video.currentTime/5)));if(!loaded){$('caption').textContent=tr('before');return}if(i!==last){$('caption').textContent=D.captions[lang][i];last=i}}
function stamp(s){return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
function updateURL(){try{const u=new URL(location.href);u.searchParams.set('lang',lang);u.searchParams.set('theme',theme);u.searchParams.delete('pearl');if(topic)u.searchParams.set('topic',topic);history.replaceState(null,'',u.href)}catch(e){}}
function render(){
root.lang=lang;root.dataset.paPalette=theme;$('language').value=lang;$('theme').value=theme;document.title=tr('title');
document.querySelectorAll('[data-t]').forEach(e=>{if(e.id!=='caption'||!loaded)e.textContent=tr(e.dataset.t)});
const rows=D.topics[lang];$('filmTitle').textContent='01. '+rows[0].title;
const queries='?lang='+encodeURIComponent(lang)+'&theme='+encodeURIComponent(theme);
$('homeLink').href='../index.html'+queries;
$('backLink').href=topic?'../'+rows[topic-1].path+queries:'../index.html'+queries;
$('selection').hidden=!topic;
if(topic){$('selectionTitle').textContent=String(topic).padStart(2,'0')+'. '+rows[topic-1].title;$('selectionDesc').textContent=topic===1?tr('ready'):tr('missing')}
const chapterList=$('chapterList');chapterList.replaceChildren();
D.chapters[lang].forEach((name,i)=>{const b=document.createElement('button');b.type='button';const tm=document.createElement('span');tm.textContent=stamp(i*15);const label=document.createElement('span');label.textContent=name;b.append(tm,label);b.addEventListener('click',()=>start(i*15));chapterList.append(b)});
const topics=$('topics');topics.replaceChildren();
rows.forEach(row=>{let e=document.createElement(row.n===1?'a':'div');e.className='topic'+(row.n===1?' ready':'')+(row.n===topic?' selected':'');if(row.n===1)e.href='#episode-01';let n=document.createElement('span');n.className='number';n.textContent=String(row.n).padStart(2,'0');let box=document.createElement('div');let title=document.createElement('strong');title.textContent=row.title;let status=document.createElement('span');status.className='status';status.textContent=tr(row.n===1?'ready':'pending');box.append(title,status);e.append(n,box);topics.append(e)});
last=-1;applyCaption();syncNativeCaptions();updateURL();narrator.setLanguage(lang);
}
const narrator=PA_CREATE_NARRATOR(video);
$('captionEnabled').addEventListener('change',()=>{captionsEnabled=$('captionEnabled').checked;$('captionBox').hidden=!captionsEnabled;syncNativeCaptions()});
function playNow(){const p=video.play();if(p&&p.catch)p.catch(()=>{});}
function start(seconds=0){
if(!loaded){loaded=true;$('cover').hidden=true;video.hidden=false;installNativeCaptions();video.src='atlas-01.mp4';video.addEventListener('loadedmetadata',()=>{if(seconds)video.currentTime=seconds;last=-1;applyCaption()},{once:true});playNow();}
else{try{video.currentTime=seconds}catch(e){}playNow()}
applyCaption();video.scrollIntoView({block:'nearest',behavior:'auto'});
}
$('start').addEventListener('click',()=>start());
video.addEventListener('timeupdate',applyCaption);video.addEventListener('seeked',()=>{last=-1;applyCaption()});video.addEventListener('error',()=>{$('error').hidden=false});
$('language').addEventListener('change',()=>{lang=validLang($('language').value);remember('physatlas.language.v1',lang);render()});
$('theme').addEventListener('change',()=>{theme=validTheme($('theme').value);remember('physatlas.palette.v17',theme);render()});
remember('physatlas.palette.v17',theme);try{localStorage.removeItem('pa20-mobile-pearl')}catch(e){}
window.addEventListener('storage',e=>{if(e.key==='physatlas.palette.v17'&&e.newValue){theme=validTheme(e.newValue);root.dataset.paPalette=theme;$('theme').value=theme;updateURL()}});
window.addEventListener('pageshow',e=>{if(e.persisted){const t=stored('physatlas.palette.v17');if(t){theme=validTheme(t);root.dataset.paPalette=theme;$('theme').value=theme;updateURL()}}});
document.addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(!a||a.getAttribute('href')?.startsWith('#'))return;try{const u=new URL(a.href,location.href);if(location.protocol==='file:'?u.protocol!=='file:':u.origin!==location.origin)return;if(!(/\.html$/i.test(u.pathname)||u.pathname.endsWith('/')))return;u.searchParams.set('theme',theme);u.searchParams.delete('pearl');a.href=u.href}catch(_){}},true);
render();
})();