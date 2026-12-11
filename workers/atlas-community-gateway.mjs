// Allowlisted Atlas Community interface preview with browser-only room simulation.
// The private service serves static assets only; no real accounts, messages,
// cookies, or mutation requests are sent to the private worker.
import {communityIdentity} from './atlas-account.mjs';
import {communityTransport} from './atlas-community-transport.mjs';
import {ORBITAL_CSS} from './atlas-community-orbital.mjs';
export const PREFIX='/_atlas-community/';
const phaseFile='atlassssscommmm.html.html';
export const isCommunityAsset=path=>/^\/(?:atlassssscommmm\.html\.html$|atlas-community-phase[12](?:\/|$))/i.test(path);
const phaseModules=new Set(['comm-main.js','comm-api.js','comm-auth.js','comm-chat.js','comm-rooms.js','comm-text.js','comm-dom.js','comm-feed-preview.js','comm-demo-text.js','comm-i18n.js',
 'comm-feed.js','comm-social-profile.js','comm-composer.js','comm-message-tools.js','comm-notifications.js','comm-preferences.js','comm-discovery.js','comm-translate.js','comm-ai.js','comm-study.js','comm-polls.js','comm-staff.js']);
const headers={'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow','X-Content-Type-Options':'nosniff'};
const denied=()=>new Response('Not found',{status:404,headers});
const json=(value,status=200)=>new Response(JSON.stringify(value),{status,headers:{...headers,'Content-Type':'application/json; charset=utf-8'}});
const langs=['az','tr','en','ru','fr'];
const roomIds=['ann','general','physics','study','science','ideas'];
const rooms=langs.flatMap(lang=>roomIds.map(room=>({lang,room,locked:1,unread:0,archived:0,slow_seconds:0})));
const user={id:'ui-preview',name:'Atlas · Demo',role:'member',warnings:0,restrictedUntil:0,banned:false};
const examples={
 az:'Atlas Community interfeys sınağı. Bu nümunə mesajdır; canlı mesajlaşma bağlıdır.',
 tr:'Atlas Community arayüz testi. Bu bir örnek mesajdır; canlı mesajlaşma kapalıdır.',
 en:'Atlas Community interface preview. This is a sample message; live messaging is disabled.',
 ru:'Предварительный просмотр Atlas Community. Это пример сообщения; отправка отключена.',
 fr:'Aperçu de l’interface Atlas Community. Ceci est un exemple ; la messagerie est désactivée.'
};
// The browser receives only this self-contained implementation. It cannot
// access D1, service bindings, credentials, storage, or a network API.
export const LOCAL_PREVIEW_SOURCE = String.raw`function createLocalRoomPreview(){
 const languages=['az','tr','en','ru','fr'],ids=['general','physics','study','science','ideas'];
 const labels={az:'Yerli demo · Mesajlar heç kimə göndərilmir',tr:'Yerel demo · Mesajlar gönderilmez',en:'Local demo · Messages are not sent',ru:'Локальное демо · Сообщения не отправляются',fr:'Démo locale · Messages non envoyés'};
 const sent={az:'Sınaq mesajı göstərildi. Serverə göndərilmədi.',tr:'Deneme mesajı gösterildi. Sunucuya gönderilmedi.',en:'Demo message displayed. Not sent to the server.',ru:'Тестовое сообщение показано, не отправлено на сервер.',fr:'Message de test affiché, non envoyé au serveur.'};
 const names={az:'Sən · Demo',tr:'Sen · Demo',en:'You · Demo',ru:'Вы · Демо',fr:'Vous · Démo'};
 const allowedReactions=['👍','❤️','👏','💡','🔥','😂','✅'];
 const drafts=new Map(),samples=new Map(),hidden=new Map(),edits=new Map(),seen=new Map();let sequence=1000;
 const keyOf=(lang,room)=>lang+'/'+room;
 const valid=(l,r)=>languages.includes(l)&&ids.includes(r);
 const all=key=>[...(samples.get(key)||[]),...(drafts.get(key)||[])].filter(m=>!hidden.get(key)?.has(m.id));
 function reject(code='room_locked'){const error=new Error(code);error.data={error:code};error.status=403;throw error;}
 function feed(key,thread=0){const items=all(key);return items.filter(m=>(m.threadRoot||0)===thread).map(m=>({...m,threadCount:items.filter(x=>x.threadRoot===m.id).length,...(m.reply?{reply:items.some(x=>x.id===m.reply.id)?{id:m.reply.id,author:items.find(x=>x.id===m.reply.id).author,text:items.find(x=>x.id===m.reply.id).text}:{id:m.reply.id,author:null,text:null}}:{})}));}
 function read(path,data){
  const url=new URL(path,'https://demo.invalid/'),key=keyOf(url.searchParams.get('lang'),url.searchParams.get('room')),route=url.pathname.slice(1);
  if(data.rooms)data={...data,rooms:data.rooms.map(r=>({...r,locked:r.room==='ann'?1:0}))};
  if(['snapshot','history','messages'].includes(route)&&Array.isArray(data.messages)){
   if(!samples.has(key)&&!url.searchParams.has('thread'))samples.set(key,data.messages.map(m=>({...m,reactions:[...(m.reactions||[])]})));
   let messages=feed(key,Number(url.searchParams.get('thread')||0));
   if(url.searchParams.has('before'))messages=messages.filter(m=>m.id<Number(url.searchParams.get('before')));
   if(url.searchParams.has('day'))messages=messages.filter(m=>new Date(m.createdAt).toLocaleDateString('en-CA')===url.searchParams.get('day'));
   data={...data,messages};
  }
  if(route==='search'){const q=(url.searchParams.get('q')||'').trim().toLowerCase(),messages=[];if(q)for(const [k]of drafts){const [lang,room]=k.split('/');for(const m of all(k))if(m.mine&&m.text.toLowerCase().includes(q))messages.push({...m,lang,room})}data={...data,messages,users:[]};}
  if(route==='edit')return {edits:edits.get(Number(url.searchParams.get('id')))||[]};
  return data;
 }
 function find(id,lang,room){const key=keyOf(lang,room),there=all(key).find(m=>m.id===id);if(there)return {key,m:there};if(id>1000)for(const k of drafts.keys()){const m=all(k).find(m=>m.id===id);if(m)return {key:k,m}}return null}
 function write(path,body,context={}){
  if(path==='activity'||path==='read'||path==='inbox')return {ok:true};
  if(path==='messages'){
   if(!body||!valid(body.lang,body.room))return reject();
   const text=typeof body.text==='string'?body.text.trim():'';if(!text||text.length>700)return reject('invalid_message');
   const key=keyOf(body.lang,body.room),list=drafts.get(key)||[],client=key+'/'+(body.clientId||'');
   if(body.clientId&&seen.has(client))return {ok:true,message:seen.get(client)};
   const root=body.threadRoot?all(key).find(m=>m.id===body.threadRoot&&!m.threadRoot):null;
   const parent=body.replyTo?all(key).find(m=>m.id===body.replyTo):null;
   if(body.threadRoot&&!root||body.replyTo&&(!parent||(parent.threadRoot||0)!==(root?.id||0)))return reject('invalid_message');
   const message={id:++sequence,text,createdAt:Date.now(),author:names[body.lang],authorId:'ui-preview',role:'member',mine:true,canDelete:true,reactions:[],threadCount:0,...(root?{threadRoot:root.id}:{}),...(parent?{reply:{id:parent.id,author:parent.author,text:parent.text}}:{})};
   drafts.set(key,[...list,message].slice(-60));if(body.clientId)seen.set(client,message);if(seen.size>500)seen.delete(seen.keys().next().value);return {ok:true,message};
  }
  if(!['reactions','edit','delete','report'].includes(path)||!body)return reject();
  const found=find(body.id,context.lang,context.room);if(!found||!valid(...found.key.split('/')))return reject();
  const {key,m}=found;
  if(path==='reactions'){
   if(!allowedReactions.includes(body.emoji)||typeof body.active!=='boolean')return reject('invalid_reaction');
   m.reactions=(m.reactions||[]).filter(r=>r.emoji!==body.emoji);
   if(body.active)m.reactions.push({emoji:body.emoji,count:1,mine:true});return {ok:true};
  }
  if(path==='edit'){
   if(!m.mine||typeof body.text!=='string'||!body.text.trim()||body.text.length>700)return reject('invalid_message');
   const history=edits.get(m.id)||[];edits.set(m.id,[{old_text:m.text,edited_at:Date.now()},...history].slice(0,10));m.text=body.text.trim();m.editedAt=Date.now();return {ok:true};
  }
  if(path==='delete'&&!m.mine||path==='report'&&m.mine)return reject();
  if(!hidden.has(key))hidden.set(key,new Set());hidden.get(key).add(m.id);return {ok:true};
 }
 return {read,write,show:(lang,room)=>feed(keyOf(lang,room)),label:lang=>labels[lang]||labels.en,sent:lang=>sent[lang]||sent.en};
}`;
// The account dialog deliberately omits allow-forms. Browser form submission
// is blocked before a native submit event fires. Route ONLY the demo message
// buttons to their local event handlers; no navigation or network POST occurs.
export const LOCAL_FORM_SOURCE = String.raw`function installDemoFormControls(doc){
 const isMessageForm=form=>!!form?.matches?.('#send-form,.split-composer,.thread-composer');
 function submit(form){
  if(!isMessageForm(form)||form.querySelector('button[type=submit]')?.disabled)return;
  form.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));
 }
 doc.addEventListener('click',event=>{
  const button=event.target?.closest?.('button[type=submit]');
  const form=button?.form;
  if(!isMessageForm(form))return;
  event.preventDefault();
  if(!button.disabled)submit(form);
 },true);
 return submit;
}`;
// UI-only helpers. No account data, membership, or network access is added.
export const STUDIO_UI_SOURCE = String.raw`function installStudioChrome(){
 const language={
  az:['Ağ','Qara','OTAQ MƏLUMATI','Fizika, öyrənmə və fikir mübadiləsi üçün məkan.','Yerli sınaq','Mesajlar yalnız bu ekranda görünür.','Otaq alətləri','Axtarış'],
  tr:['Açık','Koyu','ODA BİLGİSİ','Fizik, öğrenme ve fikir paylaşımı için bir alan.','Yerel demo','Mesajlar yalnızca bu ekranda görünür.','Oda araçları','Ara'],
  en:['Light','Dark','ROOM OVERVIEW','A space for physics, learning and exchanging ideas.','Local preview','Messages are visible only on this screen.','Room tools','Search'],
  ru:['Светлая','Тёмная','О КОМНАТЕ','Пространство для физики, обучения и обмена идеями.','Локальное демо','Сообщения видны только на этом экране.','Инструменты','Поиск'],
  fr:['Clair','Sombre','À PROPOS DU SALON','Un espace pour la physique, apprendre et échanger des idées.','Démo locale','Les messages sont visibles uniquement ici.','Outils du salon','Recherche']
 };
 const palette=language[lang]||language.en;
 let picker=document.getElementById('atlas-theme-picker');
 if(!picker){
  picker=el('div');picker.id='atlas-theme-picker';picker.setAttribute('role','group');document.querySelector('.navtools').prepend(picker);
  for(const [key,path] of [['studio-light','<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19"/>'],['studio-dark','<path d="M20.6 14A8.8 8.8 0 0 1 10 3.4 8.8 8.8 0 1 0 20.6 14Z"/>']]){
   const button=btn('',()=>{preferences.theme=key;applyPreferences()},'studio-theme-button');button.dataset.themeChoice=key;button.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">'+path+'</svg>';picker.append(button);
  }
 }
 picker.setAttribute('aria-label',t('theme'));
 Array.from(picker.children).forEach((button,index)=>{button.title=palette[index];button.setAttribute('aria-label',palette[index]);button.setAttribute('aria-pressed',String(preferences.theme===button.dataset.themeChoice))});
 const focusLabels={az:['Tam ekran söhbət','Normal görünüş'],tr:['Tam ekran sohbet','Normal görünüm'],en:['Full-width chat','Normal view'],ru:['Чат на весь экран','Обычный вид'],fr:['Chat plein écran','Vue normale']};
 const focusText=(focusLabels[lang]||focusLabels.en)[preferences.focus?1:0];
 let focusButton=document.getElementById('atlas-focus-toggle');
 if(!focusButton){
  focusButton=btn('',()=>{preferences.focus=!preferences.focus;closeRooms();applyPreferences()},'icon-btn');
  focusButton.id='atlas-focus-toggle';$('room-tools').before(focusButton);
 }
 focusButton.setAttribute('aria-pressed',String(!!preferences.focus));focusButton.setAttribute('aria-label',focusText);focusButton.title=focusText;
 focusButton.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(preferences.focus?'<path d="M4 9h5V4m11 5h-5V4M4 15h5v5m11-5h-5v5"/>':'<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>')+'</svg>';
 let panel=document.getElementById('atlas-room-context');
 if(!panel){panel=el('aside','atlas-room-context');panel.id='atlas-room-context';$('workspace').append(panel)}
 panel.setAttribute('aria-label',palette[2]);
 const contextKey=lang+'/'+room;if(panel.dataset.contextKey===contextKey)return;panel.dataset.contextKey=contextKey;
 const cover=el('div','context-cover');cover.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">'+(glyphs[roomIDs.indexOf(room)]||glyphs[1])+'</svg>';
 const status=el('div','context-status'),statusText=el('div');statusText.append(el('strong','',palette[4]),el('small','',palette[5]));status.append(statusText);
 const tools=btn('',()=>roomMenu(),'context-action');tools.innerHTML=svg('more');tools.append(el('span','',palette[6]));
 const search=btn('',()=>openSearch(),'context-action');search.innerHTML=svg('search');search.append(el('span','',palette[7]));
 panel.replaceChildren(el('span','context-kicker',palette[2]),cover,el('h2','',titleRoom(lang,room)),el('p','context-description',palette[3]),status,tools,search);
}`;
export function patchPreviewScript(source){
 source=source.replace(/\r\n/g,"\n");
 const edits=[
  ['async function api(path,body){',`const localRoomPreview=(${LOCAL_PREVIEW_SOURCE})();\nconst localDemoSubmit=(${LOCAL_FORM_SOURCE})(document);\nasync function api(path,body){\n if(body!==undefined){const result=localRoomPreview.write(path,body,{lang,room});if(['messages','reactions','edit','delete','report'].includes(path)){historyMode=false;olderMessages=[];renderMessages(localRoomPreview.show(lang,room),true);}return result;}
 if(path.startsWith('edit?')||path.startsWith('search?'))return localRoomPreview.read(path,{});`],
  [' return data\n}', ' return localRoomPreview.read(path,data)\n}'],
  ["$('room-meta').textContent=LANG[lang][1]+' · '+t('local_server');$('guard-hint').textContent='Atlas Guard · '+t('respect');", "$('room-meta').textContent=LANG[lang][1]+' · '+localRoomPreview.label(lang);$('guard-hint').textContent=localRoomPreview.label(lang);"],
  ["$('send-form').requestSubmit()", "localDemoSubmit($('send-form'))"],
  ['showNote();tone();await refresh()', "showNote();$('notice').textContent=localRoomPreview.sent(lang);tone();await refresh()"],
  ['function persist(){if(!user)return;try{localStorage.setItem(storageKey(),JSON.stringify({preferences,drafts,saved,muted}))}catch{}}','function persist(){}'],
 ];
 // If the private asset has changed unexpectedly, fall back to locked rooms.
 if(edits.some(([needle])=>source.split(needle).length!==2))return source;
 const patched=edits.reduce((code,[needle,replacement])=>code.replace(needle,replacement),source);
 // Theme presentation is deliberately independent of the local-message patch.
 const themed=patched
 .replaceAll("theme:'matrix',compact:false","theme:'studio-light',compact:false")
 .replace(/\[\['matrix','Neon Matrix'\](?:,\['[^']+','[^']+'\])*\]/,"[['studio-light','Atlas Light'],['studio-dark','Atlas Dark']]");
 const uiHooks=[
  ["function applyPreferences(){const root=", "function applyPreferences(){if(preferences.theme!=='studio-dark')preferences.theme='studio-light';installStudioChrome();const root="],
  ["function renderNav(){","function renderNav(){installStudioChrome();"],
  ["function openSettings(){",STUDIO_UI_SOURCE+"\nfunction openSettings(){"]
 ];
 // An unexpected private asset revision must not leave half-installed UI hooks.
 return uiHooks.every(([needle])=>themed.split(needle).length===2)
  ?uiHooks.reduce((code,[needle,replacement])=>code.replace(needle,replacement),themed):themed;
}
function previewApi(suffix,url,method){
 if(method!=='GET')return json({error:'room_locked'},403);
 const lang=url.searchParams.get('lang');
 const room=url.searchParams.get('room');
 const valid=langs.includes(lang)&&roomIds.includes(room);
 const messages=valid?[{id:1,text:examples[lang],createdAt:Date.now(),author:'Atlas · Demo',authorId:'demo-only',role:'member',mine:false,reactions:[],threadCount:0}]:[];
 switch(suffix){
  case 'api/health':return json({ok:true,privateBeta:true,preview:true,aiConfigured:false,live:false});
  case 'api/me':return json({user});
  case 'api/rooms':return json({rooms});
  case 'api/snapshot':return valid?json({user,rooms,messages,pin:null,activity:[],inboxCount:0}):json({error:'invalid_room'},400);
  case 'api/history':case 'api/messages':return valid?json({messages:url.searchParams.has('thread')?[]:messages}):json({error:'invalid_room'},400);
  case 'api/inbox':return json({items:[]});
  case 'api/search':return json({messages:[],users:[],results:[]});
  case 'api/social/feed':return json({posts:[],categories:[]});
  case 'api/social/requests':return json({requests:[]});
  case 'api/social/blocks':case 'api/social/sessions':return json({items:[]});
  case 'api/social/notes':return json({notes:[]});
  default:return json({error:'room_locked'},403);
 }
}
export async function communityGateway(request,env){
 const url=new URL(request.url);
 if(!url.pathname.startsWith(PREFIX))return denied();
 const live=env.ATLAS_COMMUNITY_LIVE==='1';
 const phase=live&&env.ATLAS_COMMUNITY_PHASE2==='1'?'2':live&&env.ATLAS_COMMUNITY_PHASE1==='1'?'1':null;
 const identity=await communityIdentity(request,env,Boolean(phase));
 if(!identity)return denied();
 const suffix=url.pathname.slice(PREFIX.length);
 if(phase){
  if(suffix.startsWith('api/'))return communityTransport(request,env,identity.subject,identity.recipient,phase);
  const page=suffix===''||suffix==='index.html'||suffix===phaseFile;
  const modulePrefix='atlas-community-phase'+phase+'/';
  const moduleName=suffix.startsWith(modulePrefix)?suffix.slice(modulePrefix.length):suffix;
  if(!['GET','HEAD'].includes(request.method)||!page&&!phaseModules.has(moduleName))return denied();
  url.pathname=moduleName==='comm-i18n.js'?'/i18n.js':'/phase'+phase+'/'+(page?phaseFile:moduleName);
  url.search='';
  const local=phase==='2' && env.ASSETS;
  if(local)url.pathname=page?'/'+phaseFile:'/atlas-community-phase2/'+moduleName;
  const asset=await (local||env.ATLAS_COMMUNITY).fetch(new Request(url,{method:request.method,redirect:'manual'}));
  if(!asset.ok)return denied();
  const mime=asset.headers.get('Content-Type')||'';
  if(page ? !/^text\/html(?:;|$)/i.test(mime) : !/^(?:text|application)\/javascript(?:;|$)/i.test(mime))return denied();
  const out=new Headers(asset.headers);
  for(const [key,value] of Object.entries(headers))out.set(key,value);
  out.delete('Set-Cookie');
  if(page){
   out.set('X-Frame-Options','SAMEORIGIN');
   out.set('Content-Security-Policy',"default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; media-src 'self' blob:; connect-src 'self' wss://physatlasphysics.com; frame-ancestors 'self'; base-uri 'none'; form-action 'self'; object-src 'none'");
  }
  return new Response(asset.body,{status:asset.status,headers:out});
 }
 if(suffix.startsWith('api/'))return live?communityTransport(request,env,identity):previewApi(suffix,url,request.method);
 if(!['GET','HEAD'].includes(request.method)||!['','index.html','app.js','i18n.js','tools.js','social.js','style.css','doodle.svg'].includes(suffix))return denied();
 url.pathname='/'+suffix;url.search='';
 // Do not forward any credentials or identifying request headers.
 const result=await env.ATLAS_COMMUNITY.fetch(new Request(url,{method:request.method}));
 const out=new Headers(result.headers);
 for(const [key,value] of Object.entries(headers))out.set(key,value);
 out.delete('Set-Cookie');
 if(suffix===''||suffix==='index.html'){
  out.set('X-Frame-Options','SAMEORIGIN');
  const policy=out.get('Content-Security-Policy');if(policy)out.set('Content-Security-Policy',policy.replace(/frame-ancestors\s+'none'/i,"frame-ancestors 'self'"));
  if(live&&result.ok&&request.method==='GET'){
   out.delete('Content-Length');out.delete('Content-Encoding');out.delete('ETag');
   return new Response((await result.text()).replace(/\b(src|href)="\/(?!\/)/g,'$1="'+PREFIX),{status:200,headers:out});
  }
 }
 if(!live&&suffix==='style.css'&&result.ok&&request.method==='GET'){
  out.delete('Content-Length');out.delete('Content-Encoding');out.delete('ETag');
  out.set('Content-Type','text/css; charset=utf-8');
  return new Response((await result.text())+'\n'+ORBITAL_CSS,{status:200,headers:out});
 }
 if(suffix==='app.js'&&result.ok&&request.method==='GET'){
  out.delete('Content-Length');out.delete('Content-Encoding');out.delete('ETag');
  const source=await result.text();
  return new Response(live?source.replaceAll("'/api/","'./api/"):patchPreviewScript(source),{status:200,headers:out});
 }
 return new Response(result.body,{status:result.status,headers:out});
}
