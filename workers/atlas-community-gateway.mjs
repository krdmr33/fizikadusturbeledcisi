// Main PhysAtlas Worker forwards only authenticated, allowlisted beta requests.
// Neither the list nor credentials are included in the public repository.
import {communityAllowed} from './atlas-account.mjs';
export const PREFIX='/_atlas-community/';
const denied=()=>new Response('Not found',{status:404,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow','X-Content-Type-Options':'nosniff'}});
export async function communityGateway(request,env){
 const url=new URL(request.url);
 if(!url.pathname.startsWith(PREFIX)||!await communityAllowed(request,env))return denied();
 const suffix=url.pathname.slice(PREFIX.length);
 if(suffix.includes('..')||suffix.includes('%')||suffix.includes('\\')||!(suffix===''||['index.html','app.js','i18n.js','tools.js','social.js','style.css','doodle.svg'].includes(suffix)||suffix.startsWith('api/')))return denied();
 url.pathname='/'+suffix;
 const headers=new Headers(request.headers);
 // Forward only the community session, never the main site's Google/account cookies.
 const session=(headers.get('cookie')||'').split(';').map(x=>x.trim()).find(x=>/^atlas_session=[a-f0-9]{64}$/.test(x));
 if(session)headers.set('cookie',session);else headers.delete('cookie');
 headers.delete('authorization');
 const result=await env.ATLAS_COMMUNITY.fetch(new Request(url,{method:request.method,headers,...(['GET','HEAD'].includes(request.method)?{}:{body:request.body,duplex:'half'})}));
 const out=new Headers(result.headers);
 out.set('Cache-Control','no-store');
 out.set('X-Robots-Tag','noindex, nofollow');
 const cookie=out.get('Set-Cookie');
 if(cookie)out.set('Set-Cookie',cookie.replace(/\bPath=\/(?:;|$)/i,'Path='+PREFIX+';'));
 if(suffix===''||suffix==='index.html'){
  out.set('X-Frame-Options','SAMEORIGIN');
  const policy=out.get('Content-Security-Policy');if(policy)out.set('Content-Security-Policy',policy.replace(/frame-ancestors\s+'none'/i,"frame-ancestors 'self'"));
 }
 return new Response(result.body,{status:result.status,headers:out});
}
