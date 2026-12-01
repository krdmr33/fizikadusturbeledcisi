/* PhysAtlas V19 — device narration. No application server or exposed credentials. */
function PA_CREATE_NARRATOR(video){
 'use strict';
 const $=id=>document.getElementById(id),synth=typeof window!=='undefined'?window.speechSynthesis:null;
 const supported=!!(synth&&typeof SpeechSynthesisUtterance==='function');
 const enabled=$('voiceEnabled'),choose=$('voiceSelect'),test=$('voiceTest'),volume=$('voiceVolume'),status=$('voiceStatus');
 const codes={az:'az-AZ',en:'en-US',ru:'ru-RU',fr:'fr-FR',tr:'tr-TR'};
 const pref=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
 const save=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
 let lang='az',voices=[],voice=null,lastScene=-1,active=null,generation=0,holding=false,buffering=false,ready=false,failed=false,testing=false,pausedSpeech=false,holdTimer=null;
 enabled.checked=pref('pa.voice.enabled')!=='false';
 const initialVolume=pref('pa.voice.volume');
 if(initialVolume!==null&&Number.isFinite(Number(initialVolume)))volume.value=String(Math.min(1,Math.max(0,Number(initialVolume))));
 const t=k=>PA_VOICE_UI[lang][k];
 function setStatus(key,suffix=''){status.textContent=t(key)+suffix;}
 function rank(v){
  const n=v.name||'';
  return (/natural|neural|premium|enhanced|studio|online|wavenet|journey/i.test(n)?100:0)+
   (/google|microsoft|siri/i.test(n)?12:0)+(v.lang.toLowerCase()===codes[lang].toLowerCase()?8:0)+(v.default?1:0);
 }
 function options(){
  const old=voice?.voiceURI;
  voices=supported?synth.getVoices().filter(v=>String(v.lang).toLowerCase().split(/[-_]/)[0]===lang).sort((a,b)=>rank(b)-rank(a)):[];
  const wanted=pref('pa.voice.selected.'+lang);
  voice=voices.find(v=>v.voiceURI===wanted)||voices[0]||null;
  choose.replaceChildren();
  if(!voices.length){const o=document.createElement('option');o.textContent=t('empty');o.value='';choose.append(o);}
  else for(const v of voices){const o=document.createElement('option');o.value=v.voiceURI;o.textContent=v.name;choose.append(o);}
  if(voice)choose.value=voice.voiceURI;
  choose.disabled=!voice;test.disabled=!voice||!enabled.checked;
  enabled.disabled=!supported;
  return old!==voice?.voiceURI;
 }
 function idleStatus(){
  if(!supported)setStatus('unsupported');
  else if(!enabled.checked)setStatus('off');
  else if(!voice)setStatus('missing');
  else if(failed)setStatus('error');
  else if(holding)setStatus('finishing');
  else if(active&&!pausedSpeech)setStatus('speaking');
  else setStatus('ready',voice.name);
 }
 function clearHoldTimer(){if(holdTimer!==null){clearTimeout(holdTimer);holdTimer=null}}
 function cancel(){
  clearHoldTimer();generation++;active=null;testing=false;pausedSpeech=false;
  if(supported){try{synth.cancel();if(synth.paused)synth.resume()}catch(e){}}
 }
 function releaseHold(){
  clearHoldTimer();if(!holding)return;
  holding=false;
  if(!video.ended){
   try{const p=video.play();if(p&&p.catch)p.catch(()=>{})}catch(e){}
  }
 }
 function pauseNarration(){
  if(active&&!pausedSpeech&&supported){try{synth.pause();pausedSpeech=true}catch(e){}}
 }
 function resumeNarration(){
  if(active&&pausedSpeech&&supported){try{synth.resume();pausedSpeech=false}catch(e){}}
 }
 function say(text,scene,isTest=false){
  if(!voice||!enabled.checked||!supported)return;
  const id=++generation,utterance=new SpeechSynthesisUtterance(text);
  utterance.voice=voice;utterance.lang=voice.lang||codes[lang];
  // Natural pacing: avoid aggressive speed/pitch, formulas are already verbalized.
  utterance.rate=1;utterance.pitch=1;utterance.volume=Number(volume.value);
  active={id,scene,utterance};testing=isTest;pausedSpeech=false;
  setStatus('speaking');
  utterance.onstart=()=>{if(active?.id===id&&!holding)setStatus('speaking')};
  utterance.onend=()=>{
   if(active?.id!==id)return;
   active=null;testing=false;pausedSpeech=false;
   if(isTest){idleStatus();return}
   releaseHold();idleStatus();sync();
  };
  utterance.onerror=()=>{
   if(active?.id!==id)return;
   active=null;testing=false;pausedSpeech=false;failed=true;
   releaseHold();idleStatus();
  };
  try{synth.speak(utterance)}catch(e){utterance.onerror();}
 }
 function sync(){
  if(!ready||!supported||!enabled.checked||!voice||failed||testing||video.seeking||buffering)return;
  if(video.ended){if(!active)idleStatus();return}
  const scene=Math.max(0,Math.min(13,Math.floor(video.currentTime/15)));
  if(active){
   // No time-based cancellation: if speech runs long, wait for the complete sentence.
   if(scene>active.scene&&!video.paused&&!holding){
    holding=true;video.pause();setStatus('finishing');
    // Recovery only for a stalled device speech engine, not normal speech timing.
    const id=active.id;
    holdTimer=setTimeout(()=>{if(holding&&active?.id===id){cancel();failed=true;releaseHold();idleStatus()}},45000);
   }
   return;
  }
  if(video.paused||lastScene===scene)return;
  lastScene=scene;
  const phrase=Math.max(0,Math.min(2,Math.floor((video.currentTime-scene*15)/5)));
  say(PA_NARRATION[lang][scene].slice(phrase).join(' '),scene);
 }
 function reset(resume=true){
  cancel();lastScene=-1;failed=false;
  if(resume)releaseHold();else holding=false;
  idleStatus();sync();
 }
 function setLanguage(next){
  const changed=!ready||lang!==next;
  if(!changed)return;
  lang=next;ready=true;
  document.querySelectorAll('[data-v]').forEach(e=>e.textContent=t(e.dataset.v));
  options();reset();
 }
 enabled.addEventListener('change',()=>{save('pa.voice.enabled',String(enabled.checked));test.disabled=!voice||!enabled.checked;reset()});
 choose.addEventListener('change',()=>{save('pa.voice.selected.'+lang,choose.value);options();reset()});
 volume.addEventListener('input',()=>{save('pa.voice.volume',volume.value);if(active)try{active.utterance.volume=Number(volume.value)}catch(e){}});
 test.addEventListener('click',()=>{
  if(!supported||!voice||!enabled.checked)return;
  // Explicit demo is independent of the film.
  if(!video.paused){video.pause()}
  holding=false;cancel();lastScene=-1;failed=false;
  say(PA_NARRATION[lang][0].slice(0,2).join(' '),0,true);
 });
 video.addEventListener('playing',()=>{buffering=false;if(testing){cancel();lastScene=-1;}if(!holding)resumeNarration();sync()});
 video.addEventListener('pause',()=>{if(!holding&&!testing&&!video.ended)pauseNarration()});
 video.addEventListener('waiting',()=>{buffering=true;if(!holding&&!testing)pauseNarration()});
 video.addEventListener('timeupdate',sync);
 video.addEventListener('seeking',()=>{if(!testing){cancel();lastScene=-1;holding=false;}});
 video.addEventListener('seeked',()=>{buffering=false;sync()});
 video.addEventListener('ended',()=>{clearHoldTimer();holding=false;if(!active)idleStatus()});
 video.addEventListener('error',()=>{cancel();holding=false;idleStatus()});
 if(supported&&typeof synth.addEventListener==='function')synth.addEventListener('voiceschanged',()=>{
  if(!ready)return;
  const changed=options();
  if(changed&&!active){failed=false;lastScene=-1;idleStatus();sync()}else idleStatus();
 });
 window.addEventListener('pagehide',()=>cancel());
 return {setLanguage};
}
