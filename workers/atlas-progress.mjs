// Atlas Sync: authenticated, revisioned account snapshots. D1 binding is optional.
const KEYS=["physatlas.streak.v1","physatlas.daily.v42","physatlas.favorites.v1","physatlas.recent.v1","physatlas.notes.v1","physatlas.reading.v26"];
const MAX=1000000;
const record=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
const int=x=>Number.isSafeInteger(x)&&x>=0;
const safeKey=x=>typeof x==="string"&&x.length>0&&x.length<=10000&&!["__proto__","prototype","constructor"].includes(x)&&!x.includes("\0");
function valid(k,raw){
 if(typeof raw!=="string"||raw.length>MAX)return false;
 let v;try{v=JSON.parse(raw)}catch{return false}
 if(k===KEYS[0])return record(v)&&int(v.current)&&int(v.best)&&int(v.total)&&v.current<=v.best&&v.best<=v.total&&(v.last===null||int(v.last))&&(v.shown===null||int(v.shown))&&typeof v.enabled==="boolean";
 if(k===KEYS[1])return record(v)&&Object.keys(v).length<=10000&&Object.entries(v).every(([d,a])=>/^\d{1,7}$/.test(d)&&typeof a==="number"&&Number.isFinite(a));
 if(k===KEYS[2]||k===KEYS[3])return Array.isArray(v)&&v.length<=2000&&v.every(safeKey);
 if(k===KEYS[4])return record(v)&&Object.keys(v).length<=2000&&Object.entries(v).every(([a,b])=>safeKey(a)&&typeof b==="string");
 if(k===KEYS[5])return v===null||record(v)&&safeKey(v.topic)&&safeKey(v.card)&&typeof v.offset==="number"&&Number.isFinite(v.offset)&&v.offset>=0;
 return false;
}
const json=(data,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer"}});
const enc=new TextEncoder();
export async function accountTag(session){const bytes=new Uint8Array(await crypto.subtle.digest("SHA-256",enc.encode("physatlas-progress:"+session.sub)));return Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("")}
async function read(db,id){const row=await db.prepare("SELECT version, state FROM atlas_progress WHERE account_id = ?").bind(id).first();return row?{version:row.version,state:JSON.parse(row.state)}:{version:0,state:{}}}
export async function progress(request,env,session,origin){
 if(!session||typeof session.sub!=="string")return json({error:"unauthorized"},401);
 if(!env.ATLAS_PROGRESS)return json({error:"sync_not_configured"},503);
 const id=await accountTag(session);
 try{
  if(request.method==="GET")return json({account:id,...await read(env.ATLAS_PROGRESS,id)});
  if(request.method!=="PUT")return json({error:"method"},405);
  if(request.headers.get("Origin")!==origin||request.headers.get("X-Atlas-Account")!==id)return json({error:"account_mismatch"},403);
  if(!/^application\/json(?:\s*;|$)/i.test(request.headers.get("Content-Type")||""))return json({error:"content_type"},415);
  if(Number(request.headers.get("Content-Length"))>MAX)return json({error:"too_large"},413);
  const reader=request.body?.getReader();if(!reader)return json({error:"body"},400);
  let size=0;const parts=[];while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX){await reader.cancel();return json({error:"too_large"},413)}parts.push(value)}
  const bytes=new Uint8Array(size);let at=0;for(const part of parts){bytes.set(part,at);at+=part.length}
  let body;try{body=JSON.parse(new TextDecoder().decode(bytes))}catch{return json({error:"invalid_json"},400)}
  if(!record(body)||!int(body.version)||!record(body.state)||!Object.entries(body.state).every(([k,v])=>KEYS.includes(k)&&valid(k,v)))return json({error:"invalid_state"},400);
  const state=JSON.stringify(body.state);if(enc.encode(state).length>MAX)return json({error:"too_large"},413);
  const db=env.ATLAS_PROGRESS;
  const stmt=body.version===0?db.prepare("INSERT OR IGNORE INTO atlas_progress (account_id,version,state,updated_at) VALUES (?,1,?,unixepoch())").bind(id,state):db.prepare("UPDATE atlas_progress SET version=version+1,state=?,updated_at=unixepoch() WHERE account_id=? AND version=?").bind(state,id,body.version);
  const result=await stmt.run();if(result.meta.changes!==1)return json({error:"conflict",account:id,...await read(db,id)},409);
  return json({account:id,version:body.version+1,state:body.state});
 }catch{return json({error:"sync_unavailable"},503)}
}
