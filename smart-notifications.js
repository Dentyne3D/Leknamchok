/* LEKNAMCHOK V4.0 — notification center with opt-in device notifications */
(function(root){
"use strict";
const KEY="leknamchok_notifications_v40",PREF={reminder:true,result:true,win:true,device:false};
const isDate=s=>typeof s==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(s);
function makeState(raw){
  raw=raw&&typeof raw==="object"?raw:{};
  const prefs={...PREF};for(const k of Object.keys(PREF))if(typeof raw.prefs?.[k]==="boolean")prefs[k]=raw.prefs[k];
  return {prefs,initialized:raw.initialized===true,latest:isDate(raw.latest)?raw.latest:"",seen:Array.isArray(raw.seen)?raw.seen.filter(x=>typeof x==="string").slice(-5000):[],history:Array.isArray(raw.history)?raw.history.filter(x=>x&&typeof x.id==="string"&&typeof x.title==="string"&&typeof x.body==="string"&&["#home","#check","#stats"].includes(x.path)).slice(0,30):[]};
}
const thaiDate=s=>new Date(s+"T12:00:00+07:00").toLocaleDateString("th-TH",{timeZone:"Asia/Bangkok",day:"numeric",month:"long",year:"numeric"});
function thaiClock(now){
  const p=Object.fromEntries(new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Bangkok",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(new Date(now)).map(x=>[x.type,x.value]));
  return {date:p.year+"-"+p.month+"-"+p.day,minutes:Number(p.hour)*60+Number(p.minute)};
}
function evaluate(raw,input){
  const st=makeState(raw),seen=new Set(st.seen),fresh=[],now=input.now,clock=thaiClock(now),latest=isDate(input.latest)?input.latest:"";
  function add(kind,id,title,body,path){
    if(!st.prefs[kind])return;
    fresh.push({id,kind,title,body,path,time:now,read:false});
  }
  if(st.initialized&&latest>st.latest&&st.latest){
    add("result","result:"+latest,"มีผลรางวัลใหม่ในระบบ","งวด "+thaiDate(latest)+" มีข้อมูลครบแล้ว ตรวจสอบผลได้ในหน้าสถิติ","#stats");
  }
  if(latest>st.latest)st.latest=latest;
  const next=input.next;
  if(isDate(next)&&next>st.latest){
    const days=Math.round((Date.parse(next+"T00:00:00Z")-Date.parse(clock.date+"T00:00:00Z"))/86400000);
    if((days===1&&clock.minutes>=540)||(days===0&&clock.minutes>=540&&clock.minutes<870)){
      const key="reminder:"+next+":"+days;
      if(!seen.has(key)){
        seen.add(key);add("reminder",key,days===1?"พรุ่งนี้เป็นวันออกรางวัล":"วันนี้มีการออกรางวัล","งวด "+thaiDate(next)+" · ตามปฏิทินในเว็บ ประมาณ 14:30 น. เวลาไทย","#home");
      }
    }
  }
  const groups=new Map();
  for(const hit of Array.isArray(input.hits)?input.hits:[]){
    if(!isDate(hit.draw)||!/^\d{2}$|^\d{3}$|^\d{6}$/.test(hit.num))continue;
    const key="match:"+hit.draw+":"+hit.num;
    if(seen.has(key))continue;
    seen.add(key);
    if(st.initialized)groups.set(hit.draw,(groups.get(hit.draw)||0)+1);
  }
  for(const [draw,n] of groups){
    add("win","match:"+draw+":"+now,"เลขที่บันทึกตรงกับผลรางวัล",n+" รายการ · งวด "+thaiDate(draw)+" ตรวจในเลขของฉันและเทียบประกาศทางการอีกครั้ง","#check");
  }
  st.initialized=true;st.seen=[...seen].slice(-5000);st.history=[...fresh.reverse(),...st.history].slice(0,30);
  return {state:st,fresh:fresh.slice().reverse()};
}
if(typeof module!=="undefined"&&module.exports){module.exports={makeState,thaiClock,evaluate};return}
const $=id=>document.getElementById(id);if(!$("snCenter"))return;
let memory=makeState(),storageOK=true,permissionBusy=false;
function read(){
  try{const value=localStorage.getItem(KEY);if(value!==null)memory=makeState(JSON.parse(value));return makeState(memory)}
  catch(e){storageOK=false;return makeState(memory)}
}
function write(st){memory=makeState(st);try{localStorage.setItem(KEY,JSON.stringify(memory))}catch(e){storageOK=false}}
const flags={reminder:"snReminder",result:"snResult",win:"snWin"};
function supported(){return typeof root.Notification!=="undefined"&&root.isSecureContext&&!inFrame()}
function showDeviceState(st){
  let perm=supported()?Notification.permission:"unsupported";
  $("snDevice").checked=st.prefs.device&&perm==="granted";
  $("snDevice").disabled=permissionBusy||perm==="unsupported"||perm==="denied";
  $("snDeviceState").textContent=perm==="unsupported"?"เบราว์เซอร์นี้ไม่รองรับแจ้งเตือนของเครื่อง ใช้ประวัติในเว็บได้":perm==="denied"?"สิทธิ์ถูกปิด หากต้องการให้เปิดจากการตั้งค่าเบราว์เซอร์":st.prefs.device&&perm==="granted"?"เปิดแล้ว · แจ้งเมื่อเว็บทำงานเท่านั้น":"ยังไม่ได้เปิด · ไม่ขอสิทธิ์จนกว่าคุณจะเลือก";
  $("snTest").disabled=permissionBusy;
}
function render(st){
  for(const [k,id] of Object.entries(flags))$(id).checked=st.prefs[k];
  showDeviceState(st);
  const unread=st.history.filter(x=>!x.read).length;$("snUnread").hidden=!unread;$("snUnread").textContent=unread>99?"99+":String(unread);
  $("snReadAll").disabled=!unread;
  const box=$("snHistory");box.replaceChildren();
  if(!st.history.length){const p=document.createElement("p");p.className="hint";p.textContent="ยังไม่มีการแจ้งเตือนใหม่";box.append(p)}
  for(const item of st.history){
    const a=document.createElement("article");a.className="sn-item";a.dataset.unread=String(!item.read);
    const h=document.createElement("strong");h.textContent=item.title;
    const p=document.createElement("p");p.textContent=item.body;
    const date=document.createElement("small");date.textContent=new Date(item.time).toLocaleString("th-TH",{timeZone:"Asia/Bangkok",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})+" · เวลาไทย";
    const link=document.createElement("a");link.href=item.path;link.textContent=item.path==="#stats"?"ดูผลรางวัล →":item.path==="#check"?"ดูเลขของฉัน →":"ดูวันออกรางวัล →";
    link.addEventListener("click",()=>{const s=read();s.history=s.history.map(x=>x.id===item.id?{...x,read:true}:x);write(s);render(s)});
    a.append(h,p,date,link);box.append(a);
  }
  if(!storageOK)$("snStatus").textContent="เบราว์เซอร์ไม่อนุญาตให้เก็บการตั้งค่า แจ้งเตือนได้เฉพาะครั้งนี้";
}
async function deviceAlert(item){
  if(!supported()||Notification.permission!=="granted")return false;
  const opts={body:item.body,icon:"/icon-192.png",tag:"lnc-"+item.id,renotify:false,data:{path:item.path}};
  try{
    const reg=await navigator.serviceWorker?.getRegistration();
    if(reg?.active){await reg.showNotification(item.title,opts);return true}
    const n=new Notification(item.title,opts);n.onclick=()=>{root.focus();location.hash=item.path;n.close()};return true;
  }catch(e){return false}
}
function snapshot(){
  const complete=ALL.filter(completeDraw).slice(-6),lookup=new Map(complete.map(d=>[d.d,d]));
  let mine=[];try{const j=JSON.parse(localStorage.getItem("lotto_mine")||"[]");if(Array.isArray(j))mine=j}catch(e){}
  const hits=mine.filter(x=>x&&typeof x.num==="string"&&/^\d{2}$|^\d{3}$|^\d{6}$/.test(x.num)&&lookup.has(x.draw)).filter(x=>{const d=lookup.get(x.draw);return (x.num.length===6?checkTicket(x.num,d):checkPart(x.num,d)).length>0}).map(x=>({draw:x.draw,num:x.num}));
  return {latest:complete.at(-1)?.d||"",next:upcomingDraw(),hits,now:Date.now()};
}
function refresh(){
  try{
    const out=evaluate(read(),snapshot());write(out.state);render(out.state);
    if(out.state.prefs.device)for(const item of out.fresh)deviceAlert(item);
  }catch(e){$("snStatus").textContent="ยังตรวจข้อมูลแจ้งเตือนไม่ได้ ลองเปิดเว็บใหม่"}
}
for(const [k,id] of Object.entries(flags))$(id).addEventListener("change",()=>{const st=read();st.prefs[k]=$(id).checked;write(st);refresh()});
$("snDevice").addEventListener("change",async()=>{
  const st=read();
  if(!$("snDevice").checked){st.prefs.device=false;write(st);render(st);return}
  if(!supported()){render(st);return}
  permissionBusy=true;showDeviceState(st);
  let perm=Notification.permission;
  try{if(perm==="default")perm=await Notification.requestPermission()}catch(e){perm="denied"}
  const latest=read();latest.prefs.device=perm==="granted";permissionBusy=false;write(latest);render(latest);
});
$("snTest").onclick=async()=>{
  const st=read(),item={id:"test",kind:"test",title:"ทดสอบการแจ้งเตือน",body:"นี่เป็นข้อความตัวอย่าง ไม่ใช่ผลรางวัลจริง",path:"#home",time:Date.now(),read:false};
  st.history=[item,...st.history.filter(x=>x.id!=="test")].slice(0,30);write(st);render(st);
  const good=st.prefs.device?await deviceAlert(item):false;
  $("snStatus").textContent=good?"แสดงตัวอย่างในเว็บและส่งการแจ้งเตือนของเครื่องแล้ว":st.prefs.device?"แสดงตัวอย่างในเว็บแล้ว แต่ยังส่งการแจ้งเตือนของเครื่องไม่ได้":"แสดงข้อความทดสอบในเว็บแล้ว";
};
$("snReadAll").onclick=()=>{const st=read();st.history=st.history.map(x=>({...x,read:true}));write(st);render(st)};
$("snRefresh").onclick=async()=>{
  $("snRefresh").disabled=true;$("snStatus").textContent="กำลังตรวจว่ามีผลใหม่หรือไม่…";
  try{
    await autoUpdate();refresh();
    $("snStatus").textContent="เช็กแล้ว · ผลล่าสุดในระบบ "+thaiDate(snapshot().latest);
  }catch(e){$("snStatus").textContent="ตรวจผลใหม่ไม่สำเร็จ ลองอีกครั้ง"}finally{$("snRefresh").disabled=false}
};
root.addEventListener("lnc:mine-changed",refresh);
root.addEventListener("storage",e=>{if(e.key===KEY)render(read());else if(e.key==="lotto_mine")refresh()});
root.addEventListener("focus",refresh);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh()});
setInterval(refresh,60000);
refresh();
})(typeof window!=="undefined"?window:globalThis);
