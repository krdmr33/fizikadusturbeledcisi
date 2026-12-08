import {test} from 'node:test';
import assert from 'node:assert/strict';
import {communityAllowed,account} from '../workers/atlas-account.mjs';
import {communityGateway,PREFIX} from '../workers/atlas-community-gateway.mjs';
const origin='https://physatlasphysics.com';
const secret='mock-secret-32-chars-for-test-only';
const enc=new TextEncoder();
const b64=b=>Buffer.from(b).toString('base64url');
async function cookie(email,expiration=Date.now()+60000){
 const iv=crypto.getRandomValues(new Uint8Array(12));
 const key=await crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',enc.encode(secret)),'AES-GCM',false,['encrypt']);
 const c=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode('session')},key,enc.encode(JSON.stringify({sub:'mock',profile:{email,name:'Test'},exp:expiration})));
 return '__Host-pa_session='+b64(iv)+'.'+b64(new Uint8Array(c));
}
test('single-account read-only preview never forwards API calls or credentials',async()=>{
 let calls=0;
 const env={GOOGLE_CLIENT_ID:'mock',GOOGLE_CLIENT_SECRET:'mock',ATLAS_SESSION_SECRET:secret,ATLAS_COMMUNITY_ALLOWLIST:'["tester@example.invalid"]',ATLAS_COMMUNITY_BETA:'1',ATLAS_COMMUNITY:{async fetch(req){
  calls++;assert.equal(new URL(req.url).pathname,'/');assert.equal(req.headers.get('cookie'),null);assert.equal(req.headers.get('authorization'),null);
  return new Response('preview',{headers:{'Set-Cookie':'private=secret; Path=/','Content-Security-Policy':"frame-ancestors 'none'"}})
 }}};
 const tester=await cookie('tester@example.invalid'),stranger=await cookie('stranger@example.invalid'),expired=await cookie('tester@example.invalid',Date.now()-1);
 const get=(c,path=PREFIX)=>new Request(origin+path,{headers:{Cookie:c,Authorization:'secret'}});
 assert.equal(await communityAllowed(get(tester),env),true);
 for(const c of ['',stranger,expired,'__Host-pa_session=bogus']){assert.equal(await communityAllowed(get(c),env),false);assert.equal((await communityGateway(get(c),env)).status,404)}
 assert.equal((await communityGateway(get(tester),{...env,ATLAS_COMMUNITY_BETA:'0'})).status,404);
 assert.equal((await communityGateway(get(tester),{...env,ATLAS_COMMUNITY:undefined})).status,404);
 assert.equal((await communityGateway(get(tester,PREFIX+'src/guard.mjs'),env)).status,404);
 assert.equal(calls,0);
 const send=async(path,method='GET')=>communityGateway(new Request(origin+PREFIX+path,{method,headers:{Cookie:tester,'Content-Type':'application/json'},...(method==='POST'?{body:'{}'}:{})}),env);
 for(const p of ['api/login','api/messages','api/social/posts','api/reactions','api/staff','api/notes','api/activity','api/logout'])assert.equal((await send(p,'POST')).status,403);
 assert.equal((await send('api/staff')).status,403);
 assert.equal((await send('api/me')).status,200);
 const snapshot=await (await send('api/snapshot?lang=az&room=general')).json();
 assert.ok(snapshot.rooms.every(room=>room.locked===1));
 assert.equal(snapshot.messages.length,1);assert.equal(snapshot.messages[0].authorId,'demo-only');
 assert.equal(calls,0);
 const out=await communityGateway(get(tester),env);
 assert.equal(out.status,200);assert.equal(out.headers.get('set-cookie'),null);assert.equal(out.headers.get('X-Robots-Tag'),'noindex, nofollow');assert.equal(out.headers.get('Content-Security-Policy'),"frame-ancestors 'self'");assert.equal(calls,1);
 assert.equal((await (await account(get(tester,'/api/account/me'),env)).json()).communityBeta,true);
 assert.equal((await (await account(get(stranger,'/api/account/me'),env)).json()).communityBeta,false);
 assert.equal(await communityAllowed(new Request('https://other.invalid'+PREFIX,{headers:{Cookie:tester}}),env),false)
});
