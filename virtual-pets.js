/* V3.5 — distinct fictional personalities, local preferences, and shared play. */
(()=>{
"use strict";
const KEY="lnc_virtual_pets_v34",IDS=["yuki","yoshi"],NAMES={yuki:"ยูกิ",yoshi:"โยชิ"},STATS=["full","joy","energy"];
const FOODS={kibble:"อาหารเม็ด",fish:"ปลา"},TOYS={yarn:"ลูกไหมพรม",feather:"ไม้ขนนก",box:"กล่องกระดาษ"};
const CHAR={yuki:{food:"fish",toy:"feather",pat:15,rest:22,play:20,effort:11},yoshi:{food:"kibble",toy:"box",pat:9,rest:28,play:15,effort:10}};
const HOUR=3600000,clamp=n=>Math.max(0,Math.min(100,Math.round(n))),valid=(v,f)=>typeof v==="number"&&Number.isFinite(v)?v:f,owns=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);
function fresh(now){return {version:1,selected:"yuki",pets:Object.fromEntries(IDS.map(id=>[id,{full:80,joy:80,energy:80,at:now,food:CHAR[id].food,toy:CHAR[id].toy}]))}}
function sanitize(raw,now){
 const out=fresh(now);if(!raw||raw.version!==1)return out;
 if(IDS.includes(raw.selected))out.selected=raw.selected;
 for(const id of IDS){const p=raw.pets?.[id];if(!p)continue;for(const key of STATS)out.pets[id][key]=clamp(valid(p[key],80));out.pets[id].at=Math.max(0,Math.min(now,valid(p.at,now)));if(owns(FOODS,p.food))out.pets[id].food=p.food;if(owns(TOYS,p.toy))out.pets[id].toy=p.toy}
 return out;
}
function age(p,now){
 const elapsed=Math.min(8*HOUR,Math.max(0,now-p.at)),steps=Math.floor(elapsed/HOUR);if(!steps)return;
 const down=(v,n)=>Math.min(v,Math.max(35,v-n));
 p.full=down(p.full,steps*3);p.joy=down(p.joy,steps*2);p.energy=clamp(p.energy+steps*2);p.at=now-(elapsed%HOUR);
}
function act(id,p,action,now){
 age(p,now);const c=CHAR[id];
 if(action==="feed"){p.full=clamp(p.full+(p.food==="fish"?19:22));p.joy=clamp(p.joy+(p.food===c.food?9:4))}
 else if(action==="play"){if(p.energy<15)return false;p.joy=clamp(p.joy+c.play+(p.toy===c.toy?5:0));p.energy=clamp(p.energy-c.effort);p.full=clamp(p.full-4)}
 else if(action==="pat"){p.joy=clamp(p.joy+c.pat);p.energy=clamp(p.energy+2)}
 else if(action==="rest"){p.energy=clamp(p.energy+c.rest);p.joy=clamp(p.joy+4)}
 else return false;
 p.at=now;return true;
}
function emotion(id,p){if(p.energy<35)return ["sleepy",id==="yuki"?"อยากงีบ":"ง่วงแล้ว"];if(p.full<50)return ["hungry","อยากกินข้าว"];if(p.joy>=85)return ["happy",id==="yuki"?"อ้อนใหญ่เลย":"พอใจมาก"];if(p.joy<50)return ["bored",id==="yuki"?"อยากเล่นด้วย":"อยากอยู่ใกล้ ๆ"];return ["calm",id==="yuki"?"พร้อมเล่น":"นั่งชิล"]}
const panel=document.getElementById("virtualPets");if(!panel)return;
let storageOK=true,state=fresh(Date.now());
try{state=sanitize(JSON.parse(localStorage.getItem(KEY)||"null"),Date.now())}catch{storageOK=false}
const reply=panel.querySelector("#vpReply"),note=panel.querySelector("#vpNote"),cards={},foodSelect=panel.querySelector("#vpFood"),toySelect=panel.querySelector("#vpToy"),together=panel.querySelector("#vpTogether");
for(const id of IDS)cards[id]=panel.querySelector('[data-vp-cat="'+id+'"]');
const timers={},lastAction={yuki:0,yoshi:0},reduce=matchMedia("(prefers-reduced-motion: reduce)");
const thaiTime=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Bangkok",hour:"2-digit",hourCycle:"h23"});
function save(){try{const json=JSON.stringify(state);if(localStorage.getItem(KEY)!==json)localStorage.setItem(KEY,json);storageOK=true}catch{storageOK=false}note.textContent=storageOK?"จดจำสถานะไว้ในเบราว์เซอร์นี้ · ไม่ต้องสมัครสมาชิก":"บันทึกในเครื่องไม่ได้ · เล่นได้ตามปกติในหน้านี้"}
function render(){
 const now=Date.now();for(const id of IDS){age(state.pets[id],now);cards[id].setAttribute("aria-pressed",String(state.selected===id));const [em,label]=emotion(id,state.pets[id]);cards[id].dataset.vpEmotion=em;panel.querySelector('[data-vp-mood="'+id+'"]').textContent=label}
 const id=state.selected,p=state.pets[id],c=CHAR[id];panel.querySelector("#vpSelected").textContent="ดูแล"+NAMES[id];panel.querySelector("#vpSummary").textContent=emotion(id,p)[1];
 const meterIds={full:"vpFull",joy:"vpJoy",energy:"vpEnergy"};
 for(const key of STATS){panel.querySelector("#"+meterIds[key]).value=p[key];panel.querySelector('[data-vp-value="'+key+'"]').textContent=p[key]+"%"}
 foodSelect.value=p.food;toySelect.value=p.toy;panel.querySelector("#vpFavorite").textContent="ของโปรด: "+FOODS[c.food]+" · "+TOYS[c.toy];
 const h=Number(thaiTime.format(new Date()));panel.querySelector("#vpClock").textContent=h>=20||h<6?"เวลาพักของแมว":h<9?"อรุณสวัสดิ์":h<17?"เวลาสนุก":"ช่วงเย็นสบาย ๆ";
 save();
}
function select(id){if(!IDS.includes(id))return;state.selected=id;reply.textContent=id==="yuki"?"ยูกิ: เมี้ยว~ มาเล่นกับเค้าสิ":"โยชิ: เมี้ยว... มานั่งด้วยกัน";render()}
function setChoice(key,val){if(!owns(key==="food"?FOODS:TOYS,val))return;state.pets[state.selected][key]=val;render()}
foodSelect.addEventListener("change",()=>setChoice("food",foodSelect.value));toySelect.addEventListener("change",()=>setChoice("toy",toySelect.value));
const messages={yuki:{feed:"ง่ำ ๆ อร่อยจัง เมี้ยว!",play:"เย้! สนุกที่สุดเลย!",pat:"เมี้ยว~ ลูบอีกได้ไหม",rest:"ขอนอนกอดหางแป๊บนะ"},yoshi:{feed:"อืม... อิ่มสบายแล้ว",play:"สนุกเหมือนกันนะ เมี้ยว",pat:"พอใจแล้ว ขอบคุณนะ",rest:"ขอหลับต่ออีกนิด..."}};
let audio=null;
function sound(id,action){
 try{if(document.getElementById("audioV")?.getAttribute("aria-pressed")!=="true")return;const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
 audio=audio||new C();if(audio.state==="suspended")audio.resume().catch(()=>{});
 const start=audio.currentTime+.01,o=audio.createOscillator(),g=audio.createGain(),base=id==="yuki"?610:330;
 o.type="sine";o.frequency.setValueAtTime(base,start);o.frequency.exponentialRampToValueAtTime(base*(action==="rest"?1.06:1.32),start+.10);o.frequency.exponentialRampToValueAtTime(base*.76,start+.27);
 g.gain.setValueAtTime(.001,start);g.gain.exponentialRampToValueAtTime(.035,start+.045);g.gain.exponentialRampToValueAtTime(.001,start+.28);o.connect(g);g.connect(audio.destination);o.start(start);o.stop(start+.30);
 }catch{}
}
function animate(id,action){
 const card=cards[id],p=state.pets[id];clearTimeout(timers[id]);card.dataset.vpActivity=action;card.dataset.vpItem=action==="feed"?p.food:action==="play"?p.toy:"";
 const box=card.querySelector(".vp-fx");box.replaceChildren();
 if(!reduce.matches){
 const symbol=action==="play"?({yarn:"🧶",feather:"✦",box:"📦"})[p.toy]:"♥";const symbols={feed:["✦","♥","✦"],play:["✧",symbol,"✦"],pat:["♥","♥","♥"],rest:["Z","z","z"]}[action];
 symbols.forEach((s,i)=>{const el=document.createElement("i");el.textContent=s;el.style.left=(22+i*24)+"%";el.style.animationDelay=(i*.15)+"s";box.append(el)});
 }
 timers[id]=setTimeout(()=>{delete card.dataset.vpActivity;delete card.dataset.vpItem;box.replaceChildren()},action==="rest"?4500:3300);
}
function care(id,action,fromHero=false){
 const now=Date.now();if(!IDS.includes(id)||!owns(messages[id],action)||now-lastAction[id]<850)return;
 lastAction[id]=now;state.selected=id;const p=state.pets[id];
 if(!act(id,p,action,now)){reply.textContent=NAMES[id]+": ขอพักเติมพลังก่อนนะ";render();return}
 animate(id,action);if(!fromHero)sound(id,action);const favorite=(action==="feed"&&p.food===CHAR[id].food)||(action==="play"&&p.toy===CHAR[id].toy);
 reply.textContent=NAMES[id]+": "+(favorite?(id==="yuki"?"เย้! ของโปรดเลย!":"ของโปรดนี่นา ขอบคุณนะ"):messages[id][action]);render();
}
function playTogether(){
 const now=Date.now();if(IDS.some(id=>now-lastAction[id]<850))return;
 const ready=IDS.filter(id=>{age(state.pets[id],now);return state.pets[id].energy>=15});
 if(ready.length!==2){reply.textContent="พักเติมพลังให้ทั้งสองตัวก่อน แล้วค่อยเล่นด้วยกันนะ";render();return}
 for(const id of IDS){lastAction[id]=now;act(id,state.pets[id],"play",now);animate(id,"play")}sound("yuki","play");
 reply.textContent="ยูกิชวนโยชิเล่นด้วยกัน! ทั้งคู่สนุกมาก ♥";render();
 document.dispatchEvent(new Event("lnc:pets-play-together"));
}
for(const id of IDS)cards[id].addEventListener("click",()=>select(id));
panel.querySelectorAll("[data-vp-action]").forEach(b=>b.addEventListener("click",()=>care(state.selected,b.dataset.vpAction)));
together.addEventListener("click",playTogether);
document.querySelectorAll("#village [data-greet]").forEach(b=>b.addEventListener("click",()=>care(b.dataset.greet,"pat",true)));
document.addEventListener("visibilitychange",()=>{if(!document.hidden)render()});
window.addEventListener("storage",e=>{if(e.key!==KEY||!e.newValue)return;try{state=sanitize(JSON.parse(e.newValue),Date.now());render()}catch{}});
setInterval(()=>{if(!document.hidden)render()},60000);
render();
})();
