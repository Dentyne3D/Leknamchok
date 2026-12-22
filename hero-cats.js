/* One hero controller: all pair, care and auto activities affect the same scene. */
(()=>{
"use strict";
const v=document.getElementById("village"),home=document.getElementById("p-home"),ctl=document.getElementById("catControls");
if(!v||!home||!ctl)return;
const caption=v.querySelector(".hc-caption"),fx=v.querySelector(".living-fx"),toggle=ctl.querySelector("#hcAuto"),reduce=matchMedia("(prefers-reduced-motion: reduce)");
const KEY="lnc_cat_friendship_v36",frames={},ids=["greet","chase","cuddle","groom"];
let auto=true,timer=0,end=0,last="",lastManual=0;
try{auto=localStorage.getItem(KEY)!=="off"}catch{}
function load(name,url,kind){
 const img=document.createElement("img");img.className=kind==="living"?"living-frame":"hc-frame";img.dataset[kind==="living"?"frame":"pose"]=name;img.alt="";img.setAttribute("aria-hidden","true");img.decoding="async";img.width=1080;img.height=1080;
 frames[name]={ready:false};img.addEventListener("load",()=>{frames[name].ready=true});v.insertBefore(img,v.querySelector(".brand"));img.src=url;
}
load("play","/village-play.webp","living");load("nap","/village-nap.webp","living");
for(const id of ["feed-yuki","feed-yoshi","groom","chase"])load(id,"/hero-"+id+".webp","hero");
function visible(){const r=v.getBoundingClientRect();return !document.hidden&&!home.hidden&&r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight}
function reset(){clearTimeout(end);delete v.dataset.hcPose;v.dataset.living="idle";caption.textContent="";fx.replaceChildren()}
function particle(sym,x){if(reduce.matches||!visible())return;for(let i=0;i<3;i++){const p=document.createElement("span");p.textContent=sym;p.style.left=(x+i*6-6)+"%";p.style.top=(62+i*3)+"%";p.style.animationDelay=(i*.15)+"s";fx.append(p);setTimeout(()=>p.remove(),2200)}}
function show(pose,msg,sym="♥",x=50,ms=4800){
 reset();if(["play","nap"].includes(pose)&&frames[pose]?.ready)v.dataset.living=pose;else if(frames[pose]?.ready)v.dataset.hcPose=pose;
 caption.textContent=msg;particle(sym,x);end=setTimeout(reset,ms);
}
const pairs={
 greet:["idle","ยูกิ: มาอยู่ด้วยกันนะ · โยชิ: เมี้ยว~","♥"],
 chase:["chase","ยูกิ: จับให้ทันสิ! · โยชิ: เดี๋ยวก็รู้!","✦"],
 cuddle:["nap","ยูกิ: ขอซุกนะ · โยชิ: ได้สิ อุ่นดี","Z"],
 groom:["groom","ยูกิ: ขอบคุณนะ · โยชิ: อยู่นิ่ง ๆ ก่อน","♥"]
};
function pair(id){if(!ids.includes(id))return;last=id;const [pose,msg,sym]=pairs[id];show(pose,msg,sym,50,id==="cuddle"?8500:6000)}
function schedule(){clearTimeout(timer);if(!auto||document.hidden)return;timer=setTimeout(()=>{if(visible()&&!reduce.matches&&Date.now()-lastManual>18000){const list=ids.filter(i=>i!==last);pair(list[Math.floor(Math.random()*list.length)])}schedule()},28000+Math.floor(Math.random()*17000))}
function manual(){
 lastManual=Date.now();schedule();
 const r=v.getBoundingClientRect();
 if(r.bottom<Math.min(r.height*.6,innerHeight*.5)||r.top>innerHeight*.5)v.scrollIntoView?.({block:"start",behavior:reduce.matches?"instant":"smooth"});
}
function renderToggle(){toggle.setAttribute("aria-pressed",String(auto));toggle.textContent="อัตโนมัติ: "+(auto?"เปิด":"ปิด")}
toggle.addEventListener("click",()=>{auto=!auto;try{localStorage.setItem(KEY,auto?"on":"off")}catch{}renderToggle();if(!auto)reset();schedule()});
for(const b of ctl.querySelectorAll("[data-hc-action]"))b.addEventListener("click",()=>{pair(b.dataset.hcAction);manual()});
document.addEventListener("lnc:hero-care",e=>{
 const d=e.detail;if(!d||!["yuki","yoshi"].includes(d.id))return;
 const name=d.id==="yuki"?"ยูกิ":"โยชิ",pos=d.id==="yuki"?29:72;
 if(d.action==="feed")show("feed-"+d.id,name+": ง่ำ ๆ อร่อยจัง","♥",pos);
 else if(d.action==="play")show("chase",name+": มาเล่นด้วยกัน!","✦",pos);
 else if(d.action==="rest")show("nap",name+": ขอนอนพักนะ","Z",pos,7500);
 else if(d.action==="pat")show("idle",name+": เมี้ยว~ ขอบคุณนะ","♥",pos);
 manual();
});
document.addEventListener("lnc:pets-play-together",()=>{pair("chase");manual()});
document.addEventListener("visibilitychange",()=>{if(document.hidden){clearTimeout(timer);reset()}else schedule()});
renderToggle();reset();schedule();
})();
