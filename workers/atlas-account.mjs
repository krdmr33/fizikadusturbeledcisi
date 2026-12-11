import {progress} from "./atlas-progress.mjs";
// Google OIDC authorization-code flow. No Google tokens are retained.
const ORIGIN="https://physatlasphysics.com", PATH="/api/account/";
const SESSION="__Host-pa_session", FLOW="__Host-pa_flow";
const enc=new TextEncoder(), dec=new TextDecoder();
const b64=b=>btoa(String.fromCharCode(...b)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const un64=s=>Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0));
const random=()=>b64(crypto.getRandomValues(new Uint8Array(32)));
const cookie=(name,value,age)=>name+"="+value+"; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age="+age;
const read=(r,n)=>r.headers.get("Cookie")?.split(/;\s*/).find(x=>x.startsWith(n+"="))?.slice(n.length+1);
const configured=e=>!!(e.GOOGLE_CLIENT_ID&&e.GOOGLE_CLIENT_SECRET&&typeof e.ATLAS_SESSION_SECRET==="string"&&e.ATLAS_SESSION_SECRET.length>=32);
async function key(e){return crypto.subtle.importKey("raw",await crypto.subtle.digest("SHA-256",enc.encode(e.ATLAS_SESSION_SECRET)),{name:"AES-GCM"},false,["encrypt","decrypt"])}
async function seal(e,data,purpose){const iv=crypto.getRandomValues(new Uint8Array(12));const ciphertext=await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:enc.encode(purpose)},await key(e),enc.encode(JSON.stringify(data)));return b64(iv)+"."+b64(new Uint8Array(ciphertext))}
async function open(e,value,purpose){try{if(!value||value.length>4000)return null;const [iv,body]=value.split(".");const bytes=await crypto.subtle.decrypt({name:"AES-GCM",iv:un64(iv),additionalData:enc.encode(purpose)},await key(e),un64(body));const data=JSON.parse(dec.decode(bytes));return data.exp>Date.now()?data:null}catch{return null}}
function safeReturn(s){try{const url=new URL(s||"/",ORIGIN);return url.origin===ORIGIN&&!url.pathname.startsWith("//")&&!url.pathname.startsWith("/api/")?url.pathname+url.search+url.hash:"/"}catch{return "/"}}
const headers=()=>new Headers({"Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer"});
function json(data,status=200){return Response.json(data,{status,headers:headers()})}
function redirect(location,cookies=[]){const h=headers();h.set("Location",location);for(const c of cookies)h.append("Set-Cookie",c);return new Response(null,{status:303,headers:h})}
function errorPage(dest){const url=new URL(safeReturn(dest),ORIGIN);url.searchParams.set("atlasAccount","error");return redirect(url.href,[cookie(FLOW,"",0)])}
function picture(s){try{const u=new URL(s);return u.protocol==="https:"&&u.hostname==="lh3.googleusercontent.com"&&s.length<600?s:""}catch{return ""}}
async function permittedCommunity(session,env){
 if(!session||env.ATLAS_COMMUNITY_BETA!=="1"||!env.ATLAS_COMMUNITY||typeof env.ATLAS_COMMUNITY_ALLOWLIST!=="string")return false;
 try{const allow=JSON.parse(env.ATLAS_COMMUNITY_ALLOWLIST);return Array.isArray(allow)&&allow.length<=10&&allow.some(x=>typeof x==="string"&&x.toLowerCase()===session.profile?.email?.toLowerCase())}catch{return false}
}
export async function communityAllowed(request,env){
 return Boolean(await communityIdentity(request,env));
}
export async function communityIdentity(request,env,includeRecipient=false){
 if(new URL(request.url).origin!==ORIGIN||!configured(env))return null;
 const session=await open(env,read(request,SESSION),"session");
 if(!await permittedCommunity(session,env))return null;
 if(!includeRecipient)return session.sub;
 const recipient=await crypto.subtle.digest("SHA-256",enc.encode(session.profile.email.trim().toLowerCase()));
 return {subject:session.sub,recipient:[...new Uint8Array(recipient)].map(value=>value.toString(16).padStart(2,"0")).join("")};
}
export async function account(request,env){
 const url=new URL(request.url), route=url.pathname.slice(PATH.length);
 if(url.origin!==ORIGIN)return json({error:"origin"},403);
 if(route==="me"&&request.method==="GET"){
  const session=configured(env)?await open(env,read(request,SESSION),"session"):null;
  const communityBeta=await permittedCommunity(session,env);
  return json({configured:configured(env),profile:session?.profile??null,communityBeta,
   ...(communityBeta&&env.ATLAS_COMMUNITY_LIVE==="1"?{communityLive:true}:{})});
 }
 if(!configured(env))return json({error:"not_configured"},503);
 if(route==="progress")return progress(request,env,await open(env,read(request,SESSION),"session"),ORIGIN);
 if(route==="start"&&request.method==="GET"){
  const state=random(), verifier=random(), dest=safeReturn(url.searchParams.get("return"));
  const challenge=b64(new Uint8Array(await crypto.subtle.digest("SHA-256",enc.encode(verifier))));
  const flow=await seal(env,{state,verifier,dest,exp:Date.now()+600000},"flow");
  const auth=new URL("https://accounts.google.com/o/oauth2/v2/auth");
  auth.search=new URLSearchParams({client_id:env.GOOGLE_CLIENT_ID,redirect_uri:ORIGIN+PATH+"callback",response_type:"code",scope:"openid email profile",state,code_challenge:challenge,code_challenge_method:"S256",prompt:"select_account"}).toString();
  return redirect(auth.href,[cookie(FLOW,flow,600)]);
 }
 if(route==="callback"&&request.method==="GET"){
  const flow=await open(env,read(request,FLOW),"flow");
  if(!flow||url.searchParams.get("state")!==flow.state||!url.searchParams.get("code"))return errorPage(flow?.dest);
  try{
   const token=await fetch("https://oauth2.googleapis.com/token",{method:"POST",body:new URLSearchParams({code:url.searchParams.get("code"),client_id:env.GOOGLE_CLIENT_ID,client_secret:env.GOOGLE_CLIENT_SECRET,redirect_uri:ORIGIN+PATH+"callback",grant_type:"authorization_code",code_verifier:flow.verifier})});
   if(!token.ok)throw Error("token");
   const t=await token.json();if(typeof t.access_token!=="string")throw Error("token");
   const info=await fetch("https://openidconnect.googleapis.com/v1/userinfo",{headers:{Authorization:"Bearer "+t.access_token}});
   if(!info.ok)throw Error("profile");
   const u=await info.json();
   if(typeof u.sub!=="string"||typeof u.email!=="string"||u.email_verified!==true)throw Error("identity");
   const profile={name:String(u.name||"").slice(0,140),email:u.email.slice(0,254),picture:picture(u.picture)};
   const lifetime=86400*7, session=await seal(env,{sub:u.sub,profile,exp:Date.now()+lifetime*1000},"session");
   return redirect(safeReturn(flow.dest),[cookie(FLOW,"",0),cookie(SESSION,session,lifetime)]);
  }catch{return errorPage(flow.dest)}
 }
 if(route==="logout"&&request.method==="POST"){
  if(request.headers.get("Origin")!==ORIGIN)return json({error:"origin"},403);
  const h=headers();h.append("Set-Cookie",cookie(SESSION,"",0));h.append("Set-Cookie",cookie(FLOW,"",0));return Response.json({ok:true},{headers:h});
 }
 return json({error:"not_found"},404);
}

