// Allowlisted Atlas Community interface preview with browser-only room simulation.
// The private service serves static assets only; no real accounts, messages,
// cookies, or mutation requests are sent to the private worker.
import {communityAllowed} from './atlas-account.mjs';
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
const previewStarted=Date.now();
// The browser receives only this self-contained implementation. It cannot
// access D1, service bindings, credentials, storage, or a network API.
export const LOCAL_PREVIEW_SOURCE = String.raw`function createLocalRoomPreview(){
 const languages=['az','tr','en','ru','fr'],ids=['general','physics','study','science','ideas'];
 const labels={az:'Yerli demo · Mesajlar heç kimə göndərilmir',tr:'Yerel demo · Mesajlar gönderilmez',en:'Local demo · Messages are not sent',ru:'Локальное демо · Сообщения не отправляются',fr:'Démo locale · Messages non envoyés'};
 const drafts=new Map();let sequence=1000;
 function reject(){const error=new Error('room_locked');error.data={error:'room_locked'};error.status=403;throw error;}
 function read(path,data){
  const url=new URL(path,'https://demo.invalid/');const key=url.searchParams.get('lang')+'/'+url.searchParams.get('room');
  if(data.rooms)data={...data,rooms:data.rooms.map(r=>({...r,locked:r.room==='ann'?1:0}))};
  if(['snapshot','history','messages'].includes(url.pathname.slice(1))&&Array.isArray(data.messages)&&!url.searchParams.has('thread')&&!url.searchParams.has('before'))data={...data,messages:[...data.messages,...(drafts.get(key)||[])]};
  return data;
 }
 function write(path,body){
  if(path==='activity'||path==='read')return {ok:true};
  if(path!=='messages'||!body||!languages.includes(body.lang)||!ids.includes(body.room)||body.threadRoot)return reject();
  const value=typeof body.text==='string'?body.text.trim():'';if(!value||value.length>700)return reject();
  const key=body.lang+'/'+body.room,list=drafts.get(key)||[];
  const message={id:++sequence,text:value,createdAt:Date.now(),author:'Demo · You',authorId:'ui-preview',role:'member',mine:true,reactions:[],threadCount:0};
  drafts.set(key,[...list,message].slice(-40));return {ok:true,message};
 }
 return {read,write,label:lang=>labels[lang]||labels.en};
}`;
export function patchPreviewScript(source){
 source=source.replace(/\r\n/g,"\n");
 const edits=[
  ['async function api(path,body){',`const localRoomPreview=(${LOCAL_PREVIEW_SOURCE})();\nasync function api(path,body){\n if(body!==undefined)return localRoomPreview.write(path,body);`],
  [' return data\n}', ' return localRoomPreview.read(path,data)\n}'],
  ["$('room-meta').textContent=LANG[lang][1]+' · '+t('local_server');$('guard-hint').textContent='Atlas Guard · '+t('respect');", "$('room-meta').textContent=LANG[lang][1]+' · '+localRoomPreview.label(lang);$('guard-hint').textContent=localRoomPreview.label(lang);"],
  ['function persist(){if(!user)return;try{localStorage.setItem(storageKey(),JSON.stringify({preferences,drafts,saved,muted}))}catch{}}','function persist(){}'],
 ];
 // If the private asset has changed unexpectedly, fall back to locked rooms.
 if(edits.some(([needle])=>source.split(needle).length!==2))return source;
 return edits.reduce((code,[needle,replacement])=>code.replace(needle,replacement),source);
}
function previewApi(suffix,url,method){
 if(method!=='GET')return json({error:'room_locked'},403);
 const lang=url.searchParams.get('lang');
 const room=url.searchParams.get('room');
 const valid=langs.includes(lang)&&roomIds.includes(room);
 const messages=valid?[{id:1,text:examples[lang],createdAt:previewStarted,author:'Atlas · Demo',authorId:'demo-only',role:'member',mine:false,reactions:[],threadCount:0}]:[];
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
 if(suffix==='app.js'&&result.ok&&request.method==='GET'){
  out.delete('Content-Length');out.delete('Content-Encoding');out.delete('ETag');
  return new Response(patchPreviewScript(await result.text()),{status:200,headers:out});
 }
 return new Response(result.body,{status:result.status,headers:out});
}
