// Allowlisted Atlas Community interface preview with browser-only room simulation.
// The private service serves static assets only; no real accounts, messages,
// cookies, or mutation requests are sent to the private worker.
import {communityAllowed} from './atlas-account.mjs';
import {ORBITAL_CSS} from './atlas-community-orbital.mjs';
export const PREFIX='/_atlas-community/';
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
 return patched.replaceAll("theme:'matrix',compact:false","theme:'orbital',compact:false").replace("[['matrix','Neon Matrix'],","[['orbital','Atlas Orbital'],['matrix','Neon Matrix'],");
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
 if(!url.pathname.startsWith(PREFIX)||!await communityAllowed(request,env))return denied();
 const suffix=url.pathname.slice(PREFIX.length);
 if(suffix.startsWith('api/'))return previewApi(suffix,url,request.method);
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
 }
 if(suffix==='style.css'&&result.ok&&request.method==='GET'){
  out.delete('Content-Length');out.delete('Content-Encoding');out.delete('ETag');
  out.set('Content-Type','text/css; charset=utf-8');
  return new Response((await result.text())+'\n'+ORBITAL_CSS,{status:200,headers:out});
 }
 if(suffix==='app.js'&&result.ok&&request.method==='GET'){
  out.delete('Content-Length');out.delete('Content-Encoding');out.delete('ETag');
  return new Response(patchPreviewScript(await result.text()),{status:200,headers:out});
 }
 return new Response(result.body,{status:result.status,headers:out});
}
