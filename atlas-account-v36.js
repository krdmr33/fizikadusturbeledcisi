(()=>{
"use strict";
if(document.getElementById("pa-account"))return;
const strings={
az:["Hesabım","Qonaq rejimi","Google ilə daxil ol","Hesabdan çıx","Google girişi hazırlanır. Hələlik hesab olmadan istifadə edə bilərsən.","Hesab məlumatlarını yükləmək mümkün olmadı. Yenidən yoxla.","Google girişini tamamlayaraq hesabına daxil ol.","Giriş tamamlanmadı. Yenidən yoxla.","Qeyd: qeydlər, seçilmişlər və streak hələ cihazda saxlanılır."],
en:["My account","Guest mode","Sign in with Google","Sign out","Google sign-in is being prepared. You can still use the site as a guest.","Could not load account. Try again.","Continue with Google to sign in.","Sign-in was not completed. Try again.","Notes, favorites and streak are still stored on this device."],
tr:["Hesabım","Misafir modu","Google ile giriş yap","Çıkış yap","Google girişi hazırlanıyor. Misafir olarak devam edebilirsin.","Hesap yüklenemedi. Tekrar dene.","Google ile hesabına giriş yap.","Giriş tamamlanmadı. Tekrar dene.","Notlar, favoriler ve seri şimdilik cihazda saklanır."],
ru:["Мой аккаунт","Гостевой режим","Войти через Google","Выйти","Вход через Google готовится. Сайт доступен без аккаунта.","Не удалось загрузить аккаунт. Попробуйте снова.","Войдите через Google.","Вход не завершён. Попробуйте снова.","Заметки, избранное и серия пока хранятся на устройстве."],
fr:["Mon compte","Mode invité","Se connecter avec Google","Se déconnecter","Connexion Google en préparation. Le site reste accessible sans compte.","Impossible de charger le compte. Réessayez.","Connectez-vous avec Google.","Connexion non terminée. Réessayez.","Les notes, favoris et séries restent sur cet appareil."]
};
const lang=()=>strings[document.documentElement.lang?.slice(0,2)]||strings.az;
const create=(tag,props={})=>Object.assign(document.createElement(tag),props);
const root=create("div",{id:"pa-account"}), btn=create("button",{id:"pa-account-trigger",type:"button"}), panel=create("section",{id:"pa-account-panel",hidden:true});
btn.setAttribute("aria-expanded","false");btn.setAttribute("aria-controls",panel.id);
btn.innerHTML='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="16" cy="10.5" r="5"/><path d="M5.5 27c0-6 4.8-10 10.5-10s10.5 4 10.5 10"/></svg>';
const svg=btn.firstChild,img=create("img",{alt:"",hidden:true,referrerPolicy:"no-referrer"});btn.append(img);
img.addEventListener("error",()=>{img.hidden=true;svg.hidden=false});
const title=create("h2"), note=create("p"), action=create("button",{type:"button"}), extra=create("p");
panel.append(title,note,action,extra);root.append(btn,panel);document.body.append(root);if(window.AtlasProgress){extra.hidden=true;window.AtlasProgress.mount(panel)}
const betaLabel={az:"Atlas Community · Qapalı sınaq",tr:"Atlas Community · Kapalı test",en:"Atlas Community · Private beta",ru:"Atlas Community · Закрытый тест",fr:"Atlas Community · Test privé"};
const beta=create("button",{type:"button",hidden:true,id:"pa-community-beta"});
const overlay=create("dialog",{id:"pa-community-overlay"});
const closeBeta=create("button",{type:"button",textContent:"×"});closeBeta.setAttribute("aria-label","Close Atlas Community");
const frame=create("iframe",{title:"Atlas Community",referrerPolicy:"no-referrer"});
frame.setAttribute("sandbox","allow-scripts allow-same-origin allow-modals");
overlay.append(closeBeta,frame);document.body.append(overlay);panel.append(beta);
let betaAllowed=false,betaLive=false;
const closeCommunity=()=>{if(overlay.open)overlay.close();frame.removeAttribute("src")};
closeBeta.addEventListener("click",closeCommunity);overlay.addEventListener("close",()=>frame.removeAttribute("src"));
beta.addEventListener("click",()=>{if(!betaAllowed||!profile)return;panel.hidden=true;btn.setAttribute("aria-expanded","false");frame.sandbox.toggle("allow-forms",betaLive);frame.src="/_atlas-community/";overlay.showModal()});
let profile=null,ready=false,failed=false,loading=false;
const initial=new URL(location.href), authError=initial.searchParams.get("atlasAccount")==="error";
if(authError){initial.searchParams.delete("atlasAccount");history.replaceState(null,"",initial.href)}
function render(){beta.hidden=!betaAllowed||!profile;beta.textContent=betaLabel[document.documentElement.lang?.slice(0,2)]||betaLabel.az;const t=lang();btn.setAttribute("aria-label",t[0]);btn.title=t[0];title.textContent=profile?.name||t[1];note.textContent=profile?.email||(failed?t[5]:authError?t[7]:ready?t[6]:t[4]);action.textContent=profile?t[3]:t[2];action.disabled=loading||(!ready&&!failed);extra.textContent=t[8];}
async function load(){loading=true;render();try{const r=await fetch("/api/account/me",{cache:"no-store",credentials:"same-origin"});if(!r.ok)throw Error();const d=await r.json();ready=d.configured===true;profile=d.profile||null;betaAllowed=d.communityBeta===true;betaLive=d.communityLive===true;failed=false;window.AtlasProgress?.connect(profile);if(profile?.picture){if(img.src!==profile.picture){img.src=profile.picture;img.hidden=false;svg.hidden=true}}else{img.hidden=true;svg.hidden=false}}catch{failed=true;ready=false;betaAllowed=false;betaLive=false;closeCommunity()}finally{loading=false;render()}}
btn.addEventListener("click",()=>{panel.hidden=!panel.hidden;btn.setAttribute("aria-expanded",String(!panel.hidden));render();if(!panel.hidden&&failed)load()});
document.addEventListener("click",e=>{if(!root.contains(e.target)){panel.hidden=true;btn.setAttribute("aria-expanded","false")}});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!panel.hidden){panel.hidden=true;btn.setAttribute("aria-expanded","false");btn.focus()}});
action.addEventListener("click",async()=>{if(!ready){load();return}if(!profile){location.assign("/api/account/start?return="+encodeURIComponent(location.pathname+location.search+location.hash));return}loading=true;render();try{await window.AtlasProgress?.flush();const r=await fetch("/api/account/logout",{method:"POST",credentials:"same-origin"});if(!r.ok)throw Error();await window.AtlasProgress?.disconnect();profile=null;betaAllowed=false;betaLive=false;closeCommunity();img.hidden=true;svg.hidden=false;failed=false}catch{failed=true}finally{loading=false;render()}});
new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
render();load();if(authError){panel.hidden=false;btn.setAttribute("aria-expanded","true")}
})();

