/* Thai-time scenery and simulated decorative weather only; no network weather lookup. */
(()=>{
"use strict";
const v=document.getElementById("village"),panel=document.getElementById("p-home"),ctl=document.getElementById("worldControls");
if(!v||!panel||!ctl)return;
const timeSelect=ctl.querySelector("#worldTime"),effectSelect=ctl.querySelector("#worldEffect"),status=ctl.querySelector("output"),festival=ctl.querySelector(".world-festival");
const atmosphere=v.querySelector(".world-atmosphere"),particles=atmosphere.querySelector(".world-particles");
const reduce=matchMedia("(prefers-reduced-motion: reduce)"),frames={};
const phases=["auto","morning","day","evening","night"],effects=["auto","petals","rain","snow","stars","festive","clear"];
const labels={morning:"เช้า",day:"กลางวัน",evening:"เย็น",night:"กลางคืน"};
const tz=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Bangkok",hourCycle:"h23",hour:"2-digit",minute:"2-digit",month:"numeric",day:"numeric"});
const storageKey="lnc_world_v33";
try{const p=JSON.parse(localStorage.getItem(storageKey)||"{}");if(phases.includes(p.phase))timeSelect.value=p.phase;if(effects.includes(p.effect))effectSelect.value=p.effect;}catch{}
let prevEffect="",inView=true;
function clock(){const x=Object.fromEntries(tz.formatToParts(new Date()).map(t=>[t.type,t.value]));return {h:+x.hour,m:x.minute,d:+x.day,month:+x.month};}
function phaseAt(h){return h>=5&&h<9?"morning":h>=9&&h<17?"day":h>=17&&h<19?"evening":"night"}
function holiday({month,d}){if(month===12&&d>=24&&d<=26)return "สุขสันต์วันคริสต์มาส ✨";if((month===12&&d===31)||(month===1&&d===1))return "สวัสดีปีใหม่ 🎉";if(month===4&&d>=13&&d<=15)return "สุขสันต์วันสงกรานต์ 💦";return ""}
function paused(){v.dataset.worldPaused=String(document.hidden||panel.hidden||!inView||reduce.matches)}
function syncFrame(){
 const pose=["play","nap"].includes(v.dataset.living)?v.dataset.living:"idle";
 v.dataset.worldReady=String(!!frames[pose]?.ready);
}
function ensureImages(){
 for(const pose of ["idle","play","nap"]){
  if(frames[pose])continue;
  const img=document.createElement("img");img.className="world-day";img.dataset.worldPose=pose;img.alt="";img.decoding="async";img.setAttribute("aria-hidden","true");img.width=1080;img.height=1080;
  frames[pose]={img,ready:false};v.insertBefore(img,v.querySelector(".brand"));
  img.addEventListener("load",()=>{frames[pose].ready=true;syncFrame();});
  img.addEventListener("error",()=>{frames[pose].ready=false;syncFrame();});
  img.src=({idle:"/world-day-idle.webp",play:"/world-day-play.webp",nap:"/world-day-nap.webp"})[pose];
 }
}
function decorate(effect){
 if(effect===prevEffect)return;prevEffect=effect;particles.replaceChildren();
 if(effect==="clear"||effect==="petals")return;
 const count={stars:16,rain:26,snow:20,festive:22}[effect]||0;
 const colors=["#ffd96b","#f58eaa","#88e8dc","#fff4cb","#f4a073"];
 for(let i=0;i<count;i++){
  const p=document.createElement("i"),type=effect==="stars"?"star":effect;
  p.className="world-particle "+type;
  p.style.left=((i*37+13)%100)+"%";
  p.style.setProperty("--dur",(effect==="rain"?.67+i%5*.13:effect==="snow"?6+i%6:2.3+i%5*.47)+"s");
  p.style.setProperty("--delay",(-i*.63)+"s");p.style.setProperty("--size",(2+i%5)+"px");
  p.style.setProperty("--dx",((i%7-3)*3)+"cqw");p.style.setProperty("--y",(18+i%6*3)+"%");
  p.style.setProperty("--color",colors[i%colors.length]);
  if(effect==="stars")p.style.top=(8+(i*13)%26)+"%";
  particles.append(p);
 }
}
function update(){
 const c=clock(),phase=timeSelect.value==="auto"?phaseAt(c.h):timeSelect.value,fest=holiday(c);
 const effect=effectSelect.value==="auto"?(fest?(c.month===4?"rain":"festive"):(phase==="night"?"stars":"petals")):effectSelect.value;
 if(v.dataset.worldPhase!==phase)v.dataset.worldPhase=phase;
 v.dataset.worldEffect=effect;
 if(phase!=="night")ensureImages();syncFrame();decorate(effect);paused();
 const txt=(timeSelect.value==="auto"?"เวลาไทย "+String(c.h).padStart(2,"0")+":"+c.m+" · ":"ฉากจำลอง · ")+labels[phase];
 if(status.textContent!==txt)status.textContent=txt;
 festival.hidden=!(fest||effect==="festive");festival.textContent=fest||"บรรยากาศเทศกาล ✨";
}
function change(){try{localStorage.setItem(storageKey,JSON.stringify({phase:timeSelect.value,effect:effectSelect.value}))}catch{}update()}
 timeSelect.addEventListener("change",change);effectSelect.addEventListener("change",change);
 const ob=new MutationObserver(records=>{if(records.some(x=>x.target===v))syncFrame();paused();});
 ob.observe(v,{attributes:true,attributeFilter:["data-living"]});ob.observe(panel,{attributes:true,attributeFilter:["hidden"]});
 if(typeof IntersectionObserver!=="undefined"){new IntersectionObserver(e=>{inView=e[0].isIntersecting;paused()}).observe(v)}
 document.addEventListener("visibilitychange",()=>{if(!document.hidden)update();else paused()});
 reduce.addEventListener?.("change",paused);
 setInterval(()=>{if(!document.hidden)update()},30000);
 update();
})();
