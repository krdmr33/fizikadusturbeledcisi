/* PhysAtlas V31 · optional cloud tutor, explicit mode and quota information. */
(function(){
"use strict";
const copy={
az:{plan:"PULSUZ PLAN",local:"Yerli assistant",ready:"Bulud AI hazırdır",ai:"Bulud AI · Gemma 4",enable:"Avtomatik rejimi aktiv et",auto:"Avtomatik rejim",disable:"Yerli rejim",intro:"Yerli Atlas əvvəlcə özü cavab axtarır. Yalnız cavabı tapa bilmədikdə sual və son 2 qısa bulud söhbəti Cloudflare-ə göndərilir. Şəxsi məlumat yazma.",active:"Gündəlik 10 000 neuron bütün sayt üçün ortaqdır. İnternet axtarışı hələ yoxdur.",quota:"Gündəlik pulsuz AI limiti doldu",reset:"AI Bakı vaxtı ilə 04:00-da yenidən açılacaq. Yerli assistant işləyir.",rate:"Çox sürətli sorğu göndərildi",rateDesc:"Bir dəqiqə sonra yenə yoxla. Hələlik yerli assistant işləyir.",error:"Bulud AI müvəqqəti əlçatan deyil",errorDesc:"Yerli assistant cavab verir; bir az sonra yenə yoxla.",private:"Şəxsi məlumatı göndərmə",privateDesc:"Buluda göndərilmədi. Şəxsi məlumatı çıxarıb yenidən yaz.",retry:"Yenidən yoxla",close:"Bağla",localReply:"Yerli cavab",aiReply:"AI cavabı · Gemma 4",safetyReply:"Təhlükəsizlik cavabı",footer:"Cavabları yoxla. Söhbət cihazında saxlanır; avtomatik rejimdə yalnız yerli cavabı olmayan suallar və qısa bulud konteksti Cloudflare-ə ötürülür.",side:"Fizika düsturları, məsələlər və izahlar. Yerli assistant və könüllü bulud AI rejimi.",disclaimer:"AI səhv edə bilər. Düsturları və nəticələri dərsliklə yoxla."},
en:{plan:"FREE PLAN",local:"Local assistant",ready:"Cloud AI available",ai:"Cloud AI · Gemma 4",enable:"Enable automatic mode",auto:"Automatic mode",disable:"Local mode",intro:"Atlas looks for a local answer first. Only unresolved questions and up to 2 recent short cloud exchanges are sent to Cloudflare. Do not include personal information.",active:"10,000 daily neurons are shared by the whole site. Web search is not available yet.",quota:"Daily free AI limit reached",reset:"AI resets at 04:00 Baku time. The local assistant remains available.",rate:"Too many requests",rateDesc:"Try again in a minute. The local assistant is available.",error:"Cloud AI temporarily unavailable",errorDesc:"The local assistant is answering. Try again shortly.",private:"Remove personal information",privateDesc:"Nothing was sent to cloud AI. Remove personal information and try again.",retry:"Try again",close:"Dismiss",localReply:"Local answer",aiReply:"AI answer · Gemma 4",safetyReply:"Safety response",footer:"Verify answers. Chat stays on this device; in automatic mode only unresolved questions and short cloud context are sent to Cloudflare.",side:"Physics formulas, problems and explanations. Local assistant and optional cloud AI.",disclaimer:"AI can make mistakes. Verify formulas and results with your textbook."},
tr:{plan:"ÜCRETSİZ PLAN",local:"Yerel asistan",ready:"Bulut yapay zekâ hazır",ai:"Bulut AI · Gemma 4",enable:"Otomatik modu etkinleştir",auto:"Otomatik mod",disable:"Yerel mod",intro:"Atlas önce yerel yanıt arar. Yalnızca yanıt bulamadığı sorular ve son 2 kısa bulut konuşması Cloudflare’e gönderilir. Kişisel bilgi yazmayın.",active:"Günlük 10.000 neuron tüm site için ortaktır. Henüz internet araması yok.",quota:"Günlük ücretsiz AI limiti doldu",reset:"AI Bakü saatiyle 04.00'te yenilenir. Yerel asistan çalışmaya devam eder.",rate:"Çok fazla istek",rateDesc:"Bir dakika sonra tekrar deneyin. Yerel asistan kullanılabilir.",error:"Bulut AI geçici olarak kullanılamıyor",errorDesc:"Yerel asistan yanıt veriyor. Biraz sonra tekrar deneyin.",private:"Kişisel bilgileri kaldırın",privateDesc:"Bulut AI'a gönderilmedi. Kişisel bilgileri silip tekrar yazın.",retry:"Tekrar dene",close:"Kapat",localReply:"Yerel yanıt",aiReply:"AI yanıtı · Gemma 4",safetyReply:"Güvenlik yanıtı",footer:"Yanıtları kontrol edin. Sohbet cihazda kalır; otomatik modda yalnızca yanıtsız sorular ve kısa bulut bağlamı Cloudflare’e gönderilir.",side:"Fizik formülleri, problemler ve açıklamalar. Yerel asistan ve isteğe bağlı bulut AI.",disclaimer:"AI hata yapabilir. Formül ve sonuçları ders kitabıyla kontrol edin."},
ru:{plan:"БЕСПЛАТНЫЙ ТАРИФ",local:"Локальный помощник",ready:"Облачный ИИ доступен",ai:"Облачный ИИ · Gemma 4",enable:"Включить автоматический режим",auto:"Автоматический режим",disable:"Локальный режим",intro:"Atlas сначала ищет локальный ответ. Только вопросы без локального ответа и до двух недавних коротких облачных диалогов передаются в Cloudflare. Не вводите личные данные.",active:"10 000 нейронов в день — общий лимит сайта. Поиск в интернете пока недоступен.",quota:"Дневной бесплатный лимит ИИ исчерпан",reset:"Лимит обновится в 04:00 по Баку. Локальный помощник продолжает работать.",rate:"Слишком много запросов",rateDesc:"Попробуйте через минуту. Локальный помощник доступен.",error:"Облачный ИИ временно недоступен",errorDesc:"Отвечает локальный помощник. Попробуйте чуть позже.",private:"Удалите личные данные",privateDesc:"Данные не переданы облачному ИИ. Удалите личные данные и повторите.",retry:"Повторить",close:"Закрыть",localReply:"Локальный ответ",aiReply:"Ответ ИИ · Gemma 4",safetyReply:"Ответ безопасности",footer:"Проверяйте ответы. Чат остаётся на устройстве; в автоматическом режиме только вопросы без локального ответа и краткий облачный контекст передаются в Cloudflare.",side:"Формулы, задачи и объяснения по физике. Локальный помощник и облачный ИИ по выбору.",disclaimer:"ИИ может ошибаться. Сверяйте формулы и результаты с учебником."},
fr:{plan:"OFFRE GRATUITE",local:"Assistant local",ready:"IA cloud disponible",ai:"IA cloud · Gemma 4",enable:"Activer le mode automatique",auto:"Mode automatique",disable:"Mode local",intro:"Atlas cherche d’abord une réponse locale. Seules les questions sans réponse locale et jusqu’à deux échanges cloud récents sont transmis à Cloudflare. Ne saisis pas de données personnelles.",active:"10 000 neurones par jour sont partagés par tout le site. La recherche Web n’est pas encore disponible.",quota:"Limite quotidienne gratuite atteinte",reset:"L’IA sera réinitialisée à 04 h, heure de Bakou. L’assistant local reste disponible.",rate:"Trop de requêtes",rateDesc:"Réessaie dans une minute. L’assistant local reste disponible.",error:"IA cloud temporairement indisponible",errorDesc:"L’assistant local répond. Réessaie dans un instant.",private:"Retire les données personnelles",privateDesc:"Rien n’a été envoyé à l’IA cloud. Retire les données personnelles et réessaie.",retry:"Réessayer",close:"Fermer",localReply:"Réponse locale",aiReply:"Réponse IA · Gemma 4",safetyReply:"Réponse de sécurité",footer:"Vérifie les réponses. Le chat reste sur cet appareil ; en mode automatique, seules les questions sans réponse locale et le contexte cloud court sont transmis à Cloudflare.",side:"Formules, problèmes et explications de physique. Assistant local et IA cloud facultative.",disclaimer:"L’IA peut se tromper. Vérifie les formules et résultats dans ton manuel."}
};
const fair={
 az:["Hamı üçün ədalətli AI istifadəsi","Fizika suallarını qısa və aydın yaz, şəxsi məlumat paylaşma. Sadə sualları yerli Atlas cavablandırır; avtomatik rejim yalnız lazım olduqda bulud AI-dən istifadə edir. Gündəlik pulsuz limit hamıya ortaqdır. Cavabları yoxla.","AI-ni yenidən yoxla"],
 en:["Fair AI access for everyone","Ask clear, concise physics questions; do not share personal data. Local Atlas answers simple questions first; automatic mode uses cloud AI only when needed. The daily free quota is shared. Verify answers.","Retry cloud AI"],
 tr:["Herkes için adil AI kullanımı","Fizik sorularını kısa ve açık yaz; kişisel bilgi paylaşma. Yerel Atlas önce basit soruları yanıtlar; otomatik mod yalnızca gerektiğinde bulut AI kullanır. Günlük ücretsiz limit ortaktır. Yanıtları kontrol et.","Bulut AI'ı yeniden dene"],
 ru:["Доступ к ИИ для всех","Задавай вопросы по физике кратко и ясно, не делись личными данными. Atlas сначала отвечает локально; автоматический режим обращается к облачному ИИ только при необходимости. Бесплатный лимит общий. Проверяй ответы.","Повторить ИИ"],
 fr:["Un accès équitable à l’IA","Pose des questions de physique claires et courtes, sans données personnelles. Atlas répond d’abord localement ; le mode automatique utilise le cloud si nécessaire. Le quota gratuit quotidien est partagé. Vérifie les réponses.","Réessayer l’IA"]
};
const memoryCopy={
 az:["Atlas Memory","Yoxlanmış bilik","Yadda saxlanmış AI cavabı · yoxla","Yoxlanmış mövzu","Cihaz yaddaşında","AI cavablarını bu cihazda saxla","Yalnız seçilmiş müstəqil fizika sualları 30 gün bu cihazda saxlanır. AI cavabları tam yoxlanmış deyil. Söndürmək yaddaşı silir."],
 en:["Atlas Memory","Reviewed knowledge","Saved AI answer · verify","Reviewed topics","On this device","Save AI answers on this device","Only selected standalone physics answers stay on this device for 30 days. They are not fully fact-checked. Turning this off clears them."],
 tr:["Atlas Memory","Kontrol edilmiş bilgi","Kayıtlı AI yanıtı · kontrol et","Kontrol edilmiş konu","Bu cihazda","AI yanıtlarını bu cihazda sakla","Yalnızca seçili bağımsız fizik yanıtları 30 gün bu cihazda kalır. Tam doğrulanmış değildir. Kapatmak belleği siler."],
 ru:["Atlas Memory","Проверенные знания","Сохранённый ответ ИИ · проверь","Проверенные темы","На этом устройстве","Сохранять ответы ИИ на устройстве","Только выбранные самостоятельные ответы по физике хранятся 30 дней на устройстве. Они не полностью проверены. Отключение очищает память."],
 fr:["Atlas Memory","Connaissances vérifiées","Réponse IA enregistrée · à vérifier","Sujets vérifiés","Sur cet appareil","Conserver les réponses IA sur cet appareil","Seules certaines réponses autonomes de physique restent 30 jours sur cet appareil. Elles ne sont pas entièrement vérifiées. Désactiver efface la mémoire."]
};
const $=id=>document.getElementById(id);
const knowledge=()=>window.PA34Knowledge;
function renderMemory(){
 const k=knowledge(),box=$("pa34-memory");if(!k||!box)return;
 const m=memoryCopy[lang]||memoryCopy.az;
 setText("pa34-memory-title",m[0]);setText("pa34-memory-count",k.reviewedCount+" · "+m[3]+" | "+k.count()+" · "+m[4]);
 setText("pa34-memory-info",m[6]);setText("pa34-memory-toggle-label",m[5]);
 const sw=$("pa34-memory-toggle");if(sw)sw.checked=k.isEnabled();
}
const BACKUP_API="https://physatlas.seidbro2000.workers.dev/api/atlas-ai";
const diagLabel={az:"Xəta kodu",en:"Error code",tr:"Hata kodu",ru:"Код ошибки",fr:"Code d’erreur"};
let lastDiag="",lastFailed="",retryHandler=null;
function clearFailure(){lastDiag="";lastFailed=""}

let enabled=false, lang="az", state="ready", until=0, busy=false, history=[], active=null, toastTimer=null, restoreTimer=null;
let toastKey="",currentModel="Gemma 4",fairShown=false,fairTimer=null;
try{enabled=sessionStorage.getItem("pa31-cloud-opt-in")==="yes";const saved=Number(sessionStorage.getItem("pa31-quota-reset")||0);if(saved>Date.now()){state="quota";until=saved;toastKey="quota:"+saved}/* Notice is shown once on each page entry, not once per browser session. */}catch{}
function words(){return copy[lang]||copy.az}
function modelName(value){return value==="GLM 4.7 Flash"?value:"Gemma 4"}
function aiName(value=currentModel){return words().ai.replace("Gemma 4",modelName(value))}
function setText(id,txt){const n=$(id);if(n)n.textContent=txt}
function render(){
 const c=words(), root=$("pa31-ai-mode");if(!root)return;
 if(until&&Date.now()>=until){state="ready";until=0;toastKey="";try{sessionStorage.removeItem("pa31-quota-reset")}catch{}}
 const blocked=state==="quota"||state==="rate"||state==="error";
 root.dataset.mode=state==="quota"?"quota":blocked?"fallback":enabled?"ai":"local";
 setText("pa31-plan",c.plan);
 setText("pa31-mode-name",blocked?c.local:enabled?c.auto+" · "+modelName(currentModel):c.local+" · "+c.ready);
 const msg=state==="quota"?c.quota+" — "+c.reset:state==="rate"?c.rateDesc:state==="error"?c.errorDesc:enabled?c.active+" "+c.intro:c.intro+" "+c.active;
 setText("pa31-mode-detail",msg);
 const toggle=$("pa31-ai-toggle");if(toggle){toggle.textContent=enabled?c.disable:c.enable;toggle.disabled=busy;toggle.setAttribute("aria-pressed",String(enabled))}
 const retry=$("pa32-ai-retry");if(retry){retry.hidden=!(enabled&&lastFailed&&!busy&&state!=="quota"&&state!=="rate");retry.textContent=fair[lang][2]}
 const diagnostic=$("pa33-diagnostic");if(diagnostic){diagnostic.hidden=!(enabled&&lastDiag);diagnostic.textContent=lastDiag?diagLabel[lang]+": "+lastDiag:""}
 renderMemory();
 setText("status",blocked||!enabled?c.local:c.auto);setText("footer",c.footer);setText("sideText",c.side);setText("disclaimer",c.disclaimer);
}
function hideFair(){const n=$("pa32-fair-toast");if(n)n.hidden=true;clearTimeout(fairTimer)}
function showFair(){
 if(fairShown)return;
 const n=$("pa32-fair-toast");if(!n)return;
 fairShown=true;
 setText("pa32-fair-title",fair[lang][0]);setText("pa32-fair-detail",fair[lang][1]);
 const close=$("pa32-fair-close");if(close)close.setAttribute("aria-label",words().close);
 n.hidden=false;clearTimeout(fairTimer);fairTimer=setTimeout(hideFair,15000);
}
function notify(title,detail,key){
 hideFair();
 if(key&&toastKey===key)return;
 if(key)toastKey=key;
 const node=$("pa31-toast");if(!node)return;
 setText("pa31-toast-title",title);setText("pa31-toast-detail",detail);
 const close=$("pa31-toast-close");if(close)close.setAttribute("aria-label",words().close);
 node.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{node.hidden=true},10000);
}
function cooldown(next, ms, resetAt){
 state=next;until=resetAt||Date.now()+ms;render();
 clearTimeout(restoreTimer);restoreTimer=setTimeout(render,Math.min(Math.max(100,until-Date.now()+50),86400050));
 const c=words();
 if(next==="quota"){try{sessionStorage.setItem("pa31-quota-reset",String(until))}catch{}notify(c.quota,c.reset,"quota:"+until)}
 else if(next==="rate")notify(c.rate,c.rateDesc);
 else notify(c.error,c.errorDesc+(lastDiag?" · "+lastDiag:""));
}
function clear(){clearFailure();history=[];if(active)active.abort();active=null;busy=false;render()}
function sync(next){if(copy[next]&&next!==lang){clear();lang=next;const n=$("pa32-fair-toast");if(n&&!n.hidden){fairShown=false;showFair()}}render()}
function init(){
 const toggle=$("pa31-ai-toggle"),close=$("pa31-toast-close"),fairClose=$("pa32-fair-close"),retry=$("pa32-ai-retry"),memoryToggle=$("pa34-memory-toggle");
 if(memoryToggle)memoryToggle.addEventListener("change",()=>{knowledge()?.setEnabled(memoryToggle.checked);renderMemory()});
 if(toggle)toggle.addEventListener("click",()=>{
  if(busy)return;
  enabled=!enabled;history=[];if(!enabled){clearFailure();hideFair();currentModel="Gemma 4"}
  try{sessionStorage.setItem("pa31-cloud-opt-in",enabled?"yes":"no")}catch{}
  render();if(enabled)showFair();
 });
 if(fairClose)fairClose.addEventListener("click",hideFair);
 if(retry)retry.addEventListener("click",()=>{if(enabled&&lastFailed&&!busy&&state!=="quota"&&state!=="rate"){const q=lastFailed;state="ready";until=0;clearTimeout(restoreTimer);render();if(retryHandler)retryHandler(q)}});
 if(close)close.addEventListener("click",()=>{const n=$("pa31-toast");if(n)n.hidden=true;clearTimeout(toastTimer)});
 document.addEventListener("visibilitychange",render);render();showFair();if(typeof window.addEventListener==="function")window.addEventListener("pageshow",e=>{if(e.persisted){fairShown=false;showFair()}});if(until>Date.now())restoreTimer=setTimeout(render,Math.max(100,until-Date.now()+50));
}
function lookup(question,language){return knowledge()?.find(question,language)||null}
function canUseCloud(){return enabled&&until<=Date.now()}
async function ask(question, language){
 sync(language);const c=words();
 const saved=lookup(question,lang);if(saved)return saved;
 if(!canUseCloud())return null;
 // Do not send obvious emails, phone numbers, or passwords to the backend.
 if(/[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:\+?\d[\s().-]*){10,}|(?:password|parol|şifrə|mot de passe|пароль)\s*[:=]/iu.test(question)){
  notify(c.private,c.privateDesc);return {answer:c.privateDesc,mode:"safety"};
 }
 const controller=new AbortController(); active=controller; busy=true;render();
 const timeout=setTimeout(()=>controller.abort("timeout"),50000);
 try{
  const standalone=!!knowledge()?.candidate(question,lang);
  const body=JSON.stringify({question,lang,history:standalone?[]:history});
  const options={method:"POST",headers:{"Content-Type":"application/json"},body,signal:controller.signal,cache:"no-store",credentials:"same-origin"};
  let response=await fetch("/api/atlas-ai",options);
  // A static host or an old DNS/redirect path can reject POST. Only recover
  // from a definite routing failure, never repeat quota/rate/permission errors.
  if([404,405].includes(response.status)&&response.headers?.get?.("cf-mitigated")!=="challenge"&&window.location?.origin==="https://physatlasphysics.com"){
   if(controller!==active)return null;
   response=await fetch(BACKUP_API,{...options,credentials:"omit",mode:"cors",redirect:"error"});
  }
  let result;try{result=await response.json()}catch{}
  if(controller!==active)return null;
  if(!result||typeof result!=="object"){
   const status=Number(response.status)||0;
   lastDiag=(response.headers?.get?.("cf-mitigated")==="challenge"?"PA-EDGE-":"PA-HTTP-")+status;
   lastFailed=question;cooldown("error",15000);return null;
  }
  if(controller!==active)return null;
  if(response.ok&&typeof result.answer==="string"&&["ai","safety"].includes(result.mode)){
   clearFailure();state="ready";until=0;toastKey="";
   if(result.mode==="ai"){currentModel=modelName(result.model);knowledge()?.remember(question,lang,result)}
   if(result.mode==="ai"&&!result.truncated){history.push({q:question.slice(0,600),a:result.answer.slice(0,800)});history=history.slice(-2)}
   return result;
  }
  if(result.error==="quota"&&Number.isFinite(result.resetAt)&&result.resetAt>Date.now()){clearFailure();cooldown("quota",0,result.resetAt)}
  else if(result.error==="rate"){clearFailure();cooldown("rate",60000)}
  else if(result.error==="private"){clearFailure();notify(c.private,c.privateDesc);return {answer:c.privateDesc,mode:"safety"}}
  else {lastDiag=typeof result.diagnostic==="string"&&/^PA-[A-Z0-9-]{1,40}$/.test(result.diagnostic)?result.diagnostic:"PA-HTTP-"+(Number(response.status)||0);lastFailed=question;cooldown("error",15000)}
  return null;
 }catch(error){if(controller===active){lastDiag=controller.signal.reason==="timeout"?"PA-TIMEOUT":"PA-NETWORK";lastFailed=question;cooldown("error",15000)}return null}
 finally{clearTimeout(timeout);if(controller===active){active=null;busy=false;render()}}
}
window.PA31AI={init,sync,ask,lookup,canUseCloud,clear,clearMemory(){knowledge()?.clear();renderMemory()},setRetryHandler(fn){retryHandler=fn},label(mode,model){const c=words();return mode==="knowledge"?memoryCopy[lang][1]:mode==="memory"?memoryCopy[lang][2]:mode==="ai"?c.aiReply.replace("Gemma 4",modelName(model||currentModel)):mode==="safety"?c.safetyReply:c.localReply}};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
