import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {communityAllowed,account} from '../workers/atlas-account.mjs';
import {communityGateway,PREFIX,LOCAL_PREVIEW_SOURCE,patchPreviewScript} from '../workers/atlas-community-gateway.mjs';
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


test('room simulation is isolated per browser and never sends or saves data',async()=>{
 const instance=()=>vm.runInNewContext('('+LOCAL_PREVIEW_SOURCE+')()', {URL,Date,Map});
 const a=instance(),b=instance();
 const rooms=[{lang:'az',room:'ann',locked:1},{lang:'az',room:'general',locked:1}];
 assert.equal(a.read('rooms',{rooms}).rooms[1].locked,0);
 assert.equal(a.read('rooms',{rooms}).rooms[0].locked,1);
 assert.equal(rooms[1].locked,1);
 a.write('messages',{lang:'az',room:'general',text:'Demo only'});
 const snap='snapshot?lang=az&room=general';
 const message=a.read(snap,{messages:[]}).messages[0];
 assert.equal(message.mine,true);assert.equal(message.text,'Demo only');
 assert.equal(b.read(snap,{messages:[]}).messages.length,0);
 assert.equal(a.read('snapshot?lang=az&room=physics',{messages:[]}).messages.length,0);
 assert.equal(a.read('history?lang=az&room=general&thread=1',{messages:[]}).messages.length,0);
 for(const path of ['staff','social/post','login','logout','edit','delete','reactions','forward'])assert.throws(()=>a.write(path,{}),/room_locked/);
 for(const room of ['ann','invalid'])assert.throws(()=>a.write('messages',{lang:'az',room,text:'Demo'}),/room_locked/);
 assert.throws(()=>a.write('messages',{lang:'invalid',room:'general',text:'Demo'}),/room_locked/);
 assert.throws(()=>a.write('messages',{lang:'az',room:'general',text:'x'.repeat(701)}),/room_locked/);
 assert.equal(patchPreviewScript('unknown asset'),'unknown asset');
 const fixture="async function api(path,body){\n const data=await fetch(path);\n return data\n}\nfunction renderNav(){$('room-meta').textContent=LANG[lang][1]+' · '+t('local_server');$('guard-hint').textContent='Atlas Guard · '+t('respect');}\nfunction persist(){if(!user)return;try{localStorage.setItem(storageKey(),JSON.stringify({preferences,drafts,saved,muted}))}catch{}}";
 let networkCount=0;const context=vm.createContext({URL,Date,Map,fetch:async()=>{networkCount++;return {messages:[]}}});
 vm.runInContext(patchPreviewScript(fixture),context);
 await vm.runInContext("api('messages',{lang:'az',room:'general',text:'Test'})",context);
 assert.equal(networkCount,0);
 const result=await vm.runInContext("api('snapshot?lang=az&room=general')",context);
 assert.equal(result.messages[0].text,'Test');assert.equal(networkCount,1);
 vm.runInContext('persist()',context);
});
