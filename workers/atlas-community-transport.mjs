const cookieName='__Secure-atlas-community-link';
const scope='/_atlas-community/';
const encoder=new TextEncoder();
const MAX_BODY=16*1024;

async function signingKey(secret){
 return crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
}
function payload(identity,token,phase){
 return encoder.encode(JSON.stringify([phase==='2'?'physatlas-community-phase-two':'physatlas-community-v1',identity,token]));
}
function hex(bytes){
 return [...new Uint8Array(bytes)].map(byte=>byte.toString(16).padStart(2,'0')).join('');
}
async function linkedToken(request,identity,key,phase){
 const value=request.headers.get('Cookie')?.split(/;\s*/).find(pair=>pair.startsWith(cookieName+'='))?.slice(cookieName.length+1);
 if(!/^[0-9a-f]{64}\.[0-9a-f]{64}$/.test(value||''))return null;
 const [token,signature]=value.split('.');
 const bytes=Uint8Array.from(signature.match(/../g),octet=>parseInt(octet,16));
 return await crypto.subtle.verify('HMAC',key,bytes,payload(identity,token,phase))?token:null;
}
function scopedCookie(value,maxAge){
 return cookieName+'='+value+'; Path='+scope+'; Secure; HttpOnly; SameSite=Strict; Max-Age='+maxAge;
}
const responseHeaders={'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow',
 'X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'; sandbox"};
const error=(name,status)=>Response.json({error:name},{status,headers:responseHeaders});
const isJSON=value=>/^application\/json(?:\s*;|$)/i.test(value||'');
async function boundedBody(request){
 if(Number(request.headers.get('Content-Length'))>MAX_BODY)return null;
 const reader=request.body?.getReader();
 if(!reader)return new Uint8Array();
 const buffer=new Uint8Array(MAX_BODY);
 let length=0;
 try{
  while(true){
   const {done,value}=await reader.read();
   if(done)return buffer.subarray(0,length);
   if(length+value.byteLength>MAX_BODY){
    await reader.cancel();
    return null;
   }
   buffer.set(value,length);
   length+=value.byteLength;
  }
 }finally{reader.releaseLock()}
}

export async function communityTransport(request,env,identity,recipient=null,phase='1'){
 const target=new URL(request.url);
 const route=target.pathname.slice(scope.length);
 const {method}=request;
 const upgrade=route==='api/live'&&request.headers.get('Upgrade')?.toLowerCase()==='websocket';
 if(!['GET','POST'].includes(method)||!/^api\/[a-z]+(?:\/[a-z-]+)*$/.test(route))return error('not_found',404);
 if((method==='POST'||upgrade)&&(request.headers.get('Origin')!==target.origin||request.headers.get('Sec-Fetch-Site')==='cross-site'))return error('origin_denied',403);
 const key=await signingKey(env.ATLAS_SESSION_SECRET);
 const token=await linkedToken(request,identity,key,phase);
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
 let body;
 if(method==='POST'){
  const contentType=request.headers.get('Content-Type');
  if(!isJSON(contentType))return error('invalid_type',415);
  try{body=await boundedBody(request)}catch{return error('invalid_message',400)}
  if(!body)return error('payload_too_large',413);
  outgoing.set('Origin',target.origin);
  outgoing.set('Content-Type',contentType);
 }
 if(phase==='2'){
  // Legacy services ignore the phase headers. Check readiness before forwarding credentials or writes.
  const healthURL=new URL('/api/health',target);
  const healthHeaders=new Headers({'X-Atlas-Phase':'2','X-Atlas-Account':outgoing.get('X-Atlas-Account')});
  let health;
  try{
   const response=await env.ATLAS_COMMUNITY.fetch(new Request(healthURL,{headers:healthHeaders,redirect:'manual'}));
   if(response.ok&&isJSON(response.headers.get('Content-Type')))health=await response.json();
  }catch{}
  if(health?.phase!==2||health.ok!==true||health.aiConfigured!==true||health.aiRequired!==true){
   return error('phase_unavailable',503);
  }
  if(route==='api/health')return Response.json(health,{headers:responseHeaders});
 }
 target.pathname='/'+route;
 const options={method,headers:outgoing,redirect:'manual',body};
 let result;
 try{result=await env.ATLAS_COMMUNITY.fetch(new Request(target,options))}
 catch{return error('unavailable',502)}
 if(upgrade&&result.status===101)return result;
 if(result.status>=300&&result.status<400||!isJSON(result.headers.get('Content-Type'))){
  return error('unavailable',502);
 }
 const headers=new Headers(responseHeaders);
 headers.set('Content-Type','application/json; charset=utf-8');
 const returnedCookie=result.headers.get('Set-Cookie')||'';
 const issuedToken=returnedCookie.match(/^atlas_session=([0-9a-f]{64});/i)?.[1];
 const age=Number(returnedCookie.match(/(?:^|;)\s*Max-Age=(\d+)(?:;|$)/i)?.[1]);
 if(result.ok&&issuedToken&&(route==='api/login'||route==='api/session/remember')&&age>0){
  const proof=hex(await crypto.subtle.sign('HMAC',key,payload(identity,issuedToken,phase)));
  headers.set('Set-Cookie',scopedCookie(issuedToken+'.'+proof,Math.min(age,30*86400)));
 }else if(route==='api/logout'&&result.ok){
  headers.set('Set-Cookie',scopedCookie('',0));
 }
 return new Response(result.body,{status:result.status,headers});
}
