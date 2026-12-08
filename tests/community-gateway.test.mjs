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
test('private overlay is disabled by default, only allowed accounts can access, main credentials never forwarded',async()=>{
 let calls=0;
 const env={GOOGLE_CLIENT_ID:'mock',GOOGLE_CLIENT_SECRET:'mock',ATLAS_SESSION_SECRET:secret,ATLAS_COMMUNITY_ALLOWLIST:'["founder@example.invalid","member@example.invalid"]',ATLAS_COMMUNITY_BETA:'1',ATLAS_COMMUNITY:{async fetch(req){
  calls++;assert.equal(new URL(req.url).pathname,'/api/login');assert.equal(req.headers.get('cookie'),'atlas_session='+'a'.repeat(64));assert.equal(req.headers.get('authorization'),null);assert.deepEqual(await req.json(),{code:'example'});
  return new Response('{}',{headers:{'Set-Cookie':'atlas_session=sample; Path=/; Secure; HttpOnly; SameSite=Strict'}})
 }}};
 const founder=await cookie('founder@example.invalid'),stranger=await cookie('stranger@example.invalid'),expired=await cookie('founder@example.invalid',Date.now()-1);
 const get=(c,path=PREFIX)=>new Request(origin+path,{headers:{Cookie:c}});
 assert.equal(await communityAllowed(get(founder),env),true);
 for(const c of ['',stranger,expired,'__Host-pa_session=bogus']){assert.equal(await communityAllowed(get(c),env),false);assert.equal((await communityGateway(get(c),env)).status,404)}
 assert.equal((await communityGateway(get(founder),{...env,ATLAS_COMMUNITY_BETA:'0'})).status,404);
 assert.equal((await communityGateway(get(founder),{...env,ATLAS_COMMUNITY:undefined})).status,404);
 assert.equal((await communityGateway(get(founder,PREFIX+'src/guard.mjs'),env)).status,404);
 assert.equal(calls,0);
 const req=new Request(origin+PREFIX+'api/login',{method:'POST',headers:{Cookie:founder+'; atlas_session='+'a'.repeat(64),Origin:origin,Authorization:'secret','Content-Type':'application/json'},body:JSON.stringify({code:'example'})});
 const out=await communityGateway(req,env);assert.equal(out.status,200);assert.match(out.headers.get('Set-Cookie'),/Path=\/_atlas-community\//);assert.equal(out.headers.get('X-Robots-Tag'),'noindex, nofollow');assert.equal(calls,1);
 assert.equal((await (await account(get(founder,'/api/account/me'),env)).json()).communityBeta,true);
 assert.equal((await (await account(get(stranger,'/api/account/me'),env)).json()).communityBeta,false);
 assert.equal(await communityAllowed(new Request('https://other.invalid'+PREFIX,{headers:{Cookie:founder}}),env),false)
});
