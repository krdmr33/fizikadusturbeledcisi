import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {communityAllowed,account} from '../workers/atlas-account.mjs';
import {communityGateway,PREFIX,LOCAL_PREVIEW_SOURCE,LOCAL_FORM_SOURCE,patchPreviewScript} from '../workers/atlas-community-gateway.mjs';
const origin='https://physatlasphysics.com';
const secret='mock-secret-32-chars-for-test-only';
const enc=new TextEncoder();
const b64=b=>Buffer.from(b).toString('base64url');
async function cookie(email,expiration=Date.now()+60000,sub='mock'){
 const iv=crypto.getRandomValues(new Uint8Array(12));
 const key=await crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',enc.encode(secret)),'AES-GCM',false,['encrypt']);
 const c=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode('session')},key,enc.encode(JSON.stringify({sub,profile:{email,name:'Test'},exp:expiration})));
 return '__Host-pa_session='+b64(iv)+'.'+b64(new Uint8Array(c));
}
test('allowlisted live transport links the community session to the verified site identity',async()=>{
 const token='a'.repeat(64),calls=[];
 const env={GOOGLE_CLIENT_ID:'mock',GOOGLE_CLIENT_SECRET:'mock',ATLAS_SESSION_SECRET:secret,
  ATLAS_COMMUNITY_ALLOWLIST:'["one@example.invalid","two@example.invalid"]',
  ATLAS_COMMUNITY_BETA:'1',ATLAS_COMMUNITY_LIVE:'1',
  ATLAS_COMMUNITY:{async fetch(req){
   calls.push(req);
   const path=new URL(req.url).pathname;
   if(path==='/api/login')return Response.json({ok:true},{headers:{'Set-Cookie':`atlas_session=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=43200; Secure`}});
   return Response.json({ok:true},{headers:path==='/api/logout'?{'Set-Cookie':'atlas_session=; Path=/; Max-Age=0'}:{}});
  }}};
 const one=await cookie('one@example.invalid',Date.now()+60000,'one');
 const two=await cookie('two@example.invalid',Date.now()+60000,'two');
 const request=(path,session,method='GET',requestOrigin=origin)=>communityGateway(new Request(origin+PREFIX+path,{
  method,headers:{Cookie:session,Authorization:'not forwarded',Origin:requestOrigin,'Content-Type':'application/json'},
  ...(method==='POST'?{body:'{}'}:{})
 }),env);
 assert.equal((await request('api/me',one)).status,401);
 assert.equal((await request('api/login',one,'POST','https://other.example')).status,403);
 assert.equal(calls.length,0);
 const login=await request('api/login',one,'POST');
 assert.equal(login.status,200);
 assert.equal(calls[0].headers.get('Cookie'),null);
 assert.equal(calls[0].headers.get('Authorization'),null);
 const cookieHeader=login.headers.get('Set-Cookie');
 assert.match(cookieHeader,/^__Secure-atlas-community-link=[a-f0-9.]+; Path=\/_atlas-community\/; Secure; HttpOnly; SameSite=Strict; Max-Age=43200$/);
 const link=cookieHeader.split(';')[0];
 assert.equal((await request('api/me',two+'; '+link)).status,401);
 assert.equal((await request('api/me',one+'; '+link.slice(0,-1)+'g')).status,401);
 assert.equal((await request('api/me',one+'; '+link)).status,200);
 assert.equal(calls[1].headers.get('Cookie'),'atlas_session='+token);
 assert.equal((await request('api/messages',one+'; '+link,'POST')).status,200);
 assert.equal(calls[2].headers.get('Origin'),origin);
 assert.match((await request('api/logout',one+'; '+link,'POST')).headers.get('Set-Cookie'),/Max-Age=0$/);
 const accountReply=await account(new Request(origin+'/api/account/me',{headers:{Cookie:one}}),env);
 assert.equal((await accountReply.json()).communityLive,true);
});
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
 const originalNow=Date.now,requestTime=originalNow()+10000;
 try{Date.now=()=>requestTime;const fresh=await (await send('api/snapshot?lang=az&room=general')).json();assert.equal(fresh.messages[0].createdAt,requestTime)}finally{Date.now=originalNow}
 assert.equal(calls,0);
 const out=await communityGateway(get(tester),env);
 assert.equal(out.status,200);assert.equal(out.headers.get('set-cookie'),null);assert.equal(out.headers.get('X-Robots-Tag'),'noindex, nofollow');assert.equal(out.headers.get('Content-Security-Policy'),"frame-ancestors 'self'");assert.equal(calls,1);
 assert.equal((await (await account(get(tester,'/api/account/me'),env)).json()).communityBeta,true);
 assert.equal((await (await account(get(stranger,'/api/account/me'),env)).json()).communityBeta,false);
 assert.equal(await communityAllowed(new Request('https://other.invalid'+PREFIX,{headers:{Cookie:tester}}),env),false)
});


test('room simulation is isolated per browser and supports local send, replies, reactions, edits and threads',async()=>{
 const instance=()=>vm.runInNewContext('('+LOCAL_PREVIEW_SOURCE+')()', {URL,Date,Map,Set});
 const a=instance(),b=instance();
 const rooms=[{lang:'az',room:'ann',locked:1},{lang:'az',room:'general',locked:1}],ctx={lang:'az',room:'general'};
 const snap='snapshot?lang=az&room=general';
 assert.equal(a.read('rooms',{rooms}).rooms[1].locked,0);
 assert.equal(a.read('rooms',{rooms}).rooms[0].locked,1);
 assert.equal(rooms[1].locked,1);
 const initial={messages:[{id:1,author:'Demo',text:'Sample',mine:false,reactions:[],createdAt:Date.now()}]};
 a.read(snap,initial);b.read(snap,initial);
 const send=body=>a.write('messages',{...ctx,text:'Demo only',clientId:'test'+Math.random(),...body},ctx).message;
 const message=send({clientId:'unique'});assert.equal(send({clientId:'unique'}).id,message.id);
 assert.equal(a.show('az','general')[1].text,'Demo only');assert.equal(message.mine,true);
 const reply=send({text:'Reply',replyTo:message.id});assert.equal(a.show('az','general').at(-1).reply.id,message.id);
 const thread=send({text:'Thread',threadRoot:message.id});assert.equal(a.show('az','general').find(m=>m.id===message.id).threadCount,1);
 assert.equal(a.read('history?lang=az&room=general&thread='+message.id,{messages:[]}).messages[0].id,thread.id);
 a.write('reactions',{id:message.id,emoji:'👍',active:true},ctx);assert.equal(a.show('az','general')[1].reactions[0].count,1);
 a.write('reactions',{id:message.id,emoji:'👍',active:false},ctx);assert.equal(a.show('az','general')[1].reactions.length,0);
 a.write('edit',{id:message.id,text:'Edited message'},ctx);assert.equal(a.show('az','general')[1].text,'Edited message');
 assert.equal(a.show('az','general').find(m=>m.id===reply.id).reply.text,'Edited message');
 assert.equal(a.read('edit?id='+message.id,{}).edits[0].old_text,'Demo only');
 assert.equal(a.read('search?q=Edited',{}).messages[0].id,message.id);
 a.write('delete',{id:message.id},ctx);assert.equal(a.show('az','general').some(m=>m.id===message.id),false);
 assert.equal(a.show('az','general').find(m=>m.id===reply.id).reply.text,null);
 a.write('report',{id:1},ctx);assert.equal(a.show('az','general').some(m=>m.id===1),false);
 assert.equal(b.read(snap,initial).messages.length,1);
 assert.equal(a.read('snapshot?lang=az&room=physics',{messages:[]}).messages.length,0);
 assert.equal(a.read('history?lang=az&room=general&thread=999',{messages:[]}).messages.length,0);
 for(const path of ['staff','social/post','login','logout','forward'])assert.throws(()=>a.write(path,{}),/room_locked/);
 for(const room of ['ann','invalid'])assert.throws(()=>a.write('messages',{lang:'az',room,text:'Demo'}),/room_locked/);
 assert.throws(()=>a.write('messages',{lang:'invalid',room:'general',text:'Demo'}),/room_locked/);
 assert.throws(()=>a.write('messages',{lang:'az',room:'general',text:'x'.repeat(701)}),/invalid_message/);
 assert.equal(patchPreviewScript('unknown asset'),'unknown asset');
});
test('patched interface immediately renders without a GET or POST and never sends search terms',async()=>{
 const fixture="async function api(path,body){\n const data=await fetch(path);\n return data\n}\nfunction renderNav(){$('room-meta').textContent=LANG[lang][1]+' · '+t('local_server');$('guard-hint').textContent='Atlas Guard · '+t('respect');}\nfunction persist(){if(!user)return;try{localStorage.setItem(storageKey(),JSON.stringify({preferences,drafts,saved,muted}))}catch{}}\nasync function afterSend(){showNote();tone();await refresh()}\nfunction keyboard(){$('send-form').requestSubmit()}\nconst preferences={theme:'matrix',compact:false};const themes=[['matrix','Neon Matrix'],['gold','Solar Gold']];";
 let networkCount=0;const context=vm.createContext({URL,Date,Map,Set,lang:'az',room:'general',historyMode:true,olderMessages:[],seenMessages:[],document:{addEventListener(){}},renderMessages(m){context.seenMessages=m},fetch:async()=>{networkCount++;throw new Error('GET unavailable')}});
 const patch=patchPreviewScript(fixture);assert.notEqual(patch,fixture);
 vm.runInContext(patch,context);
 assert.equal(vm.runInContext("preferences.theme",context),"studio-light");
 assert.deepEqual(JSON.parse(vm.runInContext("JSON.stringify(themes)",context)),[["studio-light","Atlas Light"],["studio-dark","Atlas Dark"]]);
 await vm.runInContext("api('messages',{lang:'az',room:'general',text:'Test'})",context);
 assert.equal(networkCount,0);assert.equal(context.seenMessages[0].text,'Test');assert.equal(context.historyMode,false);
 const result=await vm.runInContext("api('search?q=Test')",context);assert.equal(result.messages[0].text,'Test');assert.equal(networkCount,0);
 vm.runInContext('persist()',context);
});

test('sandboxed iframe click dispatches only local message form handlers; native form submission remains disabled',()=>{
 let click,called=0,nativeCalled=0;
 const instance=vm.runInNewContext('('+LOCAL_FORM_SOURCE+')',{Event});
 const install=instance({addEventListener(name,handler,capture){assert.equal(name,'click');assert.equal(capture,true);click=handler}});
 const form={matches:selector=>selector.includes('#send-form'),querySelector:()=>button,dispatchEvent(event){assert.equal(event.type,'submit');assert.equal(event.cancelable,true);called++},requestSubmit(){nativeCalled++}};
 const button={form,disabled:false,closest(){return this}};
 let canceled=false;
 click({target:{closest:()=>button},preventDefault(){canceled=true}});assert.equal(canceled,true);assert.equal(called,1);assert.equal(nativeCalled,0);
 install(form);assert.equal(called,2);
 button.disabled=true;click({target:button,preventDefault(){}});install(form);assert.equal(called,2);
 const other={...form,matches:()=>false};const unrelated={...button,form:other,disabled:false};
 click({target:unrelated,preventDefault(){assert.fail('unrelated form intercepted')}});assert.equal(called,2);
 assert.equal(nativeCalled,0);
});

test('Orbital presentation is served only to the allowlisted browser and preserves source controls',async()=>{
 const {ORBITAL_CSS}=await import('../workers/atlas-community-orbital.mjs');
 assert.ok(ORBITAL_CSS.includes('@media(min-width:801px)'));
 assert.ok(ORBITAL_CSS.includes('@media(max-width:800px)'));
 assert.ok(ORBITAL_CSS.includes('url("./doodle.svg")'));
 const env={GOOGLE_CLIENT_ID:'mock',GOOGLE_CLIENT_SECRET:'mock',ATLAS_SESSION_SECRET:secret,ATLAS_COMMUNITY_ALLOWLIST:'["tester@example.invalid"]',ATLAS_COMMUNITY_BETA:'1',ATLAS_COMMUNITY:{async fetch(req){
  assert.equal(req.headers.get('cookie'),null);
  if(new URL(req.url).pathname==='/doodle.svg')return new Response('<svg xmlns="http://www.w3.org/2000/svg"/>',{headers:{'Content-Type':'image/svg+xml'}});
  assert.equal(new URL(req.url).pathname,'/style.css');
  return new Response('.old{display:block}',{headers:{'Content-Type':'text/css','Content-Length':'19','ETag':'old'}});
 }}};
 const cssUrl=origin+PREFIX+'style.css?v=0.14.1';
 assert.equal((await communityGateway(new Request(cssUrl),env)).status,404);
 const response=await communityGateway(new Request(cssUrl,{headers:{Cookie:await cookie('tester@example.invalid')}}),env);
 assert.equal(response.status,200);assert.equal(response.headers.get('Content-Type'),'text/css; charset=utf-8');
 assert.equal(response.headers.get('etag'),null);
 const css=await response.text();assert.ok(css.startsWith('.old{display:block}'));assert.ok(css.endsWith(ORBITAL_CSS));
 const wallpaperUrl=new URL('./doodle.svg',cssUrl);
 assert.equal((await communityGateway(new Request(wallpaperUrl),env)).status,404);
 const wallpaper=await communityGateway(new Request(wallpaperUrl,{headers:{Cookie:await cookie('tester@example.invalid')}}),env);
 assert.equal(wallpaper.status,200);assert.match(wallpaper.headers.get('Content-Type'),/image\/svg\+xml/);assert.match(await wallpaper.text(),/<svg/);
});

test('Phase 2 modules load from the private asset service with a verified site session', async () => {
 const calls=[];
 const env={GOOGLE_CLIENT_ID:'mock',GOOGLE_CLIENT_SECRET:'mock',ATLAS_SESSION_SECRET:secret,
  ATLAS_COMMUNITY_ALLOWLIST:'["one@example.invalid"]',ATLAS_COMMUNITY_BETA:'1',
  ATLAS_COMMUNITY_LIVE:'1',ATLAS_COMMUNITY_PHASE2:'1',
  ATLAS_COMMUNITY:{async fetch(req){
   calls.push(req);
   return new Response('export {};',{headers:{'Content-Type':'text/javascript'}});
  }}};
 const session=await cookie('one@example.invalid');
 const request=(suffix,sessionCookie)=>communityGateway(new Request(origin+PREFIX+suffix,{
  headers:sessionCookie?{Cookie:sessionCookie}:{}
 }),env);
 assert.equal((await request('comm-polls.js')).status,404);
 assert.equal(calls.length,0);
 for(const name of ['comm-study.js','comm-polls.js','comm-staff.js']){
  const result=await request('atlas-community-phase2/'+name,session);
  assert.equal(result.status,200);
  assert.equal(new URL(calls.at(-1).url).pathname,'/phase2/'+name);
  assert.equal(calls.at(-1).headers.get('Cookie'),null);
 }
 assert.equal((await request('atlas-community-phase2/other.js',session)).status,404);
});

test('Phase 2 serves the reviewed template through the session gate and rejects unexpected asset types',async()=>{
 const calls=[];
 const env={GOOGLE_CLIENT_ID:'mock',GOOGLE_CLIENT_SECRET:'mock',ATLAS_SESSION_SECRET:secret,
  ATLAS_COMMUNITY_ALLOWLIST:'["one@example.invalid"]',ATLAS_COMMUNITY_BETA:'1',
  ATLAS_COMMUNITY_LIVE:'1',ATLAS_COMMUNITY_PHASE2:'1',
  ATLAS_COMMUNITY:{fetch(){throw Error('asset fetched from API service')}},
  ASSETS:{fetch(req){
   calls.push(req);
   const isPage=new URL(req.url).pathname.endsWith('.html');
   return new Response(isPage?'<style>body{color:white}</style>':'unexpected document',{
    headers:{'Content-Type':'text/html','Set-Cookie':'untrusted=1','X-Frame-Options':'DENY'}
   });
  }}};
 const session=await cookie('one@example.invalid');
 const request=(suffix,sessionCookie)=>communityGateway(new Request(origin+PREFIX+suffix,{
  headers:sessionCookie?{Cookie:sessionCookie}:{}
 }),env);
 assert.equal((await request('')).status,404);
 assert.equal(calls.length,0);
 const page=await request('',session);
 assert.equal(page.status,200);
 assert.equal(new URL(calls[0].url).pathname,'/atlassssscommmm.html.html');
 assert.equal(page.headers.get('X-Frame-Options'),'SAMEORIGIN');
 assert.match(page.headers.get('Content-Security-Policy'),/frame-ancestors 'self'/);
 assert.equal(page.headers.get('Set-Cookie'),null);
 assert.equal((await request('comm-main.js',session)).status,404);
});

test('Community transport enforces JSON and size limits before forwarding and drops unexpected API responses',async()=>{
 const session=await cookie('one@example.invalid');
 const calls=[];
 const env={GOOGLE_CLIENT_ID:'mock',GOOGLE_CLIENT_SECRET:'mock',ATLAS_SESSION_SECRET:secret,
  ATLAS_COMMUNITY_ALLOWLIST:'["one@example.invalid"]',ATLAS_COMMUNITY_BETA:'1',
  ATLAS_COMMUNITY_LIVE:'1',
  ATLAS_COMMUNITY:{fetch(req){
   calls.push(req);
   return new Response('<html>Unexpected API response</html>',{headers:{'Content-Type':'text/html'}});
  }}};
 const request=(type,body)=>communityGateway(new Request(origin+PREFIX+'api/login',{
  method:'POST',headers:{Origin:origin,Cookie:session,'Content-Type':type},body
 }),env);
 assert.equal((await request('text/html','{}')).status,415);
 assert.equal((await request('application/json',' '.repeat(16385))).status,413);
 assert.equal(calls.length,0);
 const response=await request('application/json','{}');
 assert.equal(response.status,502);
 assert.equal(calls[0].redirect,'manual');
 assert.equal((await response.json()).error,'unavailable');
 assert.equal(response.headers.get('X-Content-Type-Options'),'nosniff');
});

test('Phase 2 checks the private service before forwarding an invitation',async()=>{
 const calls=[];
 let ready=false;
 const env={GOOGLE_CLIENT_ID:'mock',GOOGLE_CLIENT_SECRET:'mock',ATLAS_SESSION_SECRET:secret,
  ATLAS_COMMUNITY_ALLOWLIST:'["one@example.invalid"]',ATLAS_COMMUNITY_BETA:'1',
  ATLAS_COMMUNITY_LIVE:'1',ATLAS_COMMUNITY_PHASE2:'1',
  ATLAS_COMMUNITY:{async fetch(req){
   const route=new URL(req.url).pathname;
   calls.push(route);
   if(route==='/api/health'){
    assert.equal(req.headers.get('Cookie'),null);
    assert.equal(req.headers.get('X-Atlas-Recipient'),null);
    return Response.json({ok:true,phase:ready?2:undefined,aiConfigured:ready,aiRequired:true});
   }
   assert.match(req.headers.get('X-Atlas-Recipient'),/^[0-9a-f]{64}$/);
   return Response.json({ok:true});
  }}};
 const session=await cookie('one@example.invalid');
 const login=()=>communityGateway(new Request(origin+PREFIX+'api/login',{
  method:'POST',headers:{Origin:origin,Cookie:session,'Content-Type':'application/json'},body:'{}'
 }),env);
 assert.equal((await login()).status,503);
 assert.deepEqual(calls,['/api/health']);
 ready=true;
 assert.equal((await login()).status,200);
 assert.deepEqual(calls,['/api/health','/api/health','/api/login']);
});
