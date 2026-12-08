// Read-only, allowlisted Atlas Community interface preview.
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
const user={id:'ui-preview',name:'UI Preview · Read only',role:'member',warnings:0,restrictedUntil:0,banned:false};
const examples={
 az:'Atlas Community interfeys sınağı. Bu nümunə mesajdır; canlı mesajlaşma bağlıdır.',
 tr:'Atlas Community arayüz testi. Bu bir örnek mesajdır; canlı mesajlaşma kapalıdır.',
 en:'Atlas Community interface preview. This is a sample message; live messaging is disabled.',
 ru:'Предварительный просмотр Atlas Community. Это пример сообщения; отправка отключена.',
 fr:'Aperçu de l’interface Atlas Community. Ceci est un exemple ; la messagerie est désactivée.'
};
const previewStarted=Date.now();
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
 return new Response(result.body,{status:result.status,headers:out});
}
