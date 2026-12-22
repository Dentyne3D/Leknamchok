/* Isolated decorative interaction layer; never changes app state or results. */
(()=>{
"use strict";
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
const sel=".doors a,nav a[href^='#'],button,summary";
const panels=["home","dream","luck","check","stats"].map(id=>document.getElementById("p-"+id)).filter(Boolean);
const layer=document.createElement("div");layer.className="lnc-fx-layer";layer.setAttribute("aria-hidden","true");document.body.append(layer);
const palette=["#ffe0a0","#f9a7cb","#fff4d9","#b9ecf1"];
const maxNodes=24;
let lastTap=0,lastRoute="";
function clear(){layer.replaceChildren();document.querySelectorAll(".lnc-fx-route-enter,.lnc-fx-result-enter").forEach(n=>n.classList.remove("lnc-fx-route-enter","lnc-fx-result-enter"))}
function active(){return !reduced.matches&&!document.hidden}
function node(className,x,y,color){
 while(layer.childElementCount>=maxNodes)layer.firstElementChild.remove();
 const el=document.createElement("span");el.className=className;
 el.style.setProperty("--fx-x",x+"px");el.style.setProperty("--fx-y",y+"px");el.style.setProperty("--fx-color",color);
 layer.append(el);el.addEventListener("animationend",()=>el.remove(),{once:true});setTimeout(()=>el.remove(),1200);return el;
}
function ring(x,y,size,color){const el=node("lnc-fx-ring",x,y,color);el.style.setProperty("--fx-size",size+"px")}
function petBurst(x,y){
 ring(x,y,58,"#ffdca1");
 const symbols=["♥","✦","🐾","✧","♥","✦","✧"];
 symbols.forEach((symbol,i)=>{
  const angle=(-165+i*25)*Math.PI/180,dist=42+(i%3)*14;
  const el=node("lnc-fx-particle",x,y,palette[i%palette.length]);
  el.textContent=symbol;el.style.setProperty("--fx-dx",Math.round(Math.cos(angle)*dist)+"px");el.style.setProperty("--fx-dy",Math.round(Math.sin(angle)*dist-12)+"px");el.style.setProperty("--fx-rot",((i-3)*13)+"deg");el.style.setProperty("--fx-font",(15+i%3*3)+"px");
 });
}
document.addEventListener("click",e=>{
 if(!active()||!(e.target instanceof Element)||e.button!==0)return;
 const control=e.target.closest(sel);
 if(!control||control.matches(":disabled,[aria-disabled='true']")||control.closest("[hidden]"))return;
 const now=performance.now();if(now-lastTap<105)return;lastTap=now;
 const r=control.getBoundingClientRect();if(!r.width||!r.height)return;
 const x=e.detail===0?r.left+r.width/2:e.clientX,y=e.detail===0?r.top+r.height/2:e.clientY;
 const cat=control.matches("[data-greet],[data-vp-action],[data-hc-action],#vpTogether");
 if(cat)petBurst(x,y);else ring(x,y,Math.min(48,Math.max(30,r.height)),"#ffdca1");
},{capture:true,passive:true});
function replay(el,cls){
 if(!active()||!el||el.closest("[hidden]")||!el.getClientRects().length)return;
 el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);
 el.addEventListener("animationend",e=>{if(e.target===el)el.classList.remove(cls)},{once:true});
 setTimeout(()=>el.classList.remove(cls),380);
}
function route(){const current=panels.find(p=>!p.hidden);if(!current||lastRoute===current.id)return;lastRoute=current.id;replay(current,"lnc-fx-route-enter")}
lastRoute=panels.find(p=>!p.hidden)?.id||"";
window.addEventListener("hashchange",()=>requestAnimationFrame(route));
for(const id of ["ykOut","wres","ssOut","lfOut","ckOut"]){
 const el=document.getElementById(id);if(!el)continue;
 new MutationObserver(()=>{if(el.textContent.trim())replay(el,"lnc-fx-result-enter")}).observe(el,{childList:true});
}
document.addEventListener("visibilitychange",()=>{if(document.hidden)clear()});
reduced.addEventListener?.("change",()=>{if(reduced.matches)clear()});
})();
