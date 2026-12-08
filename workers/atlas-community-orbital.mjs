// Visual presentation only. No API or access changes; existing controls retain
// their semantics and event listeners. This style is appended to the gated UI.
export const ORBITAL_CSS = String.raw`
/* ATLAS ORBITAL — original community design system */
:root[data-theme=orbital],:root:not([data-theme]){
 color-scheme:dark;--bg:#111719;--surface:#1b2224;--panel:#252e30;--line:#364245;
 --text:#f4f1eb;--muted:#aebbb8;--accent:#e8cba6;--accent-ink:#2b2118;
 --bubble:#283235;--own:#3f382c;--texture:#111719;--glass:#20292a;--gold:#f1d2a3;
 --orb-secondary:#90c7b9;--orb-highlight:#f6dfbd;
}
:root{--orb-radius:22px;--orb-gap:12px;font-family:system-ui,"Segoe UI",sans-serif}
body{background:radial-gradient(ellipse at 68% -20%,color-mix(in srgb,var(--accent) 6%,var(--bg)),transparent 56%),var(--bg);font-size:14px}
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
:root[data-theme=orbital] .chat-head .status.online i{background:var(--orb-secondary)}
.chat-head #room-tools,.chat-head #mobile-rooms{width:42px;height:42px;background:var(--panel);border:1px solid var(--line);border-radius:12px;flex-shrink:0}
.messages{background-color:var(--bg);background-image:linear-gradient(165deg,color-mix(in srgb,var(--bg) 12%,transparent),color-mix(in srgb,var(--bg) 26%,transparent)),url("./doodle.svg"),radial-gradient(ellipse at 70% 0%,color-mix(in srgb,var(--accent) 8%,var(--bg)),var(--bg) 75%);background-position:center,center top,center;background-repeat:no-repeat,repeat,no-repeat;background-size:100% 100%,1050px auto,100% 100%;padding:24px max(24px,calc((100% - 900px)/2));gap:18px}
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
.theme-swatch.orbital{background:linear-gradient(135deg,#131b1d,#3f382c);color:#f6dfbd;border-color:#ae9572}
.login-card{border-radius:24px;padding:32px}
.toast{border-radius:14px;top:18px;background:var(--panel)}
@media(min-width:801px){
 body:has(#workspace:not([hidden])){display:grid;grid-template-columns:112px minmax(0,1fr);grid-template-rows:auto minmax(0,1fr)}
 .top{grid-column:1/-1;grid-row:1}
 #workspace{grid-column:2;grid-row:2;padding-left:0}
 .dock{grid-column:1;grid-row:2;display:flex;flex-direction:column;justify-content:flex-start;align-items:stretch;margin:12px 12px 14px 14px;padding:7px;min-width:0}
 .dock-btn{flex:0 0 auto;width:100%;min-height:67px;padding:9px 2px}
 .dock-btn[data-tab=profile]{margin-top:auto}
 .dock-btn small{font-size:10px;white-space:normal;overflow-wrap:anywhere}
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
 .messages{padding:15px 11px;gap:13px;background-size:100% 100%,780px auto,100% 100%}
 .message-row{gap:7px}.message-row .avatar{width:32px;height:32px;border-radius:11px}
 .bubble{padding:10px 12px;max-width:85%;border-radius:4px 16px 16px 16px}.mine .bubble{border-radius:16px 4px 16px 16px}
 .msg-text{font-size:14px;line-height:1.5}.msg-head{gap:8px}
 .message-actions.floating{position:relative;border:0;box-shadow:none;padding:0;background:transparent}
 .composer{padding:7px 8px 8px}.composer form{padding:5px;border-radius:14px;gap:5px}
 .composer textarea{min-height:44px;padding:11px 5px;font-size:14px}
 .composer #send,.composer #compose-tools{width:42px;min-width:42px;height:43px;border-radius:11px}
 .composer small{font-size:10px;line-height:1.3;margin:6px 2px 0}
 .dock{width:calc(100% - 14px);margin:0 7px max(7px,env(safe-area-inset-bottom));min-height:60px;padding:4px;gap:3px;border-radius:17px}
 .dock-btn{min-height:52px;gap:4px;padding:4px 1px}.dock-btn small{font-size:10px;white-space:normal;overflow-wrap:anywhere}
 .dock-btn .svg-icon{width:21px;height:21px}
 .feed-head{min-height:62px;padding:10px}.feed-head strong{font-size:17px}.feed-head button{padding:8px;font-size:11px}
 .social-posts{padding:12px}.feed-card{padding:14px;border-radius:16px}
 .atlas-dialog{width:100%;max-width:100%;border-radius:20px 20px 0 0}
}
@media(max-width:360px){.brand strong{font-size:13px}.brand .logo{width:31px;height:31px}.chat-head small{font-size:9px}.dock-btn small{font-size:9px}}
/* Signature editorial treatment: science wallpaper stays present for every
   palette, while existing zen mode remains intentionally distraction-free. */
:root[data-theme=orbital] .top{
 background:linear-gradient(110deg,#202a2b,#181f21 54%,#222b2b);border-color:#3d4949;
 box-shadow:0 8px 30px #0003,inset 0 1px #ffffff09;
}
:root[data-theme=orbital] .brand .logo{
 background:radial-gradient(ellipse at 35% 25%,#536057,#293738 55%,#242b2b);
 border:1px solid #a58f72;box-shadow:inset 0 0 14px #efd4aa12,0 0 18px #efd4aa0d;
}
.brand strong{font-weight:780;letter-spacing:-.7px}
.brand small{letter-spacing:2.6px;font-size:9px;font-weight:650}
:root[data-theme=orbital] .brand small{color:var(--orb-secondary)}
.top #langs{background:color-mix(in srgb,var(--bg) 86%,var(--surface));border-radius:30px;padding:4px}
.top #langs button{border-radius:24px;padding:7px 13px}
:root[data-theme=orbital] .top #langs button.active{
 background:linear-gradient(135deg,#e9ceaa,#c6aa86);color:#251f18;border-color:#f6dfbd;box-shadow:0 3px 8px #0002;
}
.navtools #community-menu,.navtools #spotlight,.chat-head #room-tools{background:transparent;border-radius:50%}
:root[data-theme=orbital] .navtools #community-menu,:root[data-theme=orbital] .navtools #spotlight{border-color:#4b5959}
:root[data-theme=orbital] .sidebar,:root[data-theme=orbital] .dock{
 background:linear-gradient(170deg,#202a2b 0%,#1b2224 55%,#1a2021 100%);border-color:#344244;
}
.server-title{position:relative;isolation:isolate;overflow:hidden;min-height:92px;align-items:center}
.server-title::after{
 content:"";position:absolute;right:-35px;top:-42px;width:143px;height:143px;border:1px solid currentColor;
 border-radius:50%;box-shadow:0 0 0 12px currentColor,0 0 0 24px currentColor;opacity:.045;z-index:-1;pointer-events:none
}
:root[data-theme=orbital] .server-title{
 background:linear-gradient(140deg,#344442 0%,#283332 52%,#252d2b 100%);border-color:#586558;
}
:root[data-theme=orbital] .server-title>span{background:#192628;border-color:#61756b;box-shadow:0 4px 20px #0003}
:root[data-theme=orbital] .server-title small{color:var(--orb-secondary);letter-spacing:1.6px}
.server-title h2{font-size:16px;line-height:1.35}
.room-filter{height:40px;min-height:40px;border-radius:10px;margin-bottom:11px;font-weight:600}
.room{min-height:53px;border-radius:11px;position:relative}
.room:not(.active) .room-icon{background:color-mix(in srgb,var(--panel) 58%,var(--surface));border:1px solid var(--line)}
:root[data-theme=orbital] .room.active{
 background:linear-gradient(95deg,#3d3b30,#302f28);border-color:#7b654a;box-shadow:inset 3px 0 #e8cba6
}
:root[data-theme=orbital] .room.active .room-icon{background:#e8cba6;color:#2c241c;box-shadow:0 3px 10px #0003}
:root[data-theme=orbital] .room.active .room-label{color:#f6dfbd}
.rules{border-radius:15px;background:color-mix(in srgb,var(--bg) 72%,var(--surface));padding:13px 11px}
:root[data-theme=orbital] .rules svg{color:var(--orb-secondary)}
.sidebar .identity{border-radius:14px;min-height:56px}
:root[data-theme=orbital] .avatar{
 background:linear-gradient(150deg,#394a47,#253637);color:#b9d8ce;border-color:#546d64;
}
:root[data-theme=orbital] .mine .avatar{
 background:linear-gradient(150deg,#554733,#393327);color:#f1d6ae;border-color:#776449;
}
.chat,.social-area,.split-pane{overflow:hidden}
.chat-head{position:relative;min-height:82px;padding:15px 22px}
.chat-head::after,.feed-head::after{
 content:"";position:absolute;height:1px;left:0;right:0;bottom:0;
 background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--accent) 55%,transparent),transparent);pointer-events:none
}
.chat-head h2{font-size:23px;letter-spacing:-.8px}
.chat-head small{font-size:11px;letter-spacing:.08px;line-height:1.4}
:root[data-theme=orbital] .chat-head,:root[data-theme=orbital] .feed-head{
 background:linear-gradient(110deg,#243031,#1c2526 70%);border-color:#354645
}
:root[data-theme=orbital] .chat-head .status{color:#a8d2c5;border-color:#3b5450;background:#1a2a29}
.messages{padding-top:26px;padding-bottom:26px}
:root[data-theme=orbital] .messages{
 background-image:linear-gradient(165deg,#11171908,#11171932),url("./doodle.svg"),radial-gradient(ellipse at 80% 8%,#273633 0%,#151e20 52%,#111719 100%);
}
.date-divider{font-size:11px;letter-spacing:.4px}
.date-divider::before,.date-divider::after{opacity:.7}
.bubble{
 border-radius:5px 20px 20px 20px;padding:12px 15px;box-shadow:0 5px 18px #0003;
}
.mine .bubble{border-radius:20px 5px 20px 20px}
:root[data-theme=orbital] .bubble{
 background:linear-gradient(120deg,#2a3738,#222d2e);border-color:#485b59;
}
:root[data-theme=orbital] .mine .bubble{
 background:linear-gradient(120deg,#3e382c,#4b4030);border-color:#7b684b;
}
:root[data-theme=orbital] .author{color:#c0ded4}
:root[data-theme=orbital] .mine .author{color:#f6dfbd}
.msg-text{font-size:15px;line-height:1.62}
.composer{padding-top:14px;position:relative}
:root[data-theme=orbital] .composer{background:linear-gradient(115deg,#222c2d,#1b2425)}
.composer form{border-radius:29px;align-items:center;padding:6px 7px}
.composer #compose-tools,.composer #send{border-radius:50%;width:46px;height:46px;min-width:46px}
:root[data-theme=orbital] .composer form{background:#141f20;border-color:#40514e;box-shadow:0 6px 22px #0003}
:root[data-theme=orbital] .composer #compose-tools{background:#293837;color:#acd4c8;border-color:#4b635d}
:root[data-theme=orbital] .composer #send{background:linear-gradient(145deg,#f6dfbd,#c9ad86);color:#302214;border-color:#ead0aa}
.composer #send:disabled{filter:saturate(.25);opacity:.6}
.composer small{padding-inline:4px}
.dock-btn{border:1px solid transparent;border-radius:14px}
.dock-btn.active{position:relative}
:root[data-theme=orbital] .dock-btn.active{
 background:linear-gradient(145deg,#413b2e,#2c2c25);box-shadow:none;border-color:#736145;color:#f3d7ad
}
:root[data-theme=orbital] .dock-btn:not(.active) .svg-icon{color:#a4c4ba}
:root[data-theme=orbital] .feed-card,:root[data-theme=orbital] .profile-card,:root[data-theme=orbital] .social-profile{
 background:linear-gradient(140deg,#293535,#202829);border-color:#465752
}
.feed-head{position:relative}
:root[data-theme=orbital] .profile-cover{
 background:radial-gradient(ellipse at 15% 15%,#44534c,transparent 58%),linear-gradient(120deg,#2d3937,#413729);
}
:root[data-theme=orbital] .atlas-dialog,:root[data-theme=orbital] #staff-dialog{
 background:linear-gradient(140deg,#283333,#1d2525);border-color:#58645c
}
:root[data-theme=orbital] .panel-action,:root[data-theme=orbital] .toggle-option,:root[data-theme=orbital] .result,:root[data-theme=orbital] .menu-entry{background:#222f2f;border-color:#41534f}
:root[data-theme=orbital] .primary{background:linear-gradient(145deg,#f5ddba,#cfb18a);color:#2b2118;border-color:#d9bd97}
#workspace.zen .messages{background:var(--bg)}
@media(min-width:1051px){
 .top{display:grid;grid-template-columns:minmax(265px,1fr) auto minmax(140px,1fr);align-items:center}
 .top .navtools{justify-self:end}
}
@media(min-width:1250px){
 .brand .badge:not([hidden]){display:inline-flex;font-size:8px;letter-spacing:.4px;border-radius:30px;border:1px solid var(--line);padding:6px 8px;color:var(--muted);margin-left:2px}
}
@media(max-width:800px){
 .top{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center}
 .top #langs{grid-column:1/-1;grid-row:2;margin:1px -47px 0 0;width:auto;padding:3px}
 .top #langs button{padding:5px 4px;min-height:33px}
 .brand{min-width:0;gap:7px}.brand strong{font-size:16px;white-space:nowrap}
 .server-title{min-height:82px}
 .chat-head{min-height:62px;padding:9px 10px}
 .chat-head h2{font-size:18px;letter-spacing:-.4px}
 .messages{padding:16px 10px;background-size:100% 100%,700px auto,100% 100%}
 .bubble{padding:10px 12px}.msg-text{font-size:14px;line-height:1.5}
 .composer{padding:7px 8px 9px}.composer form{border-radius:24px;padding:5px}
 .composer #send,.composer #compose-tools{width:40px;height:40px;min-width:40px}
 .dock-btn{border-radius:12px}
}
@media(max-width:360px){.brand strong{font-size:13px}.chat-head h2{font-size:15px}.room-label{white-space:normal}}
@media(prefers-reduced-motion:reduce){button{transition:none!important}}
`;
