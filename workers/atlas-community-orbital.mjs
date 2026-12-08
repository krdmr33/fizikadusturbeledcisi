// Visual presentation only. No API or access changes; existing controls retain
// their semantics and event listeners. This style is appended to the gated UI.
export const ORBITAL_CSS = String.raw`
/* ATLAS ORBITAL — original community design system */
:root[data-theme=orbital],:root:not([data-theme]){
 color-scheme:dark;--bg:#0b1020;--surface:#131b2e;--panel:#1b2540;--line:#2c3857;
 --text:#f1f4ff;--muted:#aebbd5;--accent:#b4a2ff;--accent-ink:#17102e;
 --bubble:#202b45;--own:#34335e;--texture:#0b1020;--glass:#172139;--gold:#f9d28a;
}
:root{--orb-radius:22px;--orb-gap:12px;font-family:system-ui,"Segoe UI",sans-serif}
body{background:radial-gradient(ellipse at 68% -20%,color-mix(in srgb,var(--accent) 11%,var(--bg)),transparent 56%),var(--bg);font-size:14px}
button{transition:background .16s ease,border-color .16s ease,box-shadow .16s ease,color .16s ease}
button:focus-visible,input:focus-visible,textarea:focus-visible,select:focus-visible{outline:2px solid var(--accent)!important;outline-offset:3px}
.top{margin:12px 14px 0;min-height:75px;padding:11px 62px 11px 17px;border:1px solid var(--line);border-radius:20px;background:var(--surface);box-shadow:0 8px 24px #0002;gap:16px}
.brand{gap:12px;flex:none}
.brand .logo{width:44px;height:44px;padding:8px;border-radius:14px;background:color-mix(in srgb,var(--accent) 17%,var(--surface));color:var(--accent)}
.brand strong{font-size:19px;letter-spacing:-.65px;font-weight:750;line-height:1.2}
.brand small{display:block;font-size:9px;letter-spacing:2px;margin-top:5px;color:var(--muted)}
.brand .badge{display:none}
.top #langs{padding:4px;border:1px solid var(--line);border-radius:13px;background:var(--bg);gap:2px}
.top #langs button{border:1px solid transparent;padding:7px 12px;border-radius:9px;min-height:37px;font-size:12px}
.top #langs button.active{background:var(--panel);box-shadow:none;border-color:var(--accent);color:var(--accent)}
.top #langs button:hover{background:var(--panel)}
.navtools #community-menu,.navtools #spotlight{background:var(--panel);border:1px solid var(--line);width:42px;height:42px;border-radius:12px}
#workspace{gap:12px;padding:12px 14px 14px;min-width:0}
.sidebar,.chat,.social-area,.split-pane{border:1px solid var(--line);border-radius:var(--orb-radius);background:var(--surface);box-shadow:0 10px 30px #0002}
.sidebar{padding:16px 12px;position:relative}
.server-title{margin:0 0 18px;padding:13px 11px;border:1px solid var(--line);border-radius:16px;background:linear-gradient(135deg,color-mix(in srgb,var(--accent) 12%,var(--panel)),var(--surface));gap:10px}
.server-title>span{display:grid;place-items:center;width:44px;height:44px;flex-shrink:0;border-radius:12px;background:var(--surface);border:1px solid var(--line)}
.server-title h2{font-weight:750;font-size:15px}
.server-title small{font-size:9px;letter-spacing:1.4px;color:var(--muted);font-weight:700}
.rooms{gap:6px;scrollbar-width:thin;scrollbar-color:var(--line) transparent}
.room-filter{margin:0 0 8px;padding:10px;border-radius:12px;background:var(--bg);font-size:13px;min-height:42px}
.room{min-height:52px;padding:8px 9px;gap:10px;border:1px solid transparent;border-radius:13px;color:var(--muted);font-size:13px;font-weight:600}
.room .room-icon{display:grid;place-items:center;width:34px;height:34px;min-width:34px;color:var(--muted);background:var(--panel);border-radius:10px}
.room .room-icon svg{width:18px;height:18px}
.room:hover{background:var(--panel);color:var(--text)}
.room.active{color:var(--text);border-color:color-mix(in srgb,var(--accent) 52%,var(--line));background:color-mix(in srgb,var(--accent) 12%,var(--surface));box-shadow:none}
.room.active .room-icon{color:var(--accent-ink);background:var(--accent)}
.room.active .room-label{font-weight:750}
.rules{margin:12px 0 0;padding:12px 10px;border:1px solid var(--line);border-radius:14px;background:var(--bg);opacity:1;gap:9px;flex-shrink:0}
.rules svg{color:var(--accent);width:25px;height:25px;flex-shrink:0}
.rules strong{font-size:12px;color:var(--text)}
.sidebar .identity{display:flex;margin-top:10px;padding:11px;background:var(--panel);border:1px solid var(--line);border-radius:13px;min-height:54px;flex-shrink:0}
.identity div{min-width:0}.identity strong{font-size:13px;overflow-wrap:anywhere}
.avatar{width:38px;height:38px;border-radius:13px;background:color-mix(in srgb,var(--accent) 15%,var(--panel));border:1px solid color-mix(in srgb,var(--accent) 28%,var(--line));color:var(--accent);font-weight:750}
.chat-head{padding:15px 20px;min-height:77px;gap:12px;border-bottom:1px solid var(--line)}
.chat-head>div:first-of-type{min-width:0}
.chat-head h2{font-size:21px;font-weight:750;letter-spacing:-.5px;overflow-wrap:anywhere}
.chat-head small{display:block;font-size:11px;line-height:1.4;margin-top:5px}
.chat-head .status{border:1px solid var(--line);border-radius:100px;background:var(--bg);padding:8px 11px;font-size:11px}
:root[data-theme=orbital] .chat-head .status.online i{background:#6edbc6}
.chat-head #room-tools,.chat-head #mobile-rooms{width:42px;height:42px;background:var(--panel);border:1px solid var(--line);border-radius:12px;flex-shrink:0}
.messages{background-color:var(--bg);background-image:radial-gradient(ellipse at 85% 5%,color-mix(in srgb,var(--accent) 10%,transparent),transparent 55%),radial-gradient(circle,color-mix(in srgb,var(--muted) 13%,transparent) 1px,transparent 1px);background-size:100% 100%,24px 24px;padding:24px max(24px,calc((100% - 900px)/2));gap:18px}
.date-divider{display:flex;align-items:center;justify-content:center;gap:12px;width:100%;font-size:11px;font-weight:650;color:var(--muted);background:none;align-self:stretch;margin:4px 0 8px}
.date-divider::before,.date-divider::after{content:"";height:1px;background:var(--line);flex:1;max-width:170px}
.message-row{gap:11px}
.message-row .avatar{margin-top:2px}
.bubble{padding:13px 16px;border:1px solid var(--line);border-radius:4px 19px 19px 19px;background:var(--bubble);box-shadow:0 4px 15px #0001;max-width:min(83%,650px)}
.mine .bubble{background:var(--own);border-color:color-mix(in srgb,var(--accent) 30%,var(--line));border-radius:19px 4px 19px 19px}
.message-row.grouped .bubble{border-radius:16px}.message-row.grouped{margin-top:-10px}
.msg-head{gap:15px;line-height:1.4}.author{font-size:13px;font-weight:750;color:var(--text)}
.msg-text{font-size:15px;line-height:1.6;margin:6px 0 2px}
.bubble time,.msg-head time{font-size:10px;font-variant-numeric:tabular-nums}
.message-actions.floating{border:1px solid var(--line);border-radius:11px;padding:3px;box-shadow:0 4px 14px #0004}
.message-actions.floating button.more{width:33px;height:29px}
.reactions button,.thread-link,.quote{border-radius:10px}
.composer{background:var(--surface);padding:13px max(18px,calc((100% - 940px)/2)) 14px;border-top:1px solid var(--line)}
.composer form{border:1px solid var(--line);border-radius:19px;padding:7px;gap:8px;background:var(--bg);box-shadow:0 5px 20px #0002;align-items:flex-end}
.composer form:focus-within{border-color:var(--accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 10%,transparent)}
.composer textarea{min-height:49px;padding:13px 7px;font-size:15px;color:var(--text);line-height:1.45}
textarea::placeholder{color:var(--muted);opacity:.86}
.composer #compose-tools{width:44px;min-width:44px;height:46px;background:var(--panel);border:1px solid var(--line);border-radius:12px;color:var(--accent)}
.composer #send{width:48px;min-width:48px;height:46px;border-radius:13px;font-size:24px;background:var(--accent);color:var(--accent-ink);border:1px solid var(--accent);box-shadow:0 3px 12px color-mix(in srgb,var(--accent) 22%,transparent)}
.composer #send:hover:not(:disabled){filter:brightness(1.12)}
.composer small{margin:9px 4px 0;font-size:11px;line-height:1.35;opacity:1}
.composer .notice{padding:7px 10px;border-left:3px solid var(--accent);border-radius:5px;background:var(--panel);font-size:12px}
.reply-strip,.selection-bar,.pinned{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:8px 12px;margin:7px 10px}
.composer .reply-strip,.composer .selection-bar{margin:0 0 8px}
.dock{gap:6px;background:var(--surface);border:1px solid var(--line);border-radius:20px;padding:8px;box-shadow:0 8px 24px #0002}
.dock-btn{gap:7px;color:var(--muted);min-height:61px;border-radius:13px;font-weight:650}
.dock-btn .svg-icon{width:23px;height:23px}
.dock-btn.active{background:color-mix(in srgb,var(--accent) 15%,var(--panel));color:var(--accent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--accent) 35%,var(--line))}
.dock-btn small{font-size:11px;font-weight:650}
.dock-btn:hover{background:var(--panel)}
.feed-head{min-height:77px;padding:16px 20px;background:var(--surface)}
.feed-head strong{font-size:21px;letter-spacing:-.5px}
.feed-head button,.feed-choose button,.primary{border-radius:12px;padding:10px 15px;font-weight:700}
.feed-choose{padding-top:16px;padding-bottom:16px}
.social-posts{background:var(--bg);padding-top:20px;gap:16px}
.feed-card{border:1px solid var(--line);border-radius:20px;padding:20px;gap:14px}
.feed-author .sr-profile{font-size:14px}.feed-card h3{font-size:20px}
.social-avatar{border-radius:13px}.feed-tag{border-radius:9px;padding:6px 9px}
.feed-actions{padding-top:8px;border-top:1px solid var(--line);gap:8px}
.feed-actions button{padding:9px 12px;border:1px solid var(--line);border-radius:11px}
.feed-empty,.empty-room{padding:24px;border:1px dashed var(--line);border-radius:18px;background:var(--surface);text-align:center;max-width:100%;margin:auto}
.atlas-dialog,#staff-dialog{border:1px solid var(--line);border-radius:24px;background:var(--surface);box-shadow:0 20px 85px #0008}
.atlas-dialog{width:min(510px,94vw)}
.atlas-dialog .dialog-head{padding:18px 20px}
.atlas-dialog h2{font-size:21px;letter-spacing:-.4px}
.atlas-dialog-body{padding:18px;gap:10px}
.dialog-head button{min-height:40px;min-width:40px;border-radius:12px;background:var(--panel)}
.panel-action,.toggle-option,.result,.menu-entry{border:1px solid var(--line);border-radius:12px;background:var(--panel);padding:13px;font-size:14px}
.menu-entry:hover,.panel-action:hover,.result:hover{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 8%,var(--panel))}
.profile-card,.social-profile{border-radius:20px;border:1px solid var(--line);background:var(--panel)}
.profile-cover{min-height:115px;background:linear-gradient(120deg,var(--own),var(--panel))}
.social-profile>.social-avatar{border-radius:20px;width:76px;height:76px;margin-top:-32px}
.profile-counts>div{padding:12px 4px;background:var(--surface);border:1px solid var(--line);border-radius:12px}
.theme-swatch.orbital{background:linear-gradient(135deg,#151f37,#6e5fb5);color:#f1f4ff}
.login-card{border-radius:24px;padding:32px}
.toast{border-radius:14px;top:18px;background:var(--panel)}
@media(min-width:801px){
 body:has(#workspace:not([hidden])){display:grid;grid-template-columns:94px minmax(0,1fr);grid-template-rows:auto minmax(0,1fr)}
 .top{grid-column:1/-1;grid-row:1}
 #workspace{grid-column:2;grid-row:2;padding-left:0}
 .dock{grid-column:1;grid-row:2;display:flex;flex-direction:column;justify-content:flex-start;align-items:stretch;margin:12px 12px 14px 14px;padding:7px;min-width:0}
 .dock-btn{flex:0 0 auto;width:100%;min-height:67px;padding:9px 2px}
 .dock-btn[data-tab=profile]{margin-top:auto}
 .dock-btn small{font-size:9px;white-space:normal;overflow-wrap:anywhere}
 .sidebar.open{width:min(320px,85vw)}
}
@media(min-width:801px) and (max-width:1050px){
 .top{gap:9px;min-height:65px}.brand strong{font-size:16px}.brand small{display:none}.brand .logo{width:37px;height:37px}
 .top #langs button{padding:6px 8px}.chat-head{padding-inline:13px}.messages{padding-inline:15px}
}
@media(max-width:800px){
 .top{margin:7px 7px 0;min-height:0;padding:8px 57px 7px 10px;gap:7px}
 .brand{gap:8px}.brand .logo{width:35px;height:35px;padding:6px}.brand strong{font-size:16px;letter-spacing:-.35px}
 .brand small{display:none}.navtools{gap:4px}.navtools #community-menu,.navtools #spotlight{width:34px;height:35px;border-radius:10px}
 .top #langs{border-radius:12px;gap:2px;padding:3px;grid-column:1/-1;margin-right:-47px;width:auto}
 .top #langs button{min-height:33px;padding:5px 3px;font-size:11px}
 #workspace,#workspace.has-split,#workspace.social-open{padding:7px;gap:7px}
 .sidebar,.chat,.social-area,.split-pane{border-radius:18px}
 .sidebar.open,#workspace.has-split>.sidebar.open,#workspace.sidebar-hidden>.sidebar.open,#workspace.focus>.sidebar.open,#workspace.zen>.sidebar.open{top:7px;bottom:7px;left:7px;border-radius:18px;padding:12px;width:min(310px,86vw)}
 .chat-head{min-height:62px;padding:9px 10px;gap:7px}
 .chat-head h2{font-size:17px;line-height:1.15}
 .chat-head small{display:block;font-size:10px;line-height:1.25;margin-top:4px}
 .chat-head .status{padding:6px;border:0;background:transparent}.chat-head .status span{display:none}
 .chat-head #room-tools,.chat-head #mobile-rooms{width:36px;height:39px;border-radius:10px}
 .messages{padding:15px 11px;gap:13px;background-size:100% 100%,20px 20px}
 .message-row{gap:7px}.message-row .avatar{width:32px;height:32px;border-radius:11px}
 .bubble{padding:10px 12px;max-width:85%;border-radius:4px 16px 16px 16px}.mine .bubble{border-radius:16px 4px 16px 16px}
 .msg-text{font-size:14px;line-height:1.5}.msg-head{gap:8px}
 .message-actions.floating{position:relative;border:0;box-shadow:none;padding:0;background:transparent}
 .composer{padding:7px 8px 8px}.composer form{padding:5px;border-radius:14px;gap:5px}
 .composer textarea{min-height:44px;padding:11px 5px;font-size:14px}
 .composer #send,.composer #compose-tools{width:42px;min-width:42px;height:43px;border-radius:11px}
 .composer small{font-size:10px;line-height:1.3;margin:6px 2px 0}
 .dock{margin:0 7px max(7px,env(safe-area-inset-bottom));min-height:60px;padding:4px;gap:3px;border-radius:17px}
 .dock-btn{min-height:52px;gap:4px;padding:4px 1px}.dock-btn small{font-size:10px;white-space:normal;overflow-wrap:anywhere}
 .dock-btn .svg-icon{width:21px;height:21px}
 .feed-head{min-height:62px;padding:10px}.feed-head strong{font-size:17px}.feed-head button{padding:8px;font-size:11px}
 .social-posts{padding:12px}.feed-card{padding:14px;border-radius:16px}
 .atlas-dialog{width:100%;max-width:100%;border-radius:20px 20px 0 0}
}
@media(max-width:360px){.brand strong{font-size:13px}.brand .logo{width:31px;height:31px}.chat-head small{font-size:9px}.dock-btn small{font-size:9px}}
@media(prefers-reduced-motion:reduce){button{transition:none!important}}
`;
