import assert from "node:assert/strict";
import {account} from "../workers/atlas-account.mjs";
const base="https://physatlasphysics.com/api/account/";
const env={GOOGLE_CLIENT_ID:"test-id",GOOGLE_CLIENT_SECRET:"test-secret",ATLAS_SESSION_SECRET:"123456789012345678901234567890123456"};
let r=await account(new Request(base+"me"),{});assert.deepEqual(await r.json(),{configured:false,profile:null,communityBeta:false});
r=await account(new Request(base+"start?return=https://evil.example/"),env);assert.equal(r.status,303);const auth=new URL(r.headers.get("Location"));assert.equal(auth.hostname,"accounts.google.com");assert.equal(auth.searchParams.get("code_challenge_method"),"S256");assert.match(r.headers.get("Set-Cookie"),/HttpOnly; SameSite=Lax/);
let flow=r.headers.get("Set-Cookie").split(";")[0];
r=await account(new Request(base+"callback?code=abc&state=bad",{headers:{Cookie:flow}}),env);assert.equal(r.status,303);assert.match(r.headers.get("Location"),/^https:\/\/physatlasphysics.com\//);
r=await account(new Request(base+"logout",{method:"POST",headers:{Origin:"https://evil.example"}}),env);assert.equal(r.status,403);
const original=globalThis.fetch;
try{
 globalThis.fetch=async (url)=>String(url).includes("/token")?Response.json({access_token:"mock"}):Response.json({sub:"test",email:"test@example.com",email_verified:true,name:"Test",picture:"https://lh3.googleusercontent.com/test"});
 r=await account(new Request(base+"callback?code=abc&state="+auth.searchParams.get("state"),{headers:{Cookie:flow}}),env);
 assert.equal(r.status,303);assert.equal(r.headers.get("Location"),"/");
 const session=r.headers.getSetCookie().find(x=>x.startsWith("__Host-pa_session=")).split(";")[0];
 r=await account(new Request(base+"me",{headers:{Cookie:session}}),env);assert.equal((await r.json()).profile.name,"Test");
 r=await account(new Request(base+"me",{headers:{Cookie:session+"x"}}),env);assert.equal((await r.json()).profile,null);
 r=await account(new Request(base+"logout",{method:"POST",headers:{Origin:"https://physatlasphysics.com",Cookie:session}}),env);assert.match(r.headers.get("Set-Cookie"),/Max-Age=0/);
}finally{globalThis.fetch=original}
console.log("Account guest, PKCE, state, callback, encrypted session, tamper rejection and logout passed.");
