/* V3.6 Cat Friendship — purely visual pair activities, no changes to pet stats. */
(()=>{
"use strict";
const panel=document.getElementById("catFriendship");if(!panel)return;
const stage=panel.querySelector("#cfStage"),label=panel.querySelector("#cfScene"),yuki=panel.querySelector("#cfYuki"),yoshi=panel.querySelector("#cfYoshi"),toggle=panel.querySelector("#cfAuto"),buttons=[...panel.querySelectorAll("[data-cf-scene]")];
const KEY="lnc_cat_friendship_v36",SCENES={
 greet:{title:"ทักทายกัน",alt:"ยูกิและโยชิเดินเข้ามาทักทาย",lines:[["เมี้ยว~ มาอยู่ด้วยกันนะ","อืม อยู่ตรงนี้แหละ"],["โยชิ! คิดถึงจัง","วันนี้อารมณ์ดีเชียวนะ"]]},
 chase:{title:"วิ่งเล่นด้วยกัน",alt:"ยูกิและโยชิวิ่งไล่ลูกไหมพรม",lines:[["จับให้ทันสิ!","เดี๋ยวก็รู้ว่าใครเร็วกว่า"],["ไปเอาไหมพรมกัน!","วิ่งช้า ๆ หน่อยสิ"]]},
 cuddle:{title:"นอนกอดกัน",alt:"ยูกิและโยชินอนขดตัวกอดกัน",lines:[["ขอซุกตรงนี้นะ","ได้สิ อุ่นดี"],["ฝันดีนะโยชิ","เมี้ยว... ฝันดี"]]},
 groom:{title:"เลียขนให้กัน",alt:"โยชิเลียขนบนหัวให้ยูกิ",lines:[["ขอบคุณที่ช่วยจัดขนให้!","อยู่นิ่ง ๆ ก่อนนะ"],["หัวเค้าสวยหรือยัง","เสร็จแล้ว เจ้าตัวเล็ก"]]}
};
const ids=Object.keys(SCENES),own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
let auto=true,current="greet",timer=0,fx=0,last=0;
try{auto=localStorage.getItem(KEY)!=="off"}catch{}
function renderToggle(){toggle.setAttribute("aria-pressed",String(auto));toggle.textContent="อัตโนมัติ: "+(auto?"เปิด":"ปิด")}
function run(id){
 if(!own(SCENES,id))return;
 current=id;last=Date.now();const s=SCENES[id],lines=s.lines[Math.floor(Math.random()*s.lines.length)];
 stage.classList.remove("cf-playing");clearTimeout(fx);
 stage.dataset.scene=id;stage.setAttribute("aria-label",s.alt);label.textContent=s.title;yuki.textContent=lines[0];yoshi.textContent=lines[1];
 for(const b of buttons)b.setAttribute("aria-pressed",String(b.dataset.cfScene===id));
 // Reading layout lets repeated manual selections restart CSS animation.
 void stage.offsetWidth;stage.classList.add("cf-playing");
 fx=setTimeout(()=>stage.classList.remove("cf-playing"),4300);
}
function visible(){if(document.hidden)return false;const r=panel.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight&&r.width>0&&r.height>0}
function schedule(){clearTimeout(timer);if(!auto)return;timer=setTimeout(()=>{
 if(visible()&&Date.now()-last>=20000){
   const candidates=ids.filter(id=>id!==current);
   run(candidates[Math.floor(Math.random()*candidates.length)]);
 }schedule()
},28000+Math.floor(Math.random()*17000))}
for(const b of buttons)b.addEventListener("click",()=>{run(b.dataset.cfScene);schedule()});
toggle.addEventListener("click",()=>{auto=!auto;try{localStorage.setItem(KEY,auto?"on":"off")}catch{}renderToggle();schedule()});
document.addEventListener("visibilitychange",()=>{if(!document.hidden)schedule();else{clearTimeout(timer);clearTimeout(fx);stage.classList.remove("cf-playing")}});
document.addEventListener("lnc:pets-play-together",()=>{run("chase");schedule()});
renderToggle();schedule();
})();
