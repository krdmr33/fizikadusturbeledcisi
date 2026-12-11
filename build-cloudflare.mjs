// Create an isolated, deploy-ready copy of the tracked website.
// Run from any directory: node build-cloudflare.mjs
import { execFileSync } from 'node:child_process';
import { mkdirSync, copyFileSync, rmSync, statSync, writeFileSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, extname, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const dist = join(root, 'dist');
// Incoming speeds are magnitudes. With the first body's direction positive,
// the common velocity after sticking retains the sign of the total momentum.
function correctCollisionVelocity(text) {
  const one = '<sub class="pa-math-index">1</sub>';
  const two = '<sub class="pa-math-index">2</sub>';
  const numerator = 'm' + one + 'v' + one + ' − m' + two + 'v' + two;
  return text.replaceAll('|' + numerator + '|/(m', '(' + numerator + ')/(m')
    .replaceAll('|m₁v₁ − m₂v₂|/(m₁ + m₂)', '(m₁v₁ − m₂v₂)/(m₁ + m₂)')
    .replaceAll('|m_(1)v_(1) − m_(2)v_(2)|/', '(m_(1)v_(1) − m_(2)v_(2))/');
}
// Full-circuit formulas also cover R = 0 when the source has internal resistance.
function correctFullCircuit(text) {
  return text
    .replaceAll('e>=0&&a>0&&r>=0?e/(a+r)', 'e>=0&&a>=0&&r>=0&&a+r>0?e/(a+r)')
    .replaceAll('e>=0&&a>0&&r>=0?e*a/(a+r)', 'e>=0&&a>=0&&r>=0&&a+r>0?e*a/(a+r)')
    .replaceAll('e>0&&a>=0?100*e/(e+a)', 'e>=0&&a>=0&&e+a>0?100*e/(e+a)')
    .replaceAll('e>=0&&i>0&&a>=0?e/(i+a)', 'e>=0&&i>=0&&a>=0&&i+a>0?e/(i+a)')
    .replaceAll('e>=0&&i>0&&a>=0?e*i/(i+a)', 'e>=0&&i>=0&&a>=0&&i+a>0?e*i/(i+a)')
    .replaceAll('e>0&&i>=0?100*e/(e+i)', 'e>=0&&i>=0&&e+i>0?100*e/(e+i)');
}
const releaseVersion = JSON.parse(readFileSync(join(root, 'atlas-release.json'), 'utf8')).version;
if (typeof releaseVersion !== 'string' || !/^[a-zA-Z0-9._-]{1,80}$/.test(releaseVersion)) throw new Error('Invalid Atlas release version');
const extensions = new Set(['.html', '.css', '.js', '.png', '.jpg', '.jpeg', '.webp', '.svg', '.ico', '.gif', '.woff', '.woff2', '.ttf', '.otf', '.mp4', '.webm', '.vtt', '.txt', '.xml', '.pdf']);
const files = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' })
  .split('\0')
  .filter(file => file && !file.split('/').some(part => part.startsWith('.') || ['node_modules', 'dist', 'src', 'scripts', 'tests', 'functions', 'workers'].includes(part)) && (extensions.has(extname(file).toLowerCase()) || file === 'atlas-release.json'));
// The generated topic pages share the same palette runtime. Set one
// deployment-wide default without duplicating edits across 149 HTML files.
// Explicit URL themes and saved browser preferences retain their priority.
function applyDefaultPalette(html, file) {
  html = correctCollisionVelocity(html);
  // Typeset the acceleration identity consistently in topic cards in every language.
  html = html.replaceAll('<span class="sol-teref">a(→)</span>', '<span class="sol-teref">a⃗</span>')
    .replaceAll('<span class="suret">v(→) - v₀(→)</span>', '<span class="suret">v⃗ − v⃗₀</span>');
  const hashes = [];
  html = html.replace(/<html\b[^>]*>/i, tag =>
    tag.replace('data-pa-palette="neon-matrix"', 'data-pa-palette="atlas-pearl"'));
  html = html.replace(/<body\b[^>]*>/i, tag =>
    tag.replace('data-tema="neon-matrix"', 'data-tema="atlas-pearl"'));
  html = html
    .replaceAll('data-pa-palette-choice="neon-matrix" aria-pressed="true"', 'data-pa-palette-choice="neon-matrix" aria-pressed="false"')
    .replaceAll('data-pa-palette-choice="atlas-pearl" aria-pressed="false"', 'data-pa-palette-choice="atlas-pearl" aria-pressed="true"')
    .replace('<option value="atlas-pearl">', '<option value="atlas-pearl" selected>');
  html = html.replace(/(<script\b[^>]*>)([\s\S]*?)(<\/script>)/gi, (all, start, code, end) => {
    let next = code
      .replace(/(if\(!a\(([a-z])\)\)\2=)"neon-matrix"/g, '$1"atlas-pearl"')
      .replaceAll('includes(e)?e:"neon-matrix"', 'includes(e)?e:"atlas-pearl"')
      .replaceAll('includes(e))e="neon-matrix"', 'includes(e))e="atlas-pearl"')
      .replaceAll('dataset.paPalette||"neon-matrix"', 'dataset.paPalette||"atlas-pearl"');
    if (start.includes('id="pa-topic17-20-calculators"')) next = correctFullCircuit(next);
    if (next === code) return all;
    const hash = text => 'sha256-' + createHash('sha256').update(text).digest('base64');
    hashes.push([hash(code), hash(next)]);
    return start + next + end;
  });
  // Retain the existing CSP restrictions and update only edited inline hashes.
  const hasCsp = /<meta\b[^>]*http-equiv=["']Content-Security-Policy["']/i.test(html);
  for (const [before, after] of hashes) {
    if (hasCsp && !html.includes(before)) throw new Error('Missing inline script CSP hash in ' + file);
    html = html.replaceAll(before, after);
  }
  // Sync only explicitly identified personal-progress scripts, not general browser storage.
  if (file === 'index.html') {
    html = html.replace(/(<script id="(?:pa-features|pa26-enhancement)">)([\s\S]*?)(<\/script>)/g, (all, start, code, end) => {
      let next = code.replace(/\blocalStorage\./g, '(window.AtlasProgress||localStorage).');
      if (start.includes('pa-features')) {
        const hook = 'window.paRefreshFavorites=()=>{if(!paLanguageBatching)h()}';
        if (!next.includes(hook)) throw new Error('Atlas Sync favorites hook missing');
        next = next.replace(hook, hook + ';document.addEventListener("physatlas:progresschange",()=>{r=i(e);n=i(a);u=Object.create(null);try{const data=JSON.parse((window.AtlasProgress||localStorage).getItem(k)||"{}");for(const[key,value]of Object.entries(data))if(typeof value==="string")u[key]=value}catch{}document.querySelectorAll(".pa-note").forEach(node=>{const field=node.querySelector("textarea");if(field)field.value=u[node.dataset.noteKey]||""});h()})');
      } else {
        const hook = 'document.addEventListener("physatlas:languagechange",()=>queueMicrotask(v));v();';
        if (!next.includes(hook)) throw new Error('Atlas Sync reading hook missing');
        next = next.replace(hook, hook + 'document.addEventListener("physatlas:progresschange",()=>{clearTimeout(c);u=false;o=l();v()});');
      }
      const hash = str => 'sha256-' + createHash('sha256').update(str).digest('base64');
      const before = hash(code), after = hash(next);
      if (hasCsp && !html.includes(before)) throw new Error('Missing progress script CSP hash');
      // Defer hash replacement until the HTML replacement has completed.
      hashes.push([before,after]);
      return start + next + end;
    });
    for(const [before,after] of hashes) html=html.replaceAll(before,after);
  }
  // Keep the five-language privacy statement consistent with optional account sync.
  if (file === 'index.html') {
    const privacy = {"az":"Hesab yaratmaq məcburi deyil. Google girişi və Atlas Sync aktiv olduqda qeydlər, seçilmişlər, mövzu tarixçəsi, oxuma mövqeyi, Streak və gündəlik sual nəticələri Cloudflare məlumat bazasında hesabınıza bağlı saxlanılır. İlk köçürmə seçimlidir; qonaq məlumatları cihazda qalır. Təsdiqlənməmiş dəyişikliklər cihazda müvəqqəti saxlanıla bilər. Dil və tema yerli yaddaşda qalır. Qeydlərə həssas məlumat yazmayın. Bulud AI aktiv edilərsə sualınız və son iki qısa AI mesaj cütü cavab üçün Cloudflare-ə göndərilir. Assistantda şəxsi məlumat yazmayın.","en":"An account is optional. When Google sign-in and Atlas Sync are active, notes, favorites, topic history, reading position, streak and daily question results are stored in a Cloudflare database linked to your account. Initial import is optional; guest data stays on the device. Unconfirmed changes may be temporarily stored on the device. Language and theme remain local. Do not enter sensitive data in notes. If cloud AI is enabled, your question and up to two recent short exchanges are sent to Cloudflare for a response. Do not enter personal information in the assistant.","tr":"Hesap isteğe bağlıdır. Google girişi ve Atlas Sync etkin olduğunda notlar, favoriler, konu geçmişi, okuma konumu, seri ve günlük soru sonuçları hesabınıza bağlı Cloudflare veritabanında saklanır. İlk aktarım isteğe bağlıdır; misafir verileri cihazda kalır. Onaylanmamış değişiklikler geçici olarak cihazda saklanabilir. Dil ve tema yerelde kalır. Notlara hassas bilgi yazmayın. Bulut AI etkinse sorunuz ve en fazla iki kısa konuşma yanıt için Cloudflare'e gönderilir. Asistana kişisel bilgi yazmayın.","ru":"Учётная запись необязательна. При активных входе Google и Atlas Sync заметки, избранное, история тем, позиция чтения, серия и результаты ежедневных вопросов сохраняются в базе Cloudflare, связанной с аккаунтом. Первичный перенос добровольный; гостевые данные остаются на устройстве. Неподтверждённые изменения могут временно храниться на устройстве. Язык и тема остаются локальными. Не вводите конфиденциальные сведения в заметки. При включении облачного ИИ вопрос и до двух коротких недавних обменов передаются Cloudflare для ответа. Не вводите личные данные в помощнике.","fr":"Le compte est facultatif. Lorsque la connexion Google et Atlas Sync sont actifs, les notes, favoris, historique, position de lecture, séries et résultats quotidiens sont conservés dans une base Cloudflare liée au compte. L’import initial est facultatif ; les données invité restent sur l’appareil. Les modifications non confirmées peuvent être conservées temporairement sur l’appareil. Langue et thème restent locaux. Ne saisissez pas de données sensibles dans les notes. Si l’IA cloud est activée, votre question et jusqu’à deux échanges courts récents sont transmis à Cloudflare pour la réponse. Ne saisissez pas de données personnelles dans l’assistant."};
    const choices = {"az":"Brauzer yaddaşını silmək yerli məlumatları silir, hesabda təsdiqlənmiş məlumatları isə silmir. Hesab məlumatlarınızın silinməsi üçün saytın əlaqə kanalına müraciət edə bilərsiniz.","en":"Clearing browser storage removes local data, not confirmed account data. You can request deletion of account data through the site's contact channel.","tr":"Tarayıcı verilerini silmek yerel verileri siler; hesaba kaydedilmiş verileri silmez. Hesap verilerinin silinmesini iletişim kanalı üzerinden isteyebilirsiniz.","ru":"Очистка памяти браузера удаляет локальные данные, но не данные, сохранённые в аккаунте. Запросить удаление данных аккаунта можно через канал связи сайта.","fr":"Effacer le stockage du navigateur supprime les données locales, pas les données confirmées du compte. Vous pouvez demander la suppression des données du compte via le canal de contact du site."};
    const hash = s => 'sha256-' + createHash('sha256').update(s).digest('base64');
    let privacyHashes;
    html = html.replace(/(<script id="pa-cookie-settings-script">)([\s\S]*?)(<\/script>)/, (all,start,code,end) => {
      let next=code.replace(/processingText:\{[^}]*\}/, 'processingText:'+JSON.stringify(privacy));
      next=next.replace(/choicesText:\{[^}]*\}/, old => {
        const tail=old.slice('choicesText:'.length);
        const langs=['az','en','ru','fr','tr'];
        let result=tail;
        for(const lang of langs)result=result.replace(new RegExp('('+lang+':"[^"]*)(")'), (m,a,b)=>a+' '+choices[lang].replace(/"/g,'\\"')+b);
        return 'choicesText:'+result;
      });
      if(next===code)throw new Error('Atlas Sync privacy hook missing');
      privacyHashes=[hash(code),hash(next)];return start+next+end;
    });
    if(privacyHashes){if(hasCsp&&!html.includes(privacyHashes[0]))throw new Error('Missing privacy CSP hash');html=html.replaceAll(...privacyHashes);}
    html=html.replace(/(<p data-pa-privacy-text="processingText">)[\s\S]*?(<\/p>)/, '$1'+privacy.az+'$2');
    html=html.replace(/(<p data-pa-privacy-text="choicesText">)([\s\S]*?)(<\/p>)/, '$1$2 '+choices.az+'$3');
  }
  // Load the adapter before scripts that access progress. It stays in guest mode until authentication.
  html = html.replace(/<\/head>/i, '<script src="/atlas-progress-v1.js"></script>\n</head>');
  // Install the shared account UI on every published HTML page, without rewriting topic sources.
  html = html.replace(/(http-equiv="Content-Security-Policy" content=")([^"]+)(")/i, (all, start, value, end) => {
    const policy = value.replace(/&#x27;/g, "'").replace(/&quot;/g, '"');
    const directives = policy.split(';').map(part => {
      if (part.trim().startsWith('img-src ')) return part + ' https://lh3.googleusercontent.com';
      // Allow only the already-injected Cloudflare performance beacon and its documented endpoint.
      if (part.trim().startsWith('script-src ') && !part.includes('https://static.cloudflareinsights.com')) return part + ' https://static.cloudflareinsights.com';
      if (part.trim().startsWith('connect-src ')) {
        const values = part.trim().split(/\s+/).filter(value => value !== "'none'");
        if (!values.includes("'self'")) values.push("'self'");
        if (!values.includes('https://cloudflareinsights.com')) values.push('https://cloudflareinsights.com');
        return ' ' + values.join(' ');
      }
      return part;
    });
    return start + directives.join(';').replace(/'/g, '&#x27;').replace(/"/g, '&quot;') + end;
  });
  html = html.replace('atlas-ai-v31.js?v=35','atlas-ai-v31.js?v=36');
  // Load account styles before first paint and version the assets to invalidate stale caches.
  html = html.replace(/<\/head>/i, '<link rel="stylesheet" href="/atlas-account-v36.css?v=363">\n<script src="/atlas-account-v36.js?v=363" defer></script>\n</head>');
  // V37: discover local parser-blocking scripts before the large body is parsed.
  // Keep execution order unchanged, including inline scripts and their CSP hashes.
  if (file === 'index.html') {
    const preloads = new Set();
    for (const match of html.matchAll(/<script\b[^>]*>/gi)) {
      const tag = match[0];
      if (/\b(?:async|defer)\b/i.test(tag)) continue;
      const src = tag.match(/\bsrc=["'](\.\/atlas-[a-z0-9._-]+\.js(?:\?v=\d+)?)["']/i)?.[1];
      if (src) preloads.add(src);
    }
    const priority = [...preloads].sort((a,b) => Number(b.includes('atlas-app-nav.js')) - Number(a.includes('atlas-app-nav.js')));
    const hints = priority.slice(0, 6).map(src => '<link rel="preload" as="script" href="' + src + '">').join('\n');
    html = html.replace('</head>', hints + '\n</head>');
  }
  html = html.replace(/<\/head>/i, '<link rel="stylesheet" href="/atlas-toast-v38.css?v=38">\n<script src="/atlas-toast-v38.js?v=38" defer></script>\n</head>');
  // Temporarily pause unfinished video explanations without deleting source media.
  // Keep the navigation cards visible and localized, but non-interactive.
  html = html.replace(/<a\b([^>]*class="[^"]*\bpa-v18-cartoon-link\b[^"]*"[^>]*)>([\s\S]*?)<\/a>/gi, (all, attrs, body) => {
    const lang = html.match(/<html\b[^>]*\blang="([a-z]{2})"/i)?.[1] || 'az';
    const labels = {az:['Video izahlar yaxında','Hazırlanır'],en:['Video explanations coming soon','In preparation'],tr:['Video anlatımlar yakında','Hazırlanıyor'],ru:['Видеоуроки скоро','В разработке'],fr:['Explications vidéo bientôt','En préparation']};
    const [title, subtitle] = labels[lang] || labels.az;
    attrs = attrs.replace(/\s+href="[^"]*"/gi,'').replace(/\s+data-cartoon-topic="[^"]*"/gi,'');
    body = body.replace(/<strong>[\s\S]*?<\/strong>/i,'<strong>'+title+'</strong>').replace(/<small>[\s\S]*?<\/small>/i,'<small>'+subtitle+'</small>').replace(/<b\b[^>]*>[\s\S]*?<\/b>/i,'<b aria-hidden="true">…</b>');
    return '<div'+attrs.replace(/\bpa-v18-cartoon-link\b/,'pa-video-coming-soon')+' role="status">'+body+'</div>';
  });
  html = html.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, style => style.replace(/\.pa-v18-cartoon-link\b/g, ':is(.pa-v18-cartoon-link,.pa-video-coming-soon)'));
  // Keep the old video URL usable as a localized coming-soon screen, not a player.
  if (file === 'videos/index.html') {
    html = html.replace(/<main>[\s\S]*?<\/main>/i,'<main><section class="hero"><span class="eyebrow">PHYSATLAS</span><h1 id="pa-video-coming-title">Video izahlar yaxında</h1><p id="pa-video-coming-sub">Hazırlanır</p><a class="back" href="../index.html" id="backLink">Düsturlara qayıt</a></section></main>');
    html = html.replace(/<script src="(?:data|voice-data|voice|player)\.js"><\/script>/gi,'');
  }
  html = html.replace(/<\/head>/i,'<script src="/atlas-video-coming-v39.js?v=39" defer></script>\n</head>');
  // V45: server-rendered Daily shortcuts, usable before the navigation runtime loads.
  if (file === 'index.html') {
    const daily = '<a class="pa-v45-daily-link" data-pa-daily-link translate="no" href="/daily/index.html?lang=az"><svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4M17 3v4M3 10h18m-12 4 2 2 4-4"/></svg><span><strong>Günün fizika sualı</strong><small>Atlas Daily · Hər gün yeni sual</small></span><b aria-hidden="true">→</b></a>';
    const entry = '<div class="giris-alt-panel pa27-primary">';
    const about = '<section id="platforma-haqqinda" class="movzu-mezmun gorunen">';
    if (!html.includes(entry) || !html.includes(about)) throw new Error('Missing Daily shortcut locations');
    html = html.replace(entry, daily + entry);
    html = html.replace(/(<section id="platforma-haqqinda" class="movzu-mezmun gorunen">\s*<h1>[\s\S]*?<\/h1>)/, '$1' + daily);
    html = html.replace(/<\/head>/i, '<link rel="stylesheet" href="/atlas-daily-link-v45.css"><script src="/atlas-daily-link-v45.js" defer></script>\n</head>');
  }
  // Scope the shared theme without affecting generic HTML element layout.
  const themePage = file === 'assistant.html' ? 'assistant' : ['scientists/index.html','daily/index.html','what-if/index.html'].includes(file) ? 'standalone' : 'main';
  html = html.replace(/<html\b/i, '<html data-pa-page="' + themePage + '"');
  // Standalone pages also read their selected theme before first paint.
  if (themePage === 'standalone') {
    const earlyTheme = '(()=>{const root=document.documentElement,p=new URLSearchParams(location.search),valid=v=>["neon-matrix","gece-ag","solar-gold","atlas-pearl"].includes(v);let v=p.get("theme");try{if(!valid(v))v=localStorage.getItem("physatlas.palette.v17")}catch{}if(valid(v))root.dataset.paPalette=v})();';
    const hash = 'sha256-' + createHash('sha256').update(earlyTheme).digest('base64');
    if (hasCsp) {
      const before = html;
      html = html.replace(/(http-equiv="Content-Security-Policy" content="[^"]*?script-src )/i, '$1&#x27;' + hash + '&#x27; ');
      if (before === html) throw new Error('Missing theme boot CSP directive in ' + file);
    }
    html = html.replace(/<\/head>/i, '<script id="pa-standalone-theme-boot">' + earlyTheme + '</script>\n</head>');
  }
  // Refined theme layer: preserve stored theme IDs and existing navigation.
  const brandSvg = '<svg class="pa-brand-svg" aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6"><ellipse cx="24" cy="24" rx="21" ry="9"/><ellipse cx="24" cy="24" rx="21" ry="9" transform="rotate(60 24 24)"/><ellipse cx="24" cy="24" rx="21" ry="9" transform="rotate(120 24 24)"/><circle cx="24" cy="24" r="3" fill="currentColor"/></svg>';
  html = html.replace(/<header\b[^>]*>[\s\S]*?<\/header>/gi, header => header.replace(/<img\b[^>]*\bsrc=["'][^"']*favicon\.png(?:\?[^"']*)?["'][^>]*>/gi, brandSvg));
  html = html.replace(/<span>Neon Matrix<\/span>/g, '<span>Atlas Green</span>').replace(/(<option\b[^>]*value="neon-matrix"[^>]*>)Neon Matrix<\/option>/g, '$1Atlas Green</option>');
  if (file === 'index.html') {
    const entryStart = '<div class="pa-v12-entry" translate="no">';
    const entryEnd = '<div class="giris-kartlar">';
    const start = html.indexOf(entryStart), end = html.indexOf(entryEnd,start);
    if (start < 0 || end < 0) throw new Error('Missing entry hero anchors');
    const wave = '<svg class="pa-refresh-wave" aria-hidden="true" viewBox="0 0 1000 70" preserveAspectRatio="none"><path fill="currentColor" d="M0 26C165 65 325 68 500 30S835 5 1000 42V70H0Z"/></svg>';
    html = html.slice(0,start) + '<div class="pa-refresh-hero">' + html.slice(start,end) + wave + '</div>' + html.slice(end);
  }
  if (file === 'scientists/index.html') {
    html = html.replace(/<body>/i, '<body class="pa-scientists-page">');
    if (!html.includes('atlas-page-nav.js')) html = html.replace(/<\/body>/i, '<script src="/atlas-page-nav.js" data-pa-root="/" data-pa-active="atlas"></script></body>');
  }
  html = html.replace(/<\/head>/i, '<link rel="stylesheet" href="/atlas-refined-themes-v1.css">\n</head>');
  // Resolve deep-linked navigation before revealing the entry or the wrong dock tab.
  // The existing navigation and language handlers still run in their original order.
  if (file === 'index.html') {
    const routeBoot = '(()=>{const p=new URLSearchParams(location.search);if(!["home","topics","search","atlas","more"].includes(p.get("nav"))&&!p.get("topic")&&!["vahidler","cihazlar"].includes(p.get("assistSection"))&&p.get("assistantFeedback")!=="1")return;const root=document.documentElement;root.classList.add("pa-route-pending");const reveal=()=>root.classList.remove("pa-route-pending");const nav=["home","topics","search","atlas","more"].includes(p.get("nav"));if(nav){document.addEventListener("physatlas:initialnavready",reveal,{once:true});document.addEventListener("DOMContentLoaded",()=>setTimeout(reveal,1500),{once:true})}else{const ready=()=>setTimeout(reveal,0);if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",ready,{once:true});else ready()}setTimeout(reveal,12000)})();';
    const routeCss = 'html.pa-route-pending body :is(#giris-sehifesi,#esas-tetbiq,nav#pa20-nav){visibility:hidden!important;opacity:0!important;pointer-events:none!important}';
    const routeHash = 'sha256-' + createHash('sha256').update(routeBoot).digest('base64');
    if (hasCsp) {
      const before = html;
      html = html.replace(/(http-equiv="Content-Security-Policy" content="[^"]*?script-src )/i, '$1&#x27;' + routeHash + '&#x27; ');
      if (before === html) throw new Error('Missing route boot CSP directive');
    }
    html = html.replace(/<\/head>/i, '<style id="pa-route-first-paint">' + routeCss + '</style><script id="pa-route-boot">' + routeBoot + '</script>\n</head>');
  }
  // Private beta overlay appears only after the existing account API grants access.
  html = html.replace(/<\/head>/i, '<link rel="stylesheet" href="/atlas-community-beta.css">\n</head>');
  html = html.replace(/(http-equiv="Content-Security-Policy" content=")([^"]+)(")/i, (all,start,value,end) => {
    // Decode before splitting: the semicolon in &#x27; is part of the entity.
    const directives = value.replaceAll('&#x27;', "'").split(';');
    const frameIndex = directives.findIndex(part => /^\s*frame-src(?:\s|$)/i.test(part));
    if (frameIndex === -1) {
      directives.push(" frame-src 'self'");
    } else {
      const sources = directives[frameIndex].trim().split(/\s+/).slice(1).filter(source => source !== "'none'");
      directives[frameIndex] = " frame-src " + [...new Set([...sources, "'self'"])].join(' ');
    }
    return start + directives.join(';').replaceAll("'", '&#x27;') + end;
  });
  // V41: content-version local scripts/styles and their preloads consistently.
  // This prevents stale navigation code after deployment and allows unchanged assets to be reused.
  html = html.replace(/<(?:script|link)\b[^>]*>/gi, tag => {
    if (!/^<script\b/i.test(tag) && !/\brel=["'](?:stylesheet|preload)["']/i.test(tag)) return tag;
    return tag.replace(/\b(src|href)=(["'])([^"']+)\2/i, (all, attr, quote, url) => {
      if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(url)) return all;
      const clean = url.split(/[?#]/)[0];
      if (!/\.(?:js|css)$/i.test(clean)) return all;
      const target = clean.startsWith('/') ? resolve(root, '.' + clean) : resolve(root, dirname(file), clean);
      const rel = relative(root, target);
      if (rel.startsWith('..') || !assetVersions.has(rel)) return all;
      const suffix = url.includes('#') ? '#' + url.split('#').slice(1).join('#') : '';
      const query = new URLSearchParams(url.split('#')[0].split('?').slice(1).join('?'));
      query.set('v', assetVersions.get(rel));
      return attr + '=' + quote + clean + '?' + query.toString() + suffix + quote;
    });
  });
  // Bind the installed version to the exact manifest deployed with this build.
  html = html.replace(/(<script\b[^>]*\bsrc=["'][^"']*\/atlas-update-v[0-9]+\.js(?:\?[^"']*)?["'][^>]*\bdata-release=["'])[^"']+(["'])/gi, (_, before, after) => before + releaseVersion + after);
  return html;
}
const correctedAssets = new Map(['atlas-topic8-12-language-v27.js','atlas-assistant-v28.js'].map(file => {
  const content = correctCollisionVelocity(readFileSync(join(root,file),'utf8'));
  return [file, file === 'atlas-assistant-v28.js' ? correctFullCircuit(content) : content];
}));
const assetVersions = new Map(files.filter(file => /\.(?:js|css)$/i.test(file)).map(file => [file, createHash('sha256').update(correctedAssets.get(file) ?? readFileSync(join(root,file))).digest('hex').slice(0,12)]));
const redirects = [];
if (!files.includes('index.html') || !files.includes('404.html') || !files.includes('assistant.html') || !files.includes('atlas-release.json') || !files.includes('atlas-refined-themes-v1.css') || !files.includes('atlas-page-nav.js')) {
  throw new Error('Missing required PhysAtlas pages');
}
if (files.length > 20000) throw new Error('Cloudflare Free asset count limit exceeded');
for (const file of files) {
  if (statSync(join(root, file)).size > 25 * 1024 * 1024) throw new Error('Cloudflare Free asset size limit exceeded: ' + file);
  if (file === 'index.html') {
    redirects.push('/ /index.html 200');
  } else if (file.endsWith('/index.html')) {
    const directory = '/' + file.slice(0, -'index.html'.length);
    redirects.push(directory + ' /' + file + ' 200');
    redirects.push(directory.slice(0, -1) + ' ' + directory + ' 308');
  }
}
if (redirects.length > 2000) throw new Error('Cloudflare static redirect limit exceeded');
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });
for (const file of files) {
  const output = join(dist, file);
  mkdirSync(dirname(output), { recursive: true });
  if (file.endsWith(".html") && file !== "atlassssscommmm.html.html") {
    writeFileSync(output, applyDefaultPalette(readFileSync(join(root, file), "utf8"), file));
  } else if (correctedAssets.has(file)) {
    writeFileSync(output, correctedAssets.get(file));
  } else {
    copyFileSync(join(root, file), output);
  }
}
writeFileSync(join(dist, '_headers'), [
  '/*',
  '  X-Content-Type-Options: nosniff',
  '  Referrer-Policy: strict-origin-when-cross-origin',
  '  X-Frame-Options: SAMEORIGIN',
  '  Permissions-Policy: camera=(), geolocation=(), microphone=(), payment=(), usb=()',
  '  Strict-Transport-Security: max-age=31536000',
  '  Cross-Origin-Opener-Policy: same-origin',
  ''
].join('\n'));
writeFileSync(join(dist, '_redirects'), redirects.join('\n') + '\n');
console.log('Prepared ' + files.length + ' original files and ' + redirects.length + ' directory rules in dist.');

