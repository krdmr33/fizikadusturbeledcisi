// Visual presentation only. Original Atlas Studio design, two neutral themes.
// The gated gateway and local-only demo retain all existing controls.
export const ORBITAL_CSS = String.raw`
:root,:root[data-theme=studio-light]{
 color-scheme:light;--bg:#fff;--surface:#fff;--panel:#f2f4f6;--line:#e3e6eb;
 --text:#20252c;--muted:#626b79;--accent:#526481;--accent-ink:#fff;--gold:#84633c;
 --bubble:#fff;--own:#edf1f5;--texture:#ffffffc9;--glass:#fff;
 --rail:#e8ebef;--sidebar:#f7f8fa;--hover:#e9edf2;--soft:#e6ebf1;--accent-strong:#354963;--status:#3d8065;--shadow:#2130470e;
 --sidebar-width:272px;--radius:12px;
}
:root[data-theme=studio-dark]{
 color-scheme:dark;--bg:#141518;--surface:#181a1e;--panel:#23262c;--line:#30333b;
 --text:#f1f2f4;--muted:#a5a9b3;--accent:#b3c4df;--accent-ink:#17202c;--gold:#dfc7a0;
 --bubble:#1c1f24;--own:#262e3a;--texture:#141518b0;--glass:#202227;
 --rail:#101114;--sidebar:#1b1d21;--hover:#2a2e35;--soft:#292f39;--accent-strong:#d0ddef;--status:#8abbab;--shadow:#0003;
}
:root{font-family:system-ui,"Segoe UI",sans-serif}
body{background:var(--bg);font-size:14px;color:var(--text)}
button{transition:background .14s,color .14s,border-color .14s;box-shadow:none}
button:focus-visible,input:focus-visible,textarea:focus-visible,select:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.top{background:var(--surface);border:0;border-bottom:1px solid var(--line);margin:0;padding:0 62px 0 23px;min-height:76px;gap:16px;box-shadow:none;border-radius:0}
.brand{gap:11px;min-width:0;flex:none}
.brand .logo{width:41px;height:41px;padding:7px;background:var(--accent-strong);color:var(--bg);border-radius:11px;border:0}
.brand strong{font-size:17px;letter-spacing:-.55px;font-weight:760;white-space:nowrap}
.brand small{display:block;font-size:9px;letter-spacing:1.75px;color:var(--muted);font-weight:650;margin-top:3px}
.brand .badge{display:none}
.top #langs{display:flex;justify-content:center;align-items:center;margin:0 auto;gap:3px;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:3px}
.top #langs button{border-radius:7px;padding:7px 10px;font-size:12px;min-height:35px;box-shadow:none}
.top #langs button.active{background:var(--surface);color:var(--accent-strong);box-shadow:0 1px 4px var(--shadow);font-weight:750}
.top #langs .flag-svg{border-radius:3px}
.navtools{display:flex;gap:5px;align-items:center;margin:0}
.navtools #community-menu,.navtools #spotlight{height:36px;width:36px;border-radius:8px;border:1px solid transparent;color:var(--muted);background:transparent}
.navtools #community-menu:hover,.navtools #spotlight:hover{background:var(--panel);color:var(--text)}
#atlas-theme-picker{display:flex;align-items:center;padding:3px;gap:2px;border:1px solid var(--line);background:var(--panel);border-radius:9px}
#atlas-theme-picker button{display:grid;place-items:center;width:30px;height:30px;padding:5px;border:0;border-radius:6px;background:none;color:var(--muted)}
#atlas-theme-picker button[aria-pressed=true]{background:var(--surface);color:var(--accent-strong);box-shadow:0 1px 4px var(--shadow)}
#atlas-theme-picker button svg{width:17px;height:17px}
#workspace{padding:0;gap:0;min-width:0}
.sidebar,.chat,.social-area,.split-pane{border:0;border-radius:0;background:var(--surface);min-width:0;box-shadow:none}
.sidebar{padding:18px 13px 12px;background:var(--sidebar);border-right:1px solid var(--line)}
.server-title{gap:11px;padding:0 6px 16px;margin:0 0 16px;border-bottom:1px solid var(--line);min-height:0}
.server-title>span{width:38px;height:38px;display:grid;place-items:center;padding:0;border:1px solid var(--line);border-radius:9px;background:var(--surface);flex-shrink:0}
.server-title .flag-svg{width:24px;height:17px;box-shadow:none}
.server-title small{font-size:10px;letter-spacing:1px;font-weight:700;color:var(--muted)}
.server-title h2{font-size:15px;margin-top:4px;font-weight:720}
.rooms{gap:4px}
.room-filter{padding:9px 10px;background:var(--surface);border-color:var(--line);border-radius:8px;font-size:12px;margin:0 0 12px;min-height:36px}
.room{min-height:46px;padding:9px 10px;gap:11px;border:1px solid transparent;border-radius:7px;font-size:13px;font-weight:550;color:var(--muted)}
.room:hover{background:var(--hover);color:var(--text)}
.room .room-icon{color:var(--muted);background:none;min-width:23px;width:23px;height:23px;display:grid;place-items:center}
.room.active{background:var(--soft);color:var(--accent-strong);border-color:transparent;box-shadow:inset 3px 0 var(--accent);font-weight:730}
.room.active .room-icon{color:var(--accent-strong)}
.rules{padding:12px 7px;border-top:1px solid var(--line);margin:12px 0 6px;color:var(--muted);opacity:1}
.rules svg{color:var(--status)}
.sidebar .identity{display:flex;min-height:56px;padding:10px 9px;gap:10px;background:var(--surface);border:1px solid var(--line);border-radius:9px}
.identity strong{font-size:13px;overflow-wrap:anywhere}.identity div{min-width:0}
.avatar{width:38px;height:38px;border-radius:10px;background:var(--soft);color:var(--accent-strong);border:1px solid var(--line);font-weight:700}
.chat{background:var(--bg)}
.chat-head{min-height:77px;padding:13px 28px;background:var(--surface);gap:11px}
.chat-head h2{font-size:20px;letter-spacing:-.5px;font-weight:750}
.chat-head small{display:block;font-size:11px;margin-top:6px;line-height:1.35;color:var(--muted)}
.chat-head>div{min-width:0}.chat-head h2{overflow-wrap:anywhere}
.chat-head .status{color:var(--muted);border:1px solid var(--line);background:var(--panel);border-radius:6px;padding:6px 8px;font-size:10px}
.chat-head .status.online i{background:var(--status);box-shadow:none}
.chat-head #room-tools,.chat-head #mobile-rooms{border:1px solid var(--line);border-radius:8px;background:var(--surface);width:38px;height:38px;flex-shrink:0}
.messages{position:relative;isolation:isolate;background:var(--bg);gap:17px;padding:26px max(24px,calc((100% - 850px)/2));scrollbar-color:var(--line) transparent}
.messages::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background-image:url("./doodle.svg");background-position:center top;background-size:1020px auto;background-repeat:repeat;filter:grayscale(1) invert(1);opacity:.37}
:root[data-theme=studio-dark] .messages::before{filter:grayscale(1);opacity:.58}
#workspace.zen .messages::before{display:none}
.date-divider{display:flex;align-items:center;justify-content:center;align-self:stretch;gap:12px;background:none;padding:5px 0;border-radius:0;color:var(--muted);font-size:11px;letter-spacing:.2px;font-weight:600}
.date-divider::before,.date-divider::after{content:"";height:1px;flex:1;background:var(--line)}
.message-row{align-items:flex-start;flex-direction:row;gap:12px}
.message-row.mine{flex-direction:row-reverse}
.message-row.grouped{margin-top:-11px}
.message-row .avatar{margin-top:4px}
.bubble,.mine .bubble{max-width:min(calc(100% - 54px),730px);min-width:110px;padding:10px 16px 11px;border:1px solid var(--line);border-radius:3px 12px 12px 12px;box-shadow:0 2px 9px var(--shadow);background:var(--bubble);color:var(--text)}
.mine .bubble{background:var(--own);border-color:var(--line);border-right:3px solid var(--accent);border-radius:12px 3px 12px 12px}
.message-row.grouped .bubble{border-radius:10px}
.msg-head{gap:12px;justify-content:flex-start;align-items:center;line-height:1.3}
.author{font-weight:750;font-size:13px;color:var(--text)}.mine .author{color:var(--accent-strong)}
.msg-text{font-size:15px;line-height:1.55;margin:6px 0 0}
.bubble time,.msg-head time{font-size:10px;color:var(--muted)}
.message-actions.floating{background:var(--surface);border:1px solid var(--line);border-radius:8px;box-shadow:0 4px 12px var(--shadow)}
.reactions button,.thread-link,.quote{background:var(--panel);border-color:var(--line)}
.composer{background:var(--surface);padding:14px max(24px,calc((100% - 850px)/2));border-top:1px solid var(--line)}
.composer form{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:6px;align-items:center;gap:8px}
.composer form:focus-within{border-color:var(--accent)}
.composer textarea{font-size:15px;min-height:42px;padding:11px 7px;color:var(--text);line-height:1.4}
.composer textarea::placeholder{color:var(--muted);opacity:.8}
.composer #compose-tools{min-width:40px;width:40px;height:40px;padding:8px;color:var(--muted);border:0;background:transparent}
.composer #send{display:grid;place-items:center;min-width:41px;width:41px;height:41px;border-radius:9px;background:var(--accent-strong);color:var(--bg);border:0;box-shadow:none}
.composer #send:disabled{opacity:.48}
.composer small{font-size:11px;color:var(--muted);opacity:1;margin:8px 1px 0;line-height:1.35}
.notice{font-size:12px;color:var(--muted)}
.dock{background:var(--rail);border:0;border-right:1px solid var(--line);border-radius:0;gap:7px;box-shadow:none}
.dock-btn{border-radius:11px;color:var(--muted);background:transparent;border:1px solid transparent}
.dock-btn .svg-icon{width:22px;height:22px;color:currentColor}
.dock-btn small{font-size:10px;font-weight:650;color:inherit;white-space:normal;line-height:1.2;overflow-wrap:anywhere}
.dock-btn.active{background:var(--surface);color:var(--accent-strong);border-color:var(--line);box-shadow:0 2px 8px var(--shadow)}
.dock-btn:hover{background:var(--hover)}
.atlas-room-context{display:none;background:var(--sidebar);border-left:1px solid var(--line);min-width:0;min-height:0;overflow:auto;padding:24px 19px;color:var(--text)}
.atlas-room-context h2{font-size:17px;margin:0;letter-spacing:-.3px}
.atlas-room-context .context-kicker{font-size:10px;letter-spacing:1.35px;font-weight:750;color:var(--muted);text-transform:uppercase;display:block;margin-bottom:12px}
.atlas-room-context .context-cover{height:124px;background:var(--soft);border:1px solid var(--line);border-radius:12px;display:grid;place-items:center;position:relative;isolation:isolate;overflow:hidden;margin:0 0 17px}
.context-cover::after{content:"";position:absolute;inset:0;z-index:-1;background:url("./doodle.svg") center/560px auto;filter:grayscale(1) invert(1);opacity:.37}
:root[data-theme=studio-dark] .context-cover::after{filter:grayscale(1);opacity:.35}
.context-cover svg{width:48px;height:48px;color:var(--accent-strong);background:var(--surface);padding:10px;border-radius:13px;border:1px solid var(--line);box-shadow:0 3px 12px var(--shadow)}
.context-description{font-size:13px;line-height:1.55;color:var(--muted);margin:9px 0 20px}
.context-status{display:flex;gap:9px;align-items:start;padding:13px 12px;border:1px solid var(--line);border-radius:10px;background:var(--surface);margin-bottom:16px}
.context-status::before{content:"";width:8px;height:8px;border-radius:50%;background:var(--status);margin-top:5px;flex-shrink:0}
.context-status strong{font-size:12px;display:block;margin-bottom:4px}.context-status small{font-size:11px;line-height:1.4;color:var(--muted);display:block}
.context-action{display:flex;align-items:center;gap:8px;text-align:left;width:100%;border:1px solid var(--line);background:var(--surface);color:var(--text);border-radius:8px;padding:11px 12px;margin-bottom:8px;font-size:12px;font-weight:650}
.context-action:hover{background:var(--hover)}
.context-action svg{width:16px;height:16px;color:var(--muted)}
.feed-head{min-height:77px;background:var(--surface);padding:14px 24px;border-bottom:1px solid var(--line)}
.feed-head strong{font-size:20px;letter-spacing:-.5px}
.social-posts{background:var(--bg);padding:20px;gap:16px}
.feed-card,.profile-card,.social-profile{border:1px solid var(--line);border-radius:12px;background:var(--surface);box-shadow:0 2px 10px var(--shadow)}
.feed-card{padding:19px}.profile-cover{background:var(--soft)}
.atlas-dialog,#staff-dialog{background:var(--surface);border:1px solid var(--line);border-radius:14px;box-shadow:0 18px 70px #0003}
.dialog-head{padding:17px 20px;border-color:var(--line)}
.atlas-dialog-body{padding:20px;gap:10px}
.panel-action,.toggle-option,.result,.menu-entry{background:var(--panel);border-color:var(--line);border-radius:8px;padding:11px}
.panel-action:hover,.toggle-option:hover,.result:hover,.menu-entry:hover{background:var(--hover)}
.primary{background:var(--accent-strong);color:var(--bg);border-color:var(--accent-strong)}
.theme-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.theme-swatch{min-height:90px;border:1px solid var(--line);border-radius:10px;padding:14px;font-size:14px;font-weight:740;text-align:left}
.theme-swatch.studio-light{background:#fff;color:#263140;border-color:#d9dfe7}
.theme-swatch.studio-dark{background:#141518;color:#f1f2f4;border-color:#444954}
.theme-swatch[aria-pressed=true]{outline:2px solid var(--accent);outline-offset:2px}
@media(min-width:801px){
 body:has(#workspace:not([hidden])){display:grid;grid-template-columns:94px minmax(0,1fr);grid-template-rows:76px minmax(0,1fr)}
 .top{grid-column:1/-1;grid-row:1}
 #workspace{grid-column:2;grid-row:2}
 .dock{grid-column:1;grid-row:2;display:flex;flex-direction:column;justify-content:flex-start;align-items:center;margin:0;padding:18px 9px 12px;min-width:0}
 .dock-btn{flex:0 0 auto;width:76px;min-height:66px;padding:8px 4px;gap:6px}
 .dock-btn[data-tab=profile]{margin-top:auto}
}
@media(min-width:1280px){
 #workspace:not(.has-split):not(.social-open):not(.focus):not(.zen):not(.sidebar-hidden){grid-template-columns:var(--sidebar-width) minmax(0,1fr) minmax(225px,258px)}
 #workspace:not(.has-split):not(.social-open):not(.focus):not(.zen):not(.sidebar-hidden)>.atlas-room-context{display:block;grid-column:3;grid-row:1}
}
@media(min-width:801px) and (max-width:1080px){
 .top{padding-left:12px;gap:6px}.brand .logo{width:34px;height:34px}.brand strong{font-size:15px}.brand small{display:none}
 .top #langs button{padding:5px 7px}.navtools{gap:2px}.chat-head{padding:12px 17px}.messages,.composer{padding-inline:15px}
}
@media(max-width:800px){
 .top{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:auto auto;gap:6px;padding:9px 50px 7px 10px;min-height:0}
 .brand .logo{width:31px;height:31px;padding:6px}.brand{gap:7px}.brand strong{font-size:14px}.brand small{display:none}
 .navtools{grid-column:2;grid-row:1;gap:2px}
 .navtools #community-menu,.navtools #spotlight{width:30px;height:32px;padding:4px}
 .top #langs{grid-column:1/-1;grid-row:2;margin:0 -40px 0 0;width:auto;gap:2px}
 .top #langs button{flex:1;padding:4px;min-height:31px;font-size:11px}
 #atlas-theme-picker{padding:2px}#atlas-theme-picker button{width:26px;height:28px}
 .sidebar.open,#workspace.has-split>.sidebar.open,#workspace.sidebar-hidden>.sidebar.open,#workspace.focus>.sidebar.open,#workspace.zen>.sidebar.open{padding:15px 12px;border-right:1px solid var(--line);box-shadow:6px 0 18px #0003}
 .chat-head{min-height:62px;gap:7px;padding:8px 10px}.chat-head h2{font-size:16px}.chat-head small{font-size:10px;margin-top:4px}
 .chat-head .status{padding:5px;border:0;background:transparent}.chat-head .status span{display:none}
 .chat-head #room-tools,.chat-head #mobile-rooms{width:34px;height:36px}
 .messages{padding:16px 11px;gap:12px}.messages::before{background-size:740px auto}
 .message-row,.message-row.mine{gap:8px}.message-row .avatar{width:31px;height:31px;border-radius:8px}
 .bubble,.mine .bubble{max-width:calc(100% - 39px);padding:10px 12px}.msg-text{font-size:14px;line-height:1.5}
 .message-actions.floating{position:relative;inset:auto;opacity:1;pointer-events:auto;background:none;border:0;box-shadow:none;padding:0;margin-top:4px}
 .composer{padding:8px 9px}.composer form{padding:5px;gap:4px}.composer textarea{font-size:14px}
 .composer small{font-size:10px}.dock{flex:0 0 auto;width:100%;padding:4px 5px max(4px,env(safe-area-inset-bottom));gap:3px;border-right:0;border-top:1px solid var(--line);margin:0}
 .dock-btn{min-height:49px;min-width:0;flex:1;padding:4px 1px;gap:4px;border-radius:8px}.dock-btn small{font-size:9px}
 .feed-head{padding:10px;min-height:55px}.feed-head strong{font-size:17px}.social-posts{padding:12px}.feed-card{padding:13px}
 .atlas-dialog{border-radius:15px 15px 0 0}
}
@media(max-width:380px){.brand strong{font-size:12px}.brand .logo{width:27px;height:27px}.chat-head h2{font-size:15px}}
@media(prefers-reduced-motion:reduce){button{transition:none!important}}

/* Atlas Atelier: warm porcelain and deep obsidian, spacious conversation. */
:root,:root[data-theme=studio-light]{
 --bg:#f8f5f0;--surface:#fffdf9;--panel:#f1ece4;--line:#e4dcd0;
 --text:#302b27;--muted:#72675b;--accent:#997754;--accent-ink:#fff;
 --bubble:#fffdf9;--own:#ede3d3;--rail:#eae2d6;--sidebar:#f5f0e8;
 --hover:#eee5d8;--soft:#e9dfd0;--accent-strong:#705437;--status:#427b65;
 --shadow:#71533a12;--sidebar-width:224px;--wash:#fbf8f2;
}
:root[data-theme=studio-dark]{
 --bg:#181a20;--surface:#202127;--panel:#292a31;--line:#393940;
 --text:#f1eae0;--muted:#b1a99e;--accent:#bca98c;--accent-ink:#1d1b19;
 --bubble:#26272d;--own:#37332d;--rail:#17171c;--sidebar:#1e1f25;
 --hover:#323139;--soft:#37333a;--accent-strong:#e0c9a7;--status:#9abfa9;
 --shadow:#0004;--wash:#22232b;
}
.top{min-height:64px;background:linear-gradient(110deg,var(--surface),var(--wash));padding-block:7px}
.brand .logo{background:linear-gradient(145deg,var(--accent-strong),var(--accent));box-shadow:0 4px 12px var(--shadow);border-radius:13px}
.top #langs{border-radius:14px;gap:5px;padding:4px}
.top #langs button{border-radius:10px;padding-inline:12px}
.top #langs button.active{background:var(--surface);box-shadow:0 2px 7px var(--shadow);outline:1px solid var(--accent)}
.sidebar{background:linear-gradient(155deg,var(--sidebar),var(--wash));padding-inline:10px}
.room{border-radius:10px;gap:8px;padding-inline:8px}
.room.active{background:linear-gradient(95deg,var(--soft),var(--panel));border:1px solid var(--line)}
.dock{background:linear-gradient(180deg,var(--rail),var(--sidebar))}
.chat-head{min-height:65px;background:linear-gradient(100deg,var(--surface),var(--wash));padding-block:10px}
.chat-head h2{font-size:21px;letter-spacing:-.65px}
.messages{background:radial-gradient(ellipse at 78% 5%,var(--wash),transparent 74%),var(--bg);padding:24px clamp(16px,2.5vw,42px)}
.messages::before{background-size:1100px auto}
.bubble,.mine .bubble{max-width:min(calc(100% - 52px),78%,860px);border-radius:4px 17px 17px 17px;box-shadow:0 3px 14px var(--shadow)}
.mine .bubble{border-radius:17px 4px 17px 17px}
.message-row.grouped .bubble{border-radius:14px}
.composer{padding:10px clamp(16px,2.5vw,42px) 12px;background:var(--surface)}
.composer form{border-radius:17px;box-shadow:0 4px 16px var(--shadow);background:var(--wash)}
.composer #send{border-radius:12px;background:linear-gradient(145deg,var(--accent-strong),var(--accent));color:var(--accent-ink)}
.atlas-room-context{padding:18px 11px;background:var(--sidebar)}
.atlas-room-context .context-cover{height:72px;border-radius:11px}
.atlas-room-context h2{font-size:15px}
.atlas-room-context .context-description{font-size:11px}
.context-status{padding:10px 8px;gap:6px}
.context-action{padding:10px 8px}
.theme-swatch.studio-light{background:linear-gradient(135deg,#fffdf9,#e9dfd0);color:#705437}
.theme-swatch.studio-dark{background:linear-gradient(135deg,#202127,#37332d);color:#e0c9a7}
@media(min-width:801px){
 body:has(#workspace:not([hidden])){grid-template-columns:82px minmax(0,1fr);grid-template-rows:64px minmax(0,1fr)}
 .dock{padding:12px 5px}
 .dock-btn{width:72px;min-height:60px}
 .dock-btn small{font-size:10px;overflow-wrap:normal}
}
@media(min-width:1280px){
 #workspace:not(.has-split):not(.social-open):not(.focus):not(.zen):not(.sidebar-hidden){grid-template-columns:var(--sidebar-width) minmax(0,1fr) 168px}
}
@media(max-width:800px){
 .top{min-height:0;padding:9px 50px 7px 10px}
 .top #langs{gap:2px;padding:3px}
 .top #langs button{padding:4px}
 .chat-head{min-height:59px;padding:8px 10px}
 .chat-head h2{font-size:16px}
 .messages{padding:15px 11px}
 .messages::before{background-size:740px auto}
 .bubble,.mine .bubble{max-width:calc(100% - 39px)}
 .composer{padding:8px 9px}
}

/* Conversation-first composer: compact by default, expands only for multiline text. */
.chat{display:flex;flex-direction:column;min-height:0;position:relative}
.chat-head,.composer{flex:0 0 auto}
.messages{flex:1 1 0;min-height:0;overflow-y:auto;overscroll-behavior:contain;gap:10px;padding-block:15px}
.messages>.message-row,.messages>.date-divider,.messages>.older{flex-shrink:0}
.message-row.grouped{margin-top:-5px}
.bubble,.mine .bubble{padding:8px 12px}
.msg-text{margin-top:3px;line-height:1.45}
.composer{padding-block:5px 6px}
.composer form{padding:3px;gap:5px;border-radius:13px}
.composer #draft{min-height:36px;height:auto;max-height:112px;padding:7px 6px;font-size:14px;line-height:1.4;overflow-y:auto;resize:none}
.composer #compose-tools,.composer #send{min-width:36px;width:36px;height:36px;border-radius:9px}
.composer small{margin:3px 1px 0;font-size:10px;line-height:1.2}
.composer .notice{margin:0 0 3px;font-size:10px;line-height:1.25}
.composer .notice:empty{display:none}
.jump-latest{z-index:2}
@media(max-width:800px){
 .composer{padding:4px 7px}
 .composer #draft{min-height:42px;font-size:16px;padding:8px 5px}
 .composer #compose-tools,.composer #send{min-width:44px;width:44px;height:44px}
 .messages{padding:10px 9px;gap:9px}
}

/* Focus keeps language selection and quick room navigation while maximizing chat. */
#atlas-focus-toggle{display:grid;place-items:center;width:38px;height:38px;flex-shrink:0;padding:8px;border:1px solid var(--line);border-radius:9px;background:var(--surface);color:var(--accent-strong)}
#atlas-focus-toggle svg{width:20px;height:20px}
#atlas-focus-toggle[aria-pressed=true]{background:var(--soft);border-color:var(--accent)}
#workspace.focus:not(.social-open){grid-template-columns:minmax(0,1fr);position:relative}
#workspace.focus:not(.social-open) .chat{grid-column:1}
#workspace.focus:not(.social-open) #mobile-rooms{display:grid;place-items:center}
body:has(#workspace.focus:not(.social-open):not([hidden])) #dock{display:none}
@media(min-width:801px){
 body:has(#workspace.focus:not(.social-open):not([hidden])){grid-template-columns:minmax(0,1fr)}
 body:has(#workspace.focus:not(.social-open):not([hidden])) #workspace{grid-column:1}
 #workspace.focus:not(.social-open) .messages{padding-inline:clamp(20px,4vw,74px)}
 #workspace.focus:not(.social-open) .composer{padding-inline:clamp(20px,4vw,74px)}
}
@media(max-width:800px){#atlas-focus-toggle{width:34px;height:36px;padding:6px}}

/* Reading space and staff review share the same two themes. */
.messages { scroll-padding-block: 1rem; }
.messages::before { opacity: .09; }
:root[data-theme=studio-dark] .messages::before { opacity: .14; }
.msg-text,.quote,.staff-card { overflow-wrap: anywhere; }
.msg-text { max-inline-size: 65ch; }
.message-row:not(.mine) .bubble { border-inline-start: 2px solid var(--soft); }
.message-row .bubble { box-shadow: none; }
.composer form { background: var(--surface); border-color: var(--line); }
.composer form:focus-within { outline: 2px solid var(--accent); outline-offset: 1px; }
#staff-dialog { width: min(56rem, 96vw); max-height: 90dvh; background: var(--surface); color: var(--text); }
#staff-dialog .dialog-head { position: sticky; top: 0; background: var(--surface); z-index: 1; border-bottom: 1px solid var(--line); }
.staff-body .stats { display: grid; grid-template-columns: repeat(auto-fit,minmax(7rem,1fr)); gap: .65rem; }
.staff-body .stat,.staff-card { background: var(--panel); border: 1px solid var(--line); border-radius: .75rem; padding: .8rem 1rem; }
.staff-card .actions,.staff-body .filterrow { display: flex; flex-wrap: wrap; gap: .5rem; }
.staff-body .founder,.staff-body .moderator { color: var(--accent-strong); }
@media (max-width:600px) {
 .composer textarea { font-size: 16px; }
 .composer #send,.composer #compose-tools,#close-staff { min-width: 44px; min-height: 44px; }
 .composer { padding-bottom: max(.5rem,env(safe-area-inset-bottom)); }
}
@media (prefers-reduced-motion:reduce) {
 *,*::before,*::after { scroll-behavior: auto !important; animation-duration: .01ms !important; transition-duration: .01ms !important; }
}
`;
