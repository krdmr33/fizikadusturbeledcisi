const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const base=require('path').resolve(__dirname,'..')+'/',engine=fs.readFileSync(base+'pa30-engine.js','utf8'),full=fs.readFileSync(base+'atlas-assistant-v28.js','utf8');
class E {
 constructor(tag='div',text=''){this.tagName=tag.toUpperCase();this.children=[];this._text=text;this.className='';this.value='';this.attrs={};this.dataset={};this.style={};this.classList={add(){},remove(){},toggle(){},contains(){return false}}}
 set textContent(t){this._text=String(t);this.children=[]} get textContent(){return this._text+this.children.map(x=>x.textContent).join(' ')} get innerText(){return this.textContent}
 append(...items){for(let x of items){if(typeof x==='string')x=new E('#text',x);this.children.push(x);x.parentNode=this}}
 appendChild(x){this.append(x);return x} replaceChildren(...x){this.children=[];this._text='';this.append(...x)} setAttribute(k,v){this.attrs[k]=v} getAttribute(k){return this.attrs[k]} addEventListener(){} querySelector(){return null} querySelectorAll(){return []} remove(){if(this.parentNode)this.parentNode.removeChild(this)} removeChild(x){this.children.splice(this.children.indexOf(x),1);x.parentNode=null} get firstChild(){return this.children[0]} focus(){} get lastElementChild(){return this.children.at(-1)}
}
function make(lang='az'){
 const els=new Map(),get=id=>{if(!els.has(id))els.set(id,new E());return els.get(id)};
 const document={getElementById:get,createElement:t=>new E(t),createTextNode:t=>new E('#text',t),querySelectorAll:()=>[],querySelector:()=>null,documentElement:new E('html'),addEventListener(){},body:new E('body')};
 const loc={search:'?lang='+lang,href:'https://physatlasphysics.com/assistant.html?lang='+lang};
 const window={location:loc,addEventListener(){},setTimeout(){},clearTimeout(){},matchMedia:()=>({matches:true})};
 const localStorage={getItem:()=>null,setItem(){},removeItem(){}};
 let calls=[],allowCloud=true,cloudResult={answer:'CLOUD-ANSWER',mode:'ai',model:'Gemma 4'},cached=null;
 window.PA31AI={setRetryHandler(){},lookup:()=>cached,canUseCloud:()=>allowCloud,ask:async(q,l)=>{calls.push([q,l]);return cloudResult},label:mode=>mode};
 const ctx=vm.createContext({window,document,location:loc,localStorage,sessionStorage:localStorage,URL,URLSearchParams,console,Intl,matchMedia:window.matchMedia,setTimeout,clearTimeout,performance});
 vm.runInContext(engine,ctx);
 let src=full.slice(0,full.lastIndexOf('$("language").addEventListener("change"'))+';globalThis.test={reply,S,rows:e,api:PA30};';
 vm.runInContext(src,ctx);
 function ask(q){get('messages').replaceChildren();ctx.test.reply(q);return get('messages').textContent}
 return {ask,ctx,get,calls,setCloud(value){allowCloud=value},setResult(value){cloudResult=value},setCache(value){cached=value},async send(q){get('messages').replaceChildren();await ctx.test.S(q);return get('messages').textContent}};

}

(async()=>{
 const local={
 az:['salam','qaqa sürət nədir','kütlə ilə çəkinin fərqi nədir','gərginliyi necə tapım','bu saytı kim yaradıb','m=2 kg v=3 m/s kinetik enerji','kalkulyator','təzyiq nədir'],
 en:['hello','what is inertia','what is pressure','voltage formula','difference between mass and weight'],
 ru:['привет','что такое давление','чем отличается масса от веса'],
 tr:['merhaba','kütle ve ağırlık farkı','gerilim nasıl bulunur'],
 fr:['bonjour','différence entre masse et poids','énergie cinétique']
 };
 for(const [lang,qs] of Object.entries(local))for(const q of qs){
   const t=make(lang),response=await t.send(q);
   console.log(lang,q,t.calls.length?'CLOUD':'LOCAL',response.slice(0,120));
   assert.equal(t.calls.length,0,q);
   assert.ok(response.length>q.length,q);
 }
 const unknown={
 az:['Qravitasiya dalğaları interferometrdə necə aşkar olunur?','Fizikada Koriolis təsiri qasırğaların istiqamətini necə dəyişir?','Maqnit sahəsi hərəkət edən yüklü zərrəciyin trayektoriyasına necə təsir edir?'],
 en:['How do gravitational wave detectors remove seismic noise?','How does a magnetic field affect a moving charged particle?'],
 ru:['Как интерферометры обнаруживают гравитационные волны?'],
 tr:['Koriolis etkisi kasırgaların yönünü nasıl değiştirir?'],
 fr:['Comment détecte-t-on les ondes gravitationnelles avec un interféromètre ?']
 };
 for(const [lang,qs] of Object.entries(unknown))for(const q of qs){
   const t=make(lang),response=await t.send(q);
   console.log(lang,q,t.calls.length?'CLOUD':'LOCAL',response.slice(0,160));
   assert.deepEqual(t.calls,[[q,lang]],q);
   assert.ok(response.includes('CLOUD-ANSWER'));
   assert.equal(t.get('messages').children.length,2,'one user message, one answer');
 }
 const t=make();
 t.setCache({answer:'MEMORY-ANSWER',mode:'knowledge'});assert.match(await t.send(unknown.az[0]),/MEMORY-ANSWER/);assert.equal(t.calls.length,0);
 t.setCache(null);t.setCloud(false);assert.doesNotMatch(await t.send(unknown.az[0]),/CLOUD-ANSWER/);assert.equal(t.calls.length,0);
 t.setCloud(true);t.setResult(null);assert.doesNotMatch(await t.send(unknown.az[0]),/CLOUD-ANSWER/);assert.equal(t.calls.length,1);assert.equal(t.get('messages').children.length,2);
 console.log('Hybrid routing passed in all five languages; cached answer, cloud off, failed cloud fallback.');
})().catch(e=>{console.error(e);process.exitCode=1});
