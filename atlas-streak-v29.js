/* Atlas Streak: private, local calendar-day visit counter. */
(()=>{
"use strict";
if(window.__paStreakV29)return;
window.__paStreakV29=true;
const KEY="physatlas.streak.v1",REQUEST="physatlas.streak.topics.v1";
const root=document.documentElement;
const source=document.currentScript?.src;
if(source&&!document.querySelector('link[data-pa29-streak-style]')){
 const style=document.createElement("link");style.rel="stylesheet";style.href=new URL("atlas-streak-v29.css?v=302",source).href;style.setAttribute("data-pa29-streak-style","");document.head.append(style);
}
const labels={
az:["Atlas Streak","Ardıcıl ziyarət","gün","Ən uzun seriya","Ümumi ziyarət günləri","Bildirişlər açıqdır","Bildirişlər bağlıdır","Bu məlumat yalnız bu brauzerdə saxlanılır.","Bildirişləri söndür və ya aktiv et","gün ardıcıl"],
en:["Atlas Streak","Consecutive visits","days","Longest streak","Total visit days","Notifications on","Notifications off","Saved only in this browser.","Turn notifications on or off","consecutive days"],
ru:["Atlas Streak","Дни подряд","дн.","Лучшая серия","Всего дней посещений","Уведомления включены","Уведомления выключены","Данные хранятся только в этом браузере.","Включить или выключить уведомления","дн. подряд"],
tr:["Atlas Streak","Ardışık ziyaret","gün","En uzun seri","Toplam ziyaret günü","Bildirimler açık","Bildirimler kapalı","Veriler yalnızca bu tarayıcıda saklanır.","Bildirimleri aç veya kapat","gün üst üste"],
fr:["Atlas Streak","Visites consécutives","jours","Plus longue série","Total des jours de visite","Notifications activées","Notifications désactivées","Données conservées uniquement dans ce navigateur.","Activer ou désactiver les notifications","jours de suite"]
};
const extra={
 az:["Bugünkü ziyarət qeydə alındı","Bağla","gün"],
 en:["Today's visit recorded","Close","d"],
 ru:["Сегодняшнее посещение учтено","Закрыть","дн."],
 tr:["Bugünkü ziyaret kaydedildi","Kapat","gün"],
 fr:["Visite du jour enregistrée","Fermer","j"]
};
const local=()=>extra[(root.lang||"az").split("-")[0]]||extra.az;
const words=()=>{const l=(root.lang||"az").split("-")[0],v=[...(labels[l]||labels.az)];if(window.AtlasProgress?.isActive())v[7]=({az:"Hesab yaddaşı · Atlas Sync",en:"Account storage · Atlas Sync",tr:"Hesap depolama · Atlas Sync",ru:"Хранилище аккаунта · Atlas Sync",fr:"Stockage du compte · Atlas Sync"})[l]||"Atlas Sync";return v};
const today=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)};
const blank=()=>({last:null,current:0,best:0,total:0,shown:null,enabled:true});
let memory=blank(),toast=null,removeTimer=0,displayTimer=0;
const integer=(v)=>Number.isSafeInteger(v)&&v>=0;
function clean(v){
 if(!v||!integer(v.current)||!integer(v.best)||!integer(v.total)||!(v.last===null||Number.isSafeInteger(v.last)))return blank();
 return {last:v.last,current:v.current,best:Math.max(v.best,v.current),total:Math.max(v.total,v.best,v.current),shown:Number.isSafeInteger(v.shown)?v.shown:null,enabled:v.enabled!==false};
}
function read(){try{const v=(window.AtlasProgress||localStorage).getItem(KEY);return v===null?memory:clean(JSON.parse(v));}catch(_){return memory;}}
function write(v){memory=v;try{(window.AtlasProgress||localStorage).setItem(KEY,JSON.stringify(v));}catch(_){}return v;}
function visit(){
 const now=today(),s=read();
 if(s.last===null||now>s.last){
  s.current=s.last===now-1?s.current+1:1;
  s.total++;s.best=Math.max(s.best,s.current);s.last=now;
  return write(s);
 }
 return s;
}
function element(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
const ns="http://www.w3.org/2000/svg";
function icon(){
 const svg=document.createElementNS(ns,"svg");svg.setAttribute("viewBox","0 0 64 64");svg.setAttribute("aria-hidden","true");svg.classList.add("pa29-streak-icon");
 for(const angle of [-42,42]){
  const e=document.createElementNS(ns,"ellipse");for(const [k,v] of Object.entries({cx:"32",cy:"32",rx:"30",ry:"13",transform:"rotate("+angle+" 32 32)",fill:"none",stroke:"currentColor","stroke-width":"1.35",opacity:".55"}))e.setAttribute(k,v);
  svg.append(e);
 }
 const flame=document.createElementNS(ns,"path");flame.setAttribute("d","M34 8C39 18 47 24 47 37a15 15 0 0 1-30 0c0-8 4-15 10-21-1 8 2 11 5 13 4-6 4-13 2-21Z");flame.setAttribute("fill","currentColor");svg.append(flame);
 const inner=document.createElementNS(ns,"path");inner.setAttribute("d","M32 32c7 8 8 12 3 16-6 4-13-3-8-9Z");inner.setAttribute("fill","var(--pa29-card,#102015)");svg.append(inner);
 return svg;
}
// Canonical 429-status catalog; badge names remain identical in all five languages.
const badges = [
 "Atlas Origin",
 "Atlas Spark",
 "Atlas Core",
 "Atlas Pulse",
 "Atlas Nova",
 "Atlas Prime",
 "Atlas Valor",
 "Atlas Rise",
 "Atlas Blaze",
 "Atlas Crest",
 "Atlas Volt",
 "Atlas Storm",
 "Atlas Phantom",
 "Atlas Phoenix",
 "Atlas Titan",
 "Atlas Sentinel",
 "Atlas Vanguard",
 "Atlas Guardian",
 "Atlas Striker",
 "Atlas Invictus",
 "Atlas Falcon",
 "Atlas Shadow",
 "Atlas Inferno",
 "Atlas Tempest",
 "Atlas Onyx",
 "Atlas Obsidian",
 "Atlas Eclipse",
 "Atlas Zenith",
 "Atlas Nexus",
 "Atlas Apex",
 "Atlas Ascendant",
 "Atlas Radiant",
 "Atlas Luminar",
 "Atlas Vortex",
 "Atlas Solaris",
 "Atlas Astralis",
 "Atlas Novaris",
 "Atlas Aether",
 "Atlas Orion",
 "Atlas Helios",
 "Atlas Hyperion",
 "Atlas Chronos",
 "Atlas Prometheus",
 "Atlas Olympus",
 "Atlas Polaris",
 "Atlas Nebula",
 "Atlas Quantum",
 "Atlas Cosmic",
 "Atlas Elite",
 "Atlas Prestige",
 "Atlas Stellar",
 "Atlas Imperial",
 "Atlas Nova Knight",
 "Atlas Solar Knight",
 "Atlas Lunar Knight",
 "Atlas Astral Knight",
 "Atlas Crystal Knight",
 "Atlas Phantom Knight",
 "Atlas Eclipse Knight",
 "Atlas Quantum Knight",
 "Atlas Celestial Knight",
 "Atlas Cosmic Knight",
 "Atlas Silver Vanguard",
 "Atlas Golden Vanguard",
 "Atlas Emerald Vanguard",
 "Atlas Sapphire Vanguard",
 "Atlas Crimson Vanguard",
 "Atlas Diamond Vanguard",
 "Atlas Stellar Vanguard",
 "Atlas Astral Vanguard",
 "Atlas Galactic Vanguard",
 "Atlas Eternal Vanguard",
 "Atlas Nova Guardian",
 "Atlas Solar Guardian",
 "Atlas Lunar Guardian",
 "Atlas Eclipse Guardian",
 "Atlas Astral Guardian",
 "Atlas Stellar Guardian",
 "Atlas Quantum Guardian",
 "Atlas Cosmic Guardian",
 "Atlas Celestial Guardian",
 "Atlas Eternal Guardian",
 "Atlas Silver Phoenix",
 "Atlas Golden Phoenix",
 "Atlas Crimson Phoenix",
 "Atlas Diamond Phoenix",
 "Atlas Stellar Phoenix",
 "Atlas Eclipse Phoenix",
 "Atlas Astral Phoenix",
 "Atlas Quantum Phoenix",
 "Atlas Cosmic Phoenix",
 "Atlas Eternal Phoenix",
 "Atlas Royal Sentinel",
 "Atlas Astral Sentinel",
 "Atlas Stellar Sentinel",
 "Atlas Cosmic Sentinel",
 "Atlas Quantum Sentinel",
 "Atlas Infinity Sentinel",
 "Atlas Eternal Sentinel",
 "Atlas Prime Sentinel",
 "Atlas Nova Champion",
 "Atlas Storm Champion",
 "Atlas Apex Champion",
 "Atlas Eclipse Champion",
 "Atlas Astral Champion",
 "Atlas Stellar Champion",
 "Atlas Quantum Champion",
 "Atlas Cosmic Champion",
 "Atlas Royal Champion",
 "Atlas Eternal Champion",
 "Atlas Solar Commander",
 "Atlas Lunar Commander",
 "Atlas Nova Commander",
 "Atlas Eclipse Commander",
 "Atlas Nebula Commander",
 "Atlas Stellar Commander",
 "Atlas Astral Commander",
 "Atlas Galactic Commander",
 "Atlas Cosmic Commander",
 "Atlas Eternal Commander",
 "Atlas Crystal Master",
 "Atlas Diamond Master",
 "Atlas Nova Master",
 "Atlas Eclipse Master",
 "Atlas Astral Master",
 "Atlas Stellar Master",
 "Atlas Quantum Master",
 "Atlas Cosmic Master",
 "Atlas Infinity Master",
 "Atlas Eternal Master",
 "Atlas Starborn",
 "Atlas Sunborn",
 "Atlas Voidborn",
 "Atlas Stormborn",
 "Atlas Lightborn",
 "Atlas Novaborn",
 "Atlas Cosmosborn",
 "Atlas Celestial Born",
 "Atlas Primeborn",
 "Atlas Eternal Born",
 "Atlas Diamond Ace",
 "Atlas Imperial Ace",
 "Atlas Astral Ace",
 "Atlas Stellar Ace",
 "Atlas Eclipse Ace",
 "Atlas Quantum Ace",
 "Atlas Galactic Ace",
 "Atlas Cosmic Ace",
 "Atlas Infinity Ace",
 "Atlas Eternal Ace",
 "Atlas Sunfire",
 "Atlas Moonfire",
 "Atlas Starfire",
 "Atlas Voidfire",
 "Atlas Novafire",
 "Atlas Astral Flame",
 "Atlas Cosmic Flame",
 "Atlas Quantum Flame",
 "Atlas Celestial Flame",
 "Atlas Eternal Flame",
 "Atlas Silver Crown",
 "Atlas Golden Crown",
 "Atlas Emerald Crown",
 "Atlas Sapphire Crown",
 "Atlas Crimson Crown",
 "Atlas Diamond Crown",
 "Atlas Stellar Crown",
 "Atlas Astral Crown",
 "Atlas Quantum Crown",
 "Atlas Cosmic Crown",
 "Atlas Nova Regent",
 "Atlas Eclipse Regent",
 "Atlas Solar Regent",
 "Atlas Stellar Regent",
 "Atlas Astral Regent",
 "Atlas Quantum Regent",
 "Atlas Galactic Regent",
 "Atlas Cosmic Regent",
 "Atlas Infinity Regent",
 "Atlas Eternal Regent",
 "Atlas Aurora Legend",
 "Atlas Nova Legend",
 "Atlas Eclipse Legend",
 "Atlas Astral Legend",
 "Atlas Stellar Legend",
 "Atlas Quantum Legend",
 "Atlas Celestial Legend",
 "Atlas Galactic Legend",
 "Atlas Cosmic Legend",
 "Atlas Eternal Legend",
 "Atlas Royal Ascendant",
 "Atlas Diamond Ascendant",
 "Atlas Stellar Ascendant",
 "Atlas Astral Ascendant",
 "Atlas Quantum Ascendant",
 "Atlas Galactic Ascendant",
 "Atlas Cosmic Ascendant",
 "Atlas Infinity Ascendant",
 "Atlas Eternal Ascendant",
 "Atlas Supreme Ascendant",
 "Atlas Nova Paragon",
 "Atlas Solar Paragon",
 "Atlas Eclipse Paragon",
 "Atlas Astral Paragon",
 "Atlas Stellar Paragon",
 "Atlas Quantum Paragon",
 "Atlas Galactic Paragon",
 "Atlas Cosmic Paragon",
 "Atlas Eternal Paragon",
 "Atlas Supreme Paragon",
 "Atlas Silver Titan",
 "Atlas Golden Titan",
 "Atlas Obsidian Titan",
 "Atlas Diamond Titan",
 "Atlas Stellar Titan",
 "Atlas Astral Titan",
 "Atlas Quantum Titan",
 "Atlas Galactic Titan",
 "Atlas Cosmic Titan",
 "Atlas Eternal Titan",
 "Atlas Crimson Zenith",
 "Atlas Golden Zenith",
 "Atlas Diamond Zenith",
 "Atlas Eclipse Zenith",
 "Atlas Astral Zenith",
 "Atlas Stellar Zenith",
 "Atlas Quantum Zenith",
 "Atlas Galactic Zenith",
 "Atlas Cosmic Zenith",
 "Atlas Eternal Zenith",
 "Atlas Starforge",
 "Atlas Sunforge",
 "Atlas Voidforge",
 "Atlas Stormforge",
 "Atlas Novaforge",
 "Atlas Astral Forge",
 "Atlas Quantum Forge",
 "Atlas Galactic Forge",
 "Atlas Cosmic Forge",
 "Atlas Eternal Forge",
 "Atlas Royal Oracle",
 "Atlas Nova Oracle",
 "Atlas Eclipse Oracle",
 "Atlas Stellar Oracle",
 "Atlas Astral Oracle",
 "Atlas Quantum Oracle",
 "Atlas Galactic Oracle",
 "Atlas Cosmic Oracle",
 "Atlas Infinity Oracle",
 "Atlas Eternal Oracle",
 "Atlas Nova Architect",
 "Atlas Stellar Architect",
 "Atlas Astral Architect",
 "Atlas Celestial Architect",
 "Atlas Quantum Architect",
 "Atlas Galactic Architect",
 "Atlas Cosmic Architect",
 "Atlas Infinity Architect",
 "Atlas Eternal Architect",
 "Atlas Supreme Architect",
 "Atlas Silver Sovereign",
 "Atlas Golden Sovereign",
 "Atlas Diamond Sovereign",
 "Atlas Eclipse Sovereign",
 "Atlas Astral Sovereign",
 "Atlas Stellar Sovereign",
 "Atlas Quantum Sovereign",
 "Atlas Galactic Sovereign",
 "Atlas Cosmic Sovereign",
 "Atlas Eternal Sovereign",
 "Atlas Radiant Emperor",
 "Atlas Diamond Emperor",
 "Atlas Nova Emperor",
 "Atlas Astral Emperor",
 "Atlas Stellar Emperor",
 "Atlas Quantum Emperor",
 "Atlas Galactic Emperor",
 "Atlas Cosmic Emperor",
 "Atlas Infinity Emperor",
 "Atlas Eternal Emperor",
 "Atlas Nova Imperium",
 "Atlas Solar Imperium",
 "Atlas Eclipse Imperium",
 "Atlas Stellar Imperium",
 "Atlas Astral Imperium",
 "Atlas Quantum Imperium",
 "Atlas Galactic Imperium",
 "Atlas Cosmic Imperium",
 "Atlas Infinity Imperium",
 "Atlas Eternal Imperium",
 "Atlas Beyond Gravity",
 "Atlas Beyond Matter",
 "Atlas Beyond Energy",
 "Atlas Beyond Stars",
 "Atlas Beyond Space",
 "Atlas Beyond Light",
 "Atlas Beyond Time",
 "Atlas Beyond Dimensions",
 "Atlas Beyond Infinity",
 "Atlas Beyond Eternity",
 "Atlas Celestial Apex",
 "Atlas Stellar Apex",
 "Atlas Astral Apex",
 "Atlas Galactic Apex",
 "Atlas Quantum Apex",
 "Atlas Cosmic Apex",
 "Atlas Infinity Apex",
 "Atlas Eternal Apex",
 "Atlas Ultimate Apex",
 "Atlas Absolute Apex",
 "Atlas Divine Solaris",
 "Atlas Imperial Solaris",
 "Atlas Celestial Solaris",
 "Atlas Quantum Solaris",
 "Atlas Galactic Solaris",
 "Atlas Cosmic Solaris",
 "Atlas Infinity Solaris",
 "Atlas Eternal Solaris",
 "Atlas Supreme Solaris",
 "Atlas Absolute Solaris",
 "Atlas Astral Dominion",
 "Atlas Stellar Dominion",
 "Atlas Celestial Dominion",
 "Atlas Quantum Dominion",
 "Atlas Galactic Dominion",
 "Atlas Cosmic Dominion",
 "Atlas Infinity Dominion",
 "Atlas Eternal Dominion",
 "Atlas Supreme Dominion",
 "Atlas Absolute Dominion",
 "Atlas Nova Genesis",
 "Atlas Stellar Genesis",
 "Atlas Astral Genesis",
 "Atlas Celestial Genesis",
 "Atlas Quantum Genesis",
 "Atlas Cosmic Genesis",
 "Atlas Galactic Genesis",
 "Atlas Infinity Genesis",
 "Atlas Eternal Genesis",
 "Atlas Absolute Genesis",
 "Atlas Astral Spectre",
 "Atlas Stellar Spectre",
 "Atlas Eclipse Spectre",
 "Atlas Celestial Spectre",
 "Atlas Quantum Spectre",
 "Atlas Galactic Spectre",
 "Atlas Cosmic Spectre",
 "Atlas Infinity Spectre",
 "Atlas Eternal Spectre",
 "Atlas Absolute Spectre",
 "Atlas Nova Eternum",
 "Atlas Solar Eternum",
 "Atlas Stellar Eternum",
 "Atlas Astral Eternum",
 "Atlas Quantum Eternum",
 "Atlas Galactic Eternum",
 "Atlas Cosmic Eternum",
 "Atlas Infinity Eternum",
 "Atlas Supreme Eternum",
 "Atlas Absolute Eternum",
 "Atlas Celestial Legacy",
 "Atlas Astral Legacy",
 "Atlas Stellar Legacy",
 "Atlas Quantum Legacy",
 "Atlas Galactic Legacy",
 "Atlas Cosmic Legacy",
 "Atlas Infinity Legacy",
 "Atlas Eternal Legacy",
 "Atlas Supreme Legacy",
 "Atlas Absolute Legacy",
 "Atlas Nova Transcendent",
 "Atlas Stellar Transcendent",
 "Atlas Astral Transcendent",
 "Atlas Celestial Transcendent",
 "Atlas Quantum Transcendent",
 "Atlas Galactic Transcendent",
 "Atlas Cosmic Transcendent",
 "Atlas Infinity Transcendent",
 "Atlas Eternal Transcendent",
 "Atlas Supreme Transcendent",
 "Atlas Nova Immortal",
 "Atlas Stellar Immortal",
 "Atlas Astral Immortal",
 "Atlas Celestial Immortal",
 "Atlas Quantum Immortal",
 "Atlas Galactic Immortal",
 "Atlas Cosmic Immortal",
 "Atlas Infinity Immortal",
 "Atlas Eternal Immortal",
 "Atlas Supreme Immortal",
 "Atlas Origin Absolute",
 "Atlas Prime Absolute",
 "Atlas Nova Absolute",
 "Atlas Astral Absolute",
 "Atlas Stellar Absolute",
 "Atlas Quantum Absolute",
 "Atlas Cosmic Absolute",
 "Atlas Zenith Absolute",
 "Atlas Infinity Absolute",
 "Atlas Eternal Absolute",
 "Atlas Infinite Horizon",
 "Atlas Eternal Horizon",
 "Atlas Infinite Mind",
 "Atlas Eternal Mind",
 "Atlas Celestial Singularity",
 "Atlas Quantum Singularity",
 "Atlas Cosmic Singularity",
 "Atlas Supreme Singularity",
 "Atlas Infinite Polaris",
 "Atlas Eternal Polaris",
 "Atlas Universal Sovereign",
 "Atlas Supreme Sovereign",
 "Atlas Absolute Sovereign",
 "Atlas Infinite Emperor",
 "Atlas Supreme Emperor",
 "Atlas Absolute Emperor",
 "Atlas Supreme Phoenix",
 "Atlas Absolute Phoenix",
 "Atlas Supreme Titan",
 "Atlas Absolute Titan",
 "Atlas Supreme Legend",
 "Atlas Absolute Legend",
 "Atlas Immortal Legend",
 "Atlas Infinite Legend",
 "Atlas Ultimate Legacy",
 "Atlas Omniverse",
 "Atlas Infinity",
 "Atlas Eternal",
 "Atlas 3000 The Ultimate Legacy"
];
const badgeCopy={
 az:["Status","Ümumi ziyarət günü","Qazanılmış status","Status kataloqu","Hələ qazanılmış status yoxdur.","Qazanılmış status fasilə zamanı itmir.","Xüsusi nailiyyət","3000 günlük fizika səyahətinin xatirəsi.","Gün aralığı","Kataloq bütün statusların dizaynını göstərir."],
 en:["Status","Total visit days","Earned status","Status catalog","No earned status yet.","Earned status stays yours during breaks.","Special achievement","A keepsake of a 3000-day physics journey.","Day range","The catalog shows the design of every status."],
 ru:["Статус","Всего дней посещений","Полученный статус","Каталог статусов","Полученных статусов пока нет.","Полученный статус сохраняется во время перерывов.","Особое достижение","Память о 3000 днях изучения физики.","Диапазон дней","В каталоге представлены все статусы."],
 tr:["Statü","Toplam ziyaret günü","Kazanılan statü","Statü kataloğu","Henüz kazanılmış statü yok.","Kazanılan statü molalarda kaybolmaz.","Özel başarı","3000 günlük fizik yolculuğunun hatırası.","Gün aralığı","Katalogda tüm statülerin tasarımları bulunur."],
 fr:["Statut","Total des jours de visite","Statut obtenu","Catalogue des statuts","Aucun statut obtenu pour le moment.","Les statuts obtenus restent acquis pendant les pauses.","Distinction spéciale","Un souvenir de 3000 jours de voyage en physique.","Intervalle de jours","Le catalogue présente tous les emblèmes."]
};
const lang=()=> (root.lang||"az").split("-")[0];
const bw=()=>badgeCopy[lang()]||badgeCopy.az;
const badgeRank=total=>total>=3000?429:Math.max(0,Math.min(428,Math.floor(total/7)));
const badgeDay=rank=>rank===429?3000:rank*7;
const badgeName=rank=>badges[rank-1];
const motifs={
 star:'<path d="M48 18 55 35 73 36 59 48 63 66 48 55 33 66 37 48 23 36 41 35Z"/>',
 spark:'<path d="M48 18 53 34 68 40 53 46 48 63 43 46 28 40 43 34Z"/><path d="m69 19 3 8 8 3-8 3-3 8-3-8-8-3 8-3Z"/>',
 orbit:'<circle cx="48" cy="40" r="8"/><g fill="none" stroke="G" stroke-width="2"><ellipse cx="48" cy="40" rx="25" ry="11" transform="rotate(40 48 40)"/><ellipse cx="48" cy="40" rx="25" ry="11" transform="rotate(-40 48 40)"/></g>',
 pulse:'<path d="M18 43h16l6-14 9 25 8-22 5 11h16" fill="none" stroke="G" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
 flame:'<path d="M49 13c2 15 20 22 20 37a21 21 0 1 1-42 0c0-11 7-19 13-26-2 12 4 15 7 18 5-9 3-18 2-29Z"/><path d="M48 46c4 5 8 8 8 14a8 8 0 1 1-16 0c0-6 5-10 8-14Z" fill="#101625"/>',
 bolt:'<path d="M54 14 25 45h22l-5 23 30-34H50Z"/>',
 wings:'<path d="M48 52 15 22l5 25 15 12 13 10 13-10 15-12 5-25-33 30Z"/><path d="m20 26 28 15 28-15M30 49l18 15 18-15" fill="none" stroke="#101625" stroke-width="2.5"/>',
 shield:'<path d="m48 17 25 10v19c0 15-9 23-25 29-16-6-25-14-25-29V27Z"/><path d="m48 26 15 7v13c0 10-6 16-15 21-9-5-15-11-15-21V33Z" fill="#151b2a"/><path d="m38 46 7 7 14-15" fill="none" stroke="G" stroke-width="3"/>',
 helmet:'<path d="M25 34Q26 16 48 16t23 18v22l-10 8-13-8-13 8-10-8Z"/><path d="M27 39h42l-5 10H53l-5 13-5-13H32Z" fill="#121825"/>',
 crown:'<path d="m20 56 7-30 13 12 8-23 8 23 13-12 7 30Z"/><rect x="23" y="60" width="50" height="5" rx="2"/><circle cx="48" cy="13" r="3"/>',
 diamond:'<path d="m48 17 27 21-27 33-27-33Z"/><path d="M21 38h54M48 17 35 38l13 33 13-33Z" fill="none" stroke="#101625" stroke-width="2"/>',
 eclipse:'<circle cx="48" cy="40" r="24"/><circle cx="56" cy="32" r="21" fill="#111726"/><path d="M18 49q28-32 60-10" fill="none" stroke="G" stroke-width="2"/>',
 mountain:'<path d="m15 61 24-35 9 12 12-23 21 46Z"/><path d="m39 26 9 12 12-23 7 16-7-5-12 21-9-10-12 12Z" fill="#fff" opacity=".55"/>',
 crystal:'<path d="m48 14 16 14 6 29-22 15-22-15 6-29Z"/><path d="M48 14v58M32 28l16 15 16-15M26 57l22-14 22 14" fill="none" stroke="#111726" stroke-width="2"/>',
 comet:'<path d="M20 18 59 34A17 17 0 1 1 36 56Z"/><path d="m20 36 13 16M36 15l15 12" fill="none" stroke="G" stroke-width="3" stroke-linecap="round"/>',
 hourglass:'<path d="M28 17h40v10L54 42l14 15v11H28V57l14-15-14-15Z"/><path d="m35 28 13 13 13-13M35 58l13-12 13 12" fill="#101625"/>',
 compass:'<circle cx="48" cy="42" r="25" fill="none" stroke="G" stroke-width="2"/><path d="m61 20-5 30-22 14 5-30Z"/><circle cx="48" cy="42" r="4" fill="#111726"/>',
 infinity:'<path d="M48 41C22 6 8 49 28 56c7 3 15-8 20-15 25-35 40 8 20 15-8 3-15-8-20-15Z" fill="none" stroke="G" stroke-width="5" stroke-linecap="round"/>',
 book:'<path d="M48 27Q30 14 17 25v36q17-8 31 4 14-12 31-4V25Q66 14 48 27Z"/><path d="M48 27v38M24 33q10-1 18 5m-18 6q10-1 18 5m30-16q-10-1-18 5m18 6q-10-1-18 5" fill="none" stroke="#111726" stroke-width="2"/>',
 forge:'<path d="M17 27h62l-13 13H55v12l13 11H28l13-11V40H29Z"/><path d="M40 17h15v6H40Z"/>',
 key:'<circle cx="37" cy="31" r="13" fill="none" stroke="G" stroke-width="5"/><path d="m45 41 25 24m-8-8 8-8m-2 14 8-8" fill="none" stroke="G" stroke-width="6" stroke-linecap="round"/>',
 singularity:'<circle cx="48" cy="42" r="23" fill="none" stroke="G" stroke-width="4"/><circle cx="48" cy="42" r="13" fill="#050811"/><ellipse cx="48" cy="42" rx="32" ry="9" transform="rotate(-28 48 42)" fill="none" stroke="G" stroke-width="3"/>',
};
const familyRules=[
 [/Crown|Sovereign|Emperor|Imperium|Regent|Imperial|Dominion/,"crown"],
 [/Knight|Commander/,"helmet"],[/Sentinel|Guardian|Vanguard/,"shield"],
 [/Phoenix|Falcon|Striker/,"wings"],[/Flame|fire|Blaze|Inferno|Prometheus/,"flame"],
 [/Forge|forge/,"forge"],[/Singularity|Vortex/,"singularity"],[/Infinity|Infinite|Eternal|Eternum|Omniverse/,"infinity"],
 [/Apex|Zenith|Ascendant|Rise|Olympus/,"mountain"],[/Eclipse|Shadow|Phantom|Spectre/,"eclipse"],
 [/Diamond|Crystal|Onyx|Obsidian/,"diamond"],[/Architect|Legacy|Master|Legend/,"book"],
 [/Paragon|Champion|Ace|Elite|Prestige/,"crystal"],[/Oracle|Polaris|Nexus|Horizon/,"compass"],
 [/Volt|Storm|Tempest/,"bolt"],[/Spark|Luminar|Radiant/,"spark"],[/Pulse/,"pulse"],
 [/Origin|Core|Quantum|Aether|Celestial|Cosmic|Galactic/,"orbit"],[/Chronos|Beyond Time/,"hourglass"],
 [/Nova|Nebula|Solar|Lunar|Astral|Stellar|Orion|Helios|Hyperion|born|Born/,"star"],
 [/Prime|Invictus|Absolute/,"key"]
];
const pigmentRules=[[/Golden|Solar|Sun|Radiant|Helios|Crown/,42],[/Silver|Lunar|Moon|Crystal/,205],[/Emerald/,145],[/Sapphire|Quantum/,224],[/Crimson|Blaze|Inferno|Flame|fire/,4],[/Diamond/,190],[/Void|Obsidian|Eclipse|Shadow|Phantom|Onyx/,269],[/Nova|Phoenix/,315],[/Galactic|Astral|Celestial|Stellar/,250]];
let badgeUID=0;
function badgeArtwork(rank){
 const uid="pa30-g"+(++badgeUID),g="url(#"+uid+")",name=badgeName(rank),day=badgeDay(rank);
 if(rank===429){
  return '<svg xmlns="'+ns+'" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><defs><linearGradient id="'+uid+'" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff0b4"/><stop offset=".48" stop-color="#e3b554"/><stop offset="1" stop-color="#8b5b1b"/></linearGradient></defs><rect x="0" y="0" width="100" height="100" rx="14" fill="#0b0e18"/><circle cx="50" cy="49" r="38" fill="none" stroke="'+g+'" stroke-width=".55"/><path d="M50 11 83 30 83 68 50 87 17 68 17 30Z" fill="#141925" stroke="'+g+'" stroke-width="1.25"/><g fill="#b18b46">'+Array.from({length:16},(_,i)=>'<circle cx="'+(50+44*Math.cos(i*Math.PI/8)).toFixed(2)+'" cy="'+(49+44*Math.sin(i*Math.PI/8)).toFixed(2)+'" r="'+(i%2===0?'.9':'.45')+'"/>').join("")+'</g><path d="m33 37 4-15 8 8 5-12 5 12 8-8 4 15Z" fill="'+g+'"/><text x="50" y="57" text-anchor="middle" font-size="18.5" font-weight="900" font-family="system-ui,sans-serif" fill="'+g+'">3000</text><path d="M31 63h38" stroke="'+g+'" stroke-width=".7"/><text x="50" y="73" text-anchor="middle" font-family="system-ui,sans-serif" font-size="6.1" letter-spacing="2" fill="#ffe0a0">ATLAS</text></svg>';
 }
 const base=pigmentRules.find(([re])=>re.test(name))?.[1]??((rank*137.508)%360);
 const hue=(base+(rank%13)*2.7)%360,light=69+(rank%4)*3;
 const color='hsl('+hue.toFixed(1)+' 80% '+light+'%)',dark='hsl('+hue.toFixed(1)+' 64% 36%)';
 const motif=familyRules.find(([re])=>re.test(name))?.[1]||"star";
 const frames=['M48 4 86 25 86 69 48 91 10 69 10 25Z','M48 5Q78 5 87 29L85 64 48 92 11 64 9 29Q18 5 48 5Z','M48 4 80 16 92 48 80 80 48 92 16 80 4 48 16 16Z','M48 4 87 17 85 63 48 92 11 63 9 17Z'];
 const dots=Array.from({length:5+(rank%4)},(_,i)=>{const a=(i*2*Math.PI/(5+rank%4))+(rank%12)*Math.PI/24;return '<circle cx="'+(48+39*Math.sin(a)).toFixed(2)+'" cy="'+(48+39*Math.cos(a)).toFixed(2)+'" r="'+(1+(i%2)*.6)+'" fill="'+color+'" opacity=".75"/>';}).join("");
 return '<svg xmlns="'+ns+'" viewBox="0 0 96 96" aria-hidden="true" focusable="false"><defs><linearGradient id="'+uid+'" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f6faff"/><stop offset=".36" stop-color="'+color+'"/><stop offset="1" stop-color="'+dark+'"/></linearGradient></defs><path d="'+frames[rank%4]+'" fill="#111726" stroke="'+g+'" stroke-width="2"/><circle cx="48" cy="48" r="34" fill="none" stroke="'+color+'" stroke-width=".6" opacity=".5"/>'+dots+'<g fill="'+g+'" transform="translate(7 -1) scale(.85)">'+motifs[motif].replaceAll("G",g)+'</g><rect x="20" y="70" width="56" height="17" rx="8" fill="#0b101a" stroke="'+color+'" stroke-width=".6"/><text x="48" y="82" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="10.5" fill="'+color+'">'+day+'</text></svg>';
}
function badgeMark(rank,cls){
 const mark=element("span",cls||"pa30-badge-mark");
 // All SVG markup is assembled exclusively from internal, fixed artwork and numeric ranks.
 mark.innerHTML=badgeArtwork(rank);mark.setAttribute("aria-hidden","true");return mark;
}
function badgeEntry(rank,cls){
 const item=element("div",cls||"pa30-badge-entry");item.setAttribute("data-badge-rank",String(rank));
 if(rank===429)item.classList.add("pa30-final-badge");
 const copy=element("div","pa30-badge-copy"),name=element("strong","pa30-badge-name",badgeName(rank));
 copy.append(name);
 if(rank===429)copy.append(element("span","pa30-badge-special",bw()[6]));
 copy.append(element("span","pa30-badge-day",number(badgeDay(rank))+" "+words()[2]));
 item.append(badgeMark(rank),copy);return item;
}
const PAGE_SIZE=20;
function catalogRange(page){
 const from=page*PAGE_SIZE+1,to=Math.min(badges.length,(page+1)*PAGE_SIZE);
 return number(badgeDay(from))+"–"+number(badgeDay(to))+" "+words()[2];
}
function buildCatalog(){
 const details=element("details","pa30-catalog"),summary=element("summary","pa30-catalog-summary");
 const desc=element("p","pa30-catalog-desc"),row=element("div","pa30-catalog-control"),label=element("span","pa30-range-label");
 const picker=element("details","pa30-range-picker"),trigger=element("summary","pa30-range-trigger"),range=element("span","pa30-range-value"),chevron=element("span","pa30-range-chevron","⌄");
 chevron.setAttribute("aria-hidden","true");trigger.append(range,chevron);
 const grid=element("div","pa30-range-grid"),list=element("div","pa30-catalog-list");list.setAttribute("role","list");grid.setAttribute("role","group");
 picker.append(trigger,grid);row.append(label,picker);details.append(summary,desc,row,list);
 const c={details,summary,desc,label,picker,trigger,range,grid,list,locale:null,page:-1,selected:0,buttons:[]};
 details.addEventListener("toggle",()=>{if(details.open)updateCatalog(c);else picker.open=false});
 return c;
}
function updateCatalog(c){
 if(!c)return;const w=bw(),l=lang(),page=c.selected;
 c.summary.textContent=w[3];c.desc.textContent=w[9];c.label.textContent=w[8];
 c.range.textContent=catalogRange(page);c.grid.setAttribute("aria-label",w[8]);
 if(c.locale!==l){
  c.grid.replaceChildren();c.buttons=[];
  for(let i=0;i<Math.ceil(badges.length/PAGE_SIZE);i++){
   const button=element("button","pa30-range-card",catalogRange(i));button.type="button";
   button.addEventListener("click",()=>{c.selected=i;c.picker.open=false;updateCatalog(c);c.trigger.focus({preventScroll:true})});
   c.grid.append(button);c.buttons.push(button);
  }
  c.locale=l;c.page=-1;
 }
 for(let i=0;i<c.buttons.length;i++)c.buttons[i].setAttribute("aria-pressed",String(i===page));
 if(c.details.open&&c.page!==page){
  c.list.replaceChildren();
  for(let rank=page*PAGE_SIZE+1;rank<=Math.min(badges.length,(page+1)*PAGE_SIZE);rank++){
   const entry=badgeEntry(rank);entry.setAttribute("role","listitem");c.list.append(entry);
  }
  c.page=page;
 }
}

function number(n){try{return new Intl.NumberFormat(root.lang||"az").format(n)}catch(_){return String(n)}}
function dismiss(){
 clearTimeout(displayTimer);clearTimeout(removeTimer);
 if(toast){toast.remove();toast=null;}
}
const previewCopy={
 az:["Bildirişi önizlə","Bildiriş önizləməsi"],
 en:["Preview notification","Notification preview"],
 ru:["Предпросмотр уведомления","Предпросмотр уведомления"],
 tr:["Bildirimi önizle","Bildirim önizlemesi"],
 fr:["Aperçu de la notification","Aperçu de la notification"]
};
const previewWords=()=>previewCopy[lang()]||previewCopy.az;
function show(){
 if(!document.getElementById("platforma-haqqinda"))return;
 let s=visit(),now=today();
 if(!s.enabled||s.shown===now)return;
 s.shown=now;write(s);renderNotification(s,false);refresh();
}
function previewNotification(){
 // A manual preview is read-only, independent of the daily limit and opt-out.
 if(modal?.open)modal.close();
 renderNotification(read(),true);
}
function renderNotification(s,preview){
 dismiss();
 const w=words(),box=element("aside","pa29-streak-toast");
 box.setAttribute("translate","no");
 if(preview)box.setAttribute("data-pa30-preview","true");
 const info=element("div","pa29-streak-copy");
 info.setAttribute("role","status");info.setAttribute("aria-live","polite");
 info.append(element("span","pa29-streak-kicker",w[0]),element("strong","pa29-streak-count",number(preview?count(s):s.current)+" "+w[9]),element("span","pa29-streak-sub",preview?previewWords()[1]:local()[0]));
 const rank=badgeRank(s.total),mark=element("div","pa29-toast-mark");
 if(rank){
  box.classList.add("pa30-status-toast");box.setAttribute("data-badge-rank",String(rank));
  if(rank===429)box.classList.add("pa30-final-toast");
  mark.append(badgeMark(rank));
  info.append(element("strong","pa30-toast-status",badgeName(rank)));
 }else mark.append(icon());
 const close=element("button","pa30-toast-close","×");close.type="button";close.setAttribute("aria-label",local()[1]);close.title=local()[1];close.addEventListener("click",dismiss);
 box.append(mark,info,close);toast=box;
 // Native dialogs occupy the top layer, so mount within an open topics dialog when needed.
 const dialog=document.querySelector("dialog[open]");(dialog||document.body).append(box);
 displayTimer=setTimeout(()=>{if(toast===box){box.classList.add("pa29-streak-leaving");removeTimer=setTimeout(()=>{if(toast===box)dismiss()},300)}},3300);
}
let stats=null,modalStats=null,headerBadges=[],modal=null,modalClose=null;
function count(s){return s.last===today()||s.last===today()-1?s.current:0}
function updateStats(stats,s,w){
 if(!stats)return;
 stats.title.textContent=w[0];stats.caption.textContent=w[1];stats.current.textContent=number(count(s))+" "+w[2];
 stats.bestLabel.textContent=w[3];stats.best.textContent=number(s.best);
 stats.totalLabel.textContent=w[4];stats.total.textContent=number(s.total);
 stats.toggle.textContent=w[s.enabled?5:6];stats.toggle.setAttribute("aria-pressed",String(s.enabled));stats.toggle.setAttribute("aria-label",w[8]);stats.note.textContent=w[7];stats.preview.textContent=previewWords()[0];
 const rank=badgeRank(s.total),key=rank+":"+lang(),b=bw();
 stats.earnedTitle.textContent=b[2];
 if(stats.earnedKey!==key){
  stats.earned.replaceChildren();
  if(rank){
   const card=badgeEntry(rank,"pa30-earned-badge");
   if(rank===429){
    const title=card.querySelector(".pa30-badge-name");
    title.textContent="ATLAS 3000";title.after(element("span","pa30-final-subtitle","THE ULTIMATE LEGACY"));
    card.append(element("p","pa30-final-memory",b[7]));
   }
   stats.earned.append(card);
  }else stats.earned.append(element("p","pa30-catalog-desc",b[4]));
  stats.earned.append(element("p","pa30-catalog-desc",b[5]));
  stats.earnedKey=key;
 }
 updateCatalog(stats.catalog);
}
function updateHeaderEmblem(headerBadge,rank){
 if(headerBadge.rank===rank)return;
 headerBadge.emblem.replaceChildren(rank?badgeMark(rank):headerBadge.baseIcon);
 headerBadge.rank=rank;
 if(rank)headerBadge.button.setAttribute("data-atlas-status",badgeName(rank));
 else headerBadge.button.removeAttribute("data-atlas-status");
}
function refresh(){
 const s=read(),w=words(),rank=badgeRank(s.total);
 updateStats(stats,s,w);updateStats(modalStats,s,w);
 for(const headerBadge of headerBadges){
  headerBadge.value.textContent=number(count(s))+" "+local()[2];
  updateHeaderEmblem(headerBadge,rank);
  headerBadge.button.setAttribute("aria-label",w[0]+": "+number(count(s))+" "+w[2]+(rank?", "+badgeName(rank):""));
  headerBadge.button.title=rank?w[0]+" · "+badgeName(rank):w[0];
 }
 if(modalClose){modalClose.setAttribute("aria-label",local()[1]);modalClose.title=local()[1]}
}
function buildStats(id){
 const sec=element("section","pa29-streak-card");sec.setAttribute("translate","no");sec.setAttribute("aria-labelledby",id);
 const head=element("div","pa29-streak-head"),col=element("div","pa29-streak-copy");
 const title=element("h2","pa29-streak-heading");title.id=id;const caption=element("span","pa29-streak-kicker"),current=element("strong","pa29-streak-count");col.append(title,caption,current);head.append(icon(),col);
 const metrics=element("div","pa29-streak-metrics"),a=element("div","pa29-streak-metric"),b=element("div","pa29-streak-metric");
 const best=element("strong"),bestLabel=element("span"),total=element("strong"),totalLabel=element("span");
 a.append(best,bestLabel);b.append(total,totalLabel);metrics.append(a,b);
 const toggle=element("button","pa29-streak-toggle");toggle.type="button";toggle.addEventListener("click",()=>{const state=read();state.enabled=!state.enabled;write(state);if(!state.enabled)dismiss();refresh()});
 const preview=element("button","pa29-streak-toggle pa30-preview-button");preview.type="button";preview.addEventListener("click",previewNotification);
 const note=element("p","pa29-streak-note"),earnedTitle=element("h3","pa30-earned-title"),earned=element("div","pa30-earned"),catalog=buildCatalog();
 sec.append(head,metrics,earnedTitle,earned,preview,catalog.details,toggle,note);
 return {sec,title,caption,current,best,bestLabel,total,totalLabel,toggle,preview,note,earnedTitle,earned,earnedKey:null,catalog};
}
function addStats(){
 const about=document.getElementById("platforma-haqqinda");if(!about||stats)return;
 stats=buildStats("pa29-streak-title");
 const anchor=about.querySelector(".platforma-stat")||about.firstElementChild;if(anchor)anchor.after(stats.sec);else about.append(stats.sec);
 refresh();
}
function openStats(){
 if(!modal){
  modal=element("dialog","pa29-streak-dialog");modal.setAttribute("aria-labelledby","pa29-dialog-title");
  modalStats=buildStats("pa29-dialog-title");
  modalClose=element("button","pa29-dialog-close","×");modalClose.type="button";
  modalClose.addEventListener("click",()=>modal.close());
  modal.append(modalClose,modalStats.sec);
  modal.addEventListener("close",()=>{if(toast&&modal.contains(toast))dismiss()});
  modal.addEventListener("click",e=>{if(e.target===modal)modal.close()});
  document.body.append(modal);
 }
 visit();refresh();
 if(!modal.open){modal.showModal();modalClose.focus({preventScroll:true})}
}
function addHeaderBadge(){
 if(headerBadges.length)return;
 const targets=[
  [document.querySelector("#pa20-header .pa21-header-actions"),false],
  [document.querySelector("#sol-panel .sol-ust-setir"),true]
 ];
 for(const [actions,desktop] of targets){
  if(!actions)continue;
  const btn=element("button","pa29-streak-button"+(desktop?" pa29-streak-desktop":"")),value=element("span","pa29-streak-button-value");
  btn.type="button";btn.setAttribute("aria-haspopup","dialog");btn.setAttribute("translate","no");
  const emblem=element("span",desktop?"pa30-shortcut-emblem":"pa30-mobile-emblem");emblem.setAttribute("aria-hidden","true");
  if(desktop){
   const crown=document.createElementNS(ns,"svg");
   crown.setAttribute("viewBox","0 0 48 48");crown.setAttribute("aria-hidden","true");
   const path=document.createElementNS(ns,"path");path.setAttribute("d","M24 2 43 13 43 35 24 46 5 35 5 13Z");path.setAttribute("fill","#121825");path.setAttribute("stroke","#e5bd69");path.setAttribute("stroke-width","1.5");crown.append(path);
   const ring=document.createElementNS(ns,"circle");ring.setAttribute("cx","24");ring.setAttribute("cy","24");ring.setAttribute("r","17");ring.setAttribute("fill","none");ring.setAttribute("stroke","#d9ac50");ring.setAttribute("stroke-width",".65");crown.append(ring);
   const crownMark=document.createElementNS(ns,"path");crownMark.setAttribute("d","M13 29 16 18 21 23 24 13 27 23 32 18 35 29Z M14 32h20v2H14Z");crownMark.setAttribute("fill","#e8c36e");crown.append(crownMark);emblem.append(crown);
   const title=element("span","pa30-shortcut-title","Atlas Streak"),copy=element("span","pa30-shortcut-copy");copy.append(title,value);
   const arrow=element("span","pa30-shortcut-arrow","›");arrow.setAttribute("aria-hidden","true");
   btn.append(emblem,copy,arrow);actions.after(btn);
  }else{emblem.append(icon());btn.append(emblem,value);actions.append(btn)}
  btn.addEventListener("click",openStats);
  headerBadges.push({button:btn,value,emblem,baseIcon:emblem.firstElementChild,rank:0});
 }
 refresh();
}
function requestOnNextPage(){try{sessionStorage.setItem(REQUEST,String(today()))}catch(_){}}
function takeRequest(){try{const t=sessionStorage.getItem(REQUEST);sessionStorage.removeItem(REQUEST);return t===String(today())}catch(_){return false}}
function init(){
 visit();
 const main=!!document.getElementById("platforma-haqqinda");
 if(main){
  addStats();addHeaderBadge();
  const obs=new MutationObserver(()=>refresh());obs.observe(root,{attributes:true,attributeFilter:["lang"]});
  if(takeRequest()||new URLSearchParams(location.search).get("nav")==="topics")setTimeout(show,180);
 }
 // Use delegated events, not replacements of the site's existing navigation code.
 document.addEventListener("click",e=>{
  const t=e.target instanceof Element?e.target.closest("button,a"):null;if(!t)return;
  if(main&&t.matches('[data-pa20-tab="topics"],[data-v12-open="topics"],[data-v12-filter="topics"],#mobil-menyu-btn')){
   requestAnimationFrame(show);
  }else if(!main&&t.matches("#pa22-page-nav a")){
   try{const u=new URL(t.href,location.href);if(u.origin===location.origin&&u.searchParams.get("nav")==="topics")requestOnNextPage();}catch(_){}
  }
 },true);
 document.addEventListener("physatlas:progresschange",()=>{memory=blank();visit();refresh()});window.addEventListener("storage",e=>{if(e.key===KEY){if(!read().enabled)dismiss();refresh()}});
 window.addEventListener("pageshow",()=>{visit();refresh()});
 document.addEventListener("visibilitychange",()=>{if(!document.hidden){visit();refresh()}});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
