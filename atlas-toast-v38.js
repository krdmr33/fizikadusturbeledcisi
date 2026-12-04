(()=>{"use strict";
const selector=".pa29-streak-toast,#pa31-toast,#pa32-fair-toast",seen=new WeakMap(),reduce=matchMedia("(prefers-reduced-motion: reduce)");
function enter(n){if(reduce.matches)return;n.animate([{translate:"0 -140%",opacity:0},{translate:"0 4px",opacity:1,offset:.8},{translate:"0 0",opacity:1}],{duration:440,easing:"cubic-bezier(.22,1,.36,1)"});}
function attach(n){if(seen.has(n))return;let shown=!n.hidden;seen.set(n,true);if(shown)enter(n);
new MutationObserver(()=>{const visible=!n.hidden;if(visible&&!shown)enter(n);shown=visible}).observe(n,{attributes:true,attributeFilter:["hidden"]});
let start=null,dx=0;
function reset(){n.classList.remove("pa37-dragging");n.style.translate="";n.style.opacity="";start=null;}
n.addEventListener("pointerdown",e=>{if(e.button!==0||e.target.closest("button,a"))return;start={id:e.pointerId,y:e.clientY};dx=0;n.classList.add("pa37-dragging");n.setPointerCapture(e.pointerId)});
n.addEventListener("pointermove",e=>{if(!start||e.pointerId!==start.id)return;dx=Math.min(0,e.clientY-start.y);n.style.translate="0 "+dx+"px";n.style.opacity=String(Math.max(.25,1+dx/180))});
n.addEventListener("pointerup",e=>{if(!start||e.pointerId!==start.id)return;if(dx< -35){start=null;n.classList.remove("pa37-dragging");const close=n.querySelector("button");if(reduce.matches){reset();close?.click();return}n.style.translate="0 -150%";n.style.opacity="0";setTimeout(()=>{close?.click();reset()},280)}else reset()});
n.addEventListener("pointercancel",reset);
}
function scan(){document.querySelectorAll(selector).forEach(attach)}
scan();new MutationObserver(records=>{for(const r of records)for(const n of r.addedNodes)if(n.nodeType===1){if(n.matches(selector))attach(n);n.querySelectorAll(selector).forEach(attach)}}).observe(document.body,{childList:true,subtree:true});
})();