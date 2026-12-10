const cookieName='__Secure-atlas-community-link';
const scope='/_atlas-community/';
const encoder=new TextEncoder();

async function signingKey(secret){
 return crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
}
function payload(identity,token){
 return encoder.encode(JSON.stringify(['physatlas-community-v1',identity,token]));
}
function hex(bytes){
 return [...new Uint8Array(bytes)].map(byte=>byte.toString(16).padStart(2,'0')).join('');
}
async function linkedToken(request,identity,key){
 const value=request.headers.get('Cookie')?.split(/;\s*/).find(pair=>pair.startsWith(cookieName+'='))?.slice(cookieName.length+1);
 if(!/^[0-9a-f]{64}\.[0-9a-f]{64}$/.test(value||''))return null;
 const [token,signature]=value.split('.');
 const bytes=Uint8Array.from(signature.match(/../g),octet=>parseInt(octet,16));
 return await crypto.subtle.verify('HMAC',key,bytes,payload(identity,token))?token:null;
}
function scopedCookie(value,maxAge){
 return cookieName+'='+value+'; Path='+scope+'; Secure; HttpOnly; SameSite=Strict; Max-Age='+maxAge;
}
const error=(name,status)=>Response.json({error:name},{status,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'}});

export async function communityTransport(request,env,identity,recipient=null,phase='1'){
 const target=new URL(request.url);
 const route=target.pathname.slice(scope.length);
 const {method}=request;
 const upgrade=route==='api/live'&&request.headers.get('Upgrade')?.toLowerCase()==='websocket';
 if(!['GET','POST'].includes(method)||!/^api\/[a-z]+(?:\/[a-z-]+)*$/.test(route))return error('not_found',404);
 if((method==='POST'||upgrade)&&(request.headers.get('Origin')!==target.origin||request.headers.get('Sec-Fetch-Site')==='cross-site'))return error('origin_denied',403);
 const key=await signingKey(env.ATLAS_SESSION_SECRET);
 const token=await linkedToken(request,identity,key);
 if(route!=='api/health'&&route!=='api/login'&&!token)return error('login_required',401);
 const outgoing=new Headers();
 if(token&&route!=='api/login')outgoing.set('Cookie','atlas_session='+token);
 if(recipient){
  outgoing.set('X-Atlas-Phase',phase);
  const accountKey=hex(await crypto.subtle.sign('HMAC',key,encoder.encode(JSON.stringify(['atlas-phase-one-account',identity]))));
  outgoing.set('X-Atlas-Account',accountKey);
  if(route==='api/login')outgoing.set('X-Atlas-Recipient',recipient);
 }
 if(upgrade){
  outgoing.set('Origin',target.origin);
  outgoing.set('Upgrade','websocket');
 }
 if(method==='POST'){
  outgoing.set('Origin',target.origin);
  const contentType=request.headers.get('Content-Type');
  if(contentType)outgoing.set('Content-Type',contentType);
 }
 target.pathname='/'+route;
 const options={method,headers:outgoing,...(method==='POST'?{body:request.body,duplex:'half'}:{})};
 const result=await env.ATLAS_COMMUNITY.fetch(new Request(target,options));
 if(upgrade&&result.status===101)return result;
 const headers=new Headers(result.headers);
 headers.set('Cache-Control','no-store');
 headers.set('X-Robots-Tag','noindex, nofollow');
 const returnedCookie=headers.get('Set-Cookie')||'';
 headers.delete('Set-Cookie');
 const issuedToken=returnedCookie.match(/^atlas_session=([0-9a-f]{64});/i)?.[1];
 const age=Number(returnedCookie.match(/(?:^|;)\s*Max-Age=(\d+)(?:;|$)/i)?.[1]);
 if(result.ok&&issuedToken&&(route==='api/login'||route==='api/session/remember')&&age>0){
  const proof=hex(await crypto.subtle.sign('HMAC',key,payload(identity,issuedToken)));
  headers.set('Set-Cookie',scopedCookie(issuedToken+'.'+proof,Math.min(age,30*86400)));
 }else if(route==='api/logout'&&result.ok){
  headers.set('Set-Cookie',scopedCookie('',0));
 }
 return new Response(result.body,{status:result.status,headers});
}
