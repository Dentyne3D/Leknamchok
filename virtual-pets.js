/* Virtual pets model. All progress is local, free and independent of lottery features. */
(()=>{
"use strict";
const KEY="lnc_virtual_pets_v34",IDS=["yuki","yoshi"],NAMES={yuki:"ยูกิ",yoshi:"โยชิ"},STATS=["full","joy","energy"];
const HOUR=3600000,clamp=n=>Math.max(0,Math.min(100,Math.round(n))),valid=(v,f)=>typeof v==="number"&&Number.isFinite(v)?v:f;
function fresh(now){return {version:1,selected:"yuki",pets:{yuki:{full:80,joy:80,energy:80,at:now},yoshi:{full:80,joy:80,energy:80,at:now}}}}
function sanitize(raw,now){
 const out=fresh(now);if(!raw||raw.version!==1)return out;
 if(IDS.includes(raw.selected))out.selected=raw.selected;
 for(const id of IDS){const p=raw.pets?.[id];if(!p)continue;for(const key of STATS)out.pets[id][key]=clamp(valid(p[key],80));out.pets[id].at=Math.max(0,Math.min(now,valid(p.at,now)))}
 return out;
}
function age(p,now){
 const elapsed=Math.min(8*HOUR,Math.max(0,now-p.at)),steps=Math.floor(elapsed/HOUR);if(!steps)return;
 const down=(v,n)=>Math.min(v,Math.max(35,v-n));
 p.full=down(p.full,steps*3);p.joy=down(p.joy,steps*2);p.energy=clamp(p.energy+steps*2);
 p.at=now-(elapsed%HOUR);
}
function act(p,action,now){
 age(p,now);
 if(action==="feed"){p.full=clamp(p.full+22);p.joy=clamp(p.joy+4)}
 else if(action==="play"){p.joy=clamp(p.joy+18);p.energy=clamp(p.energy-12);p.full=clamp(p.full-4)}
 else if(action==="pat"){p.joy=clamp(p.joy+12);p.energy=clamp(p.energy+2)}
 else if(action==="rest"){p.energy=clamp(p.energy+25);p.joy=clamp(p.joy+4)}
 else return false;
 p.at=now;return true;
}
const mood=p=>p.energy<35?"ง่วงนอน":p.full<50?"อยากกินข้าว":p.joy>=85?"อารมณ์ดีมาก":p.joy<50?"อยากเล่นด้วย":"สบายดี";
const panel=document.getElementById("virtualPets");if(!panel)return;
let storageOK=true,state=fresh(Date.now());
try{state=sanitize(JSON.parse(localStorage.getItem(KEY)||"null"),Date.now())}catch{storageOK=false}
const reply=panel.querySelector("#vpReply"),note=panel.querySelector("#vpNote"),cards={};
for(const id of IDS)cards[id]=panel.querySelector('[data-vp-cat="'+id+'"]');
const timers={},lastAction={yuki:0,yoshi:0},reduce=matchMedia("(prefers-reduced-motion: reduce)");
const thaiTime=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Bangkok",hour:"2-digit",hourCycle:"h23"});
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));storageOK=true}catch{storageOK=false}note.textContent=storageOK?"จดจำสถานะไว้ในเบราว์เซอร์นี้ · ไม่ต้องสมัครสมาชิก":"บันทึกในเครื่องไม่ได้ · เล่นได้ตามปกติในหน้านี้"}
function render(){
 const now=Date.now();for(const id of IDS){age(state.pets[id],now);cards[id].setAttribute("aria-pressed",String(state.selected===id));panel.querySelector('[data-vp-mood="'+id+'"]').textContent=mood(state.pets[id])}
 const p=state.pets[state.selected];panel.querySelector("#vpSelected").textContent="ดูแล"+NAMES[state.selected];panel.querySelector("#vpSummary").textContent=mood(p);
 const meterIds={full:"vpFull",joy:"vpJoy",energy:"vpEnergy"};
 for(const key of STATS){panel.querySelector("#"+meterIds[key]).value=p[key];panel.querySelector('[data-vp-value="'+key+'"]').textContent=p[key]+"%"}
 const h=Number(thaiTime.format(new Date()));panel.querySelector("#vpClock").textContent=h>=20||h<6?"เวลาพักของแมว":h<9?"อรุณสวัสดิ์":h<17?"เวลาสนุก":"ช่วงเย็นสบาย ๆ";
 save();
}
function select(id){if(!IDS.includes(id))return;state.selected=id;reply.textContent="กำลังดูแล"+NAMES[id];render()}
const messages={feed:["กินอิ่มแล้ว เมี้ยว!","ขอบคุณสำหรับข้าวอร่อย ๆ"],play:["สนุกจัง เล่นด้วยกันอีกนะ","เมี้ยว! ได้ขยับตัวแล้ว"],pat:["ชอบจังเลย เมี้ยว~","ขอบคุณที่ลูบหัวนะ"],rest:["ขอพักแป๊บนึงนะ","หลับสบายแล้ว เมี้ยว"]};
function animate(id,action){
 const card=cards[id];clearTimeout(timers[id]);card.dataset.vpActivity=action;
 const box=card.querySelector(".vp-fx");box.replaceChildren();
 if(!reduce.matches){
 const symbols={feed:["✦","♥","✦"],play:["✧","🧶","✦"],pat:["♥","♥","♥"],rest:["Z","z","z"]}[action];
 symbols.forEach((s,i)=>{const el=document.createElement("i");el.textContent=s;el.style.left=(22+i*24)+"%";el.style.animationDelay=(i*.15)+"s";box.append(el)});
 }
 timers[id]=setTimeout(()=>{delete card.dataset.vpActivity;box.replaceChildren()},action==="rest"?4500:2800);
}
function care(id,action){
 const now=Date.now();if(!IDS.includes(id)||!messages[action]||now-lastAction[id]<850)return;
 lastAction[id]=now;state.selected=id;if(!act(state.pets[id],action,now))return;
 animate(id,action);reply.textContent=NAMES[id]+": "+messages[action][id==="yuki"?0:1];render();
}
for(const id of IDS)cards[id].addEventListener("click",()=>select(id));
panel.querySelectorAll("[data-vp-action]").forEach(b=>b.addEventListener("click",()=>care(state.selected,b.dataset.vpAction)));
document.querySelectorAll("#village [data-greet]").forEach(b=>b.addEventListener("click",()=>care(b.dataset.greet,"pat")));
document.addEventListener("visibilitychange",()=>{if(!document.hidden)render()});
window.addEventListener("storage",e=>{if(e.key!==KEY||!e.newValue)return;try{state=sanitize(JSON.parse(e.newValue),Date.now());render()}catch{}});
setInterval(()=>{if(!document.hidden)render()},60000);
render();
})();
