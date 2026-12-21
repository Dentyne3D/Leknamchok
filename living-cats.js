/* No lottery logic is called from this controller. */
(()=>{
  "use strict";
  const v=document.getElementById("village"),home=document.getElementById("p-home"),ctl=document.getElementById("livingControls");
  if(!v||!home||!ctl)return;
  const reduce=matchMedia("(prefers-reduced-motion: reduce)");
  const fx=v.querySelector(".living-fx"), status=ctl.querySelector("output");
  const buttons=[...ctl.querySelectorAll("[data-living-action]")],frames={};
  let mode="idle",deadline=0,next=Date.now()+16000,lastFx=0,turn=0;
  const nowHour=()=>Number(new Intl.DateTimeFormat("en-GB",{hour:"2-digit",hourCycle:"h23",timeZone:"Asia/Bangkok"}).format(new Date()));
  const isNight=()=>{const hour=nowHour();return hour>=20||hour<7};
  const visible=()=>!document.hidden&&!home.hidden&&v.getClientRects().length>0;
  const idleText=()=>isNight()?"ง่วงนิด ๆ แต่ยังรอทักทาย":"พร้อมเล่นกับคุณ";
  function setStatus(text){if(status.textContent!==text)status.textContent=text}
  function load(name,url){
    const img=document.createElement("img");img.className="living-frame";img.dataset.frame=name;img.alt="";img.setAttribute("aria-hidden","true");img.decoding="async";img.width=1254;img.height=1254;
    frames[name]={img,ready:false};v.insertBefore(img,v.querySelector(".brand"));
    const btn=buttons.find(b=>b.dataset.livingAction===name);
    img.addEventListener("load",()=>{frames[name].ready=true;btn.disabled=false;});
    img.addEventListener("error",()=>{btn.disabled=true;btn.title="ภาพยังโหลดไม่สำเร็จ"});
    img.src=url;
  }
  function particles(kind,x,y){
    if(reduce.matches||!visible())return;
    const symbols=kind==="nap"?["Z","z","z"]:kind==="play"?["✦","✧","✦"]:["♥","✦","♥"];
    symbols.forEach((symbol,i)=>{
      const el=document.createElement("span");el.className="lc-"+(kind==="nap"?"sleep":kind==="play"?"star":"heart");el.textContent=symbol;
      el.style.left=(x+(i-1)*5)+"%";el.style.top=(y+i*2)+"%";el.style.animationDelay=(i*.14)+"s";el.style.setProperty("--lc-drift",((i-1)*22)+"px");fx.append(el);setTimeout(()=>el.remove(),2200);
    });
  }
  function setMode(name,ms=0){
    if(name!=="idle"&&!frames[name]?.ready)return false;
    mode=name;v.dataset.living=name;deadline=ms?Date.now()+ms:0;lastFx=0;
    buttons.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.livingAction===name)));
    setStatus(name==="play"?"กำลังเล่นกับซากุระ":name==="nap"?"สองเหมียวกำลังพักผ่อน":idleText());
    if(name==="play")particles("play",49,44);
    if(name==="nap")particles("nap",69,36);
    if(name==="idle")next=Date.now()+(isNight()?21000:17000);
    return true;
  }
  load("play","/village-play.webp");load("nap","/village-nap.webp");
  buttons.forEach(b=>b.addEventListener("click",()=>{
    const action=b.dataset.livingAction;
    if(action===mode||action==="idle"){setMode("idle");if(action==="idle")particles("greet",50,49);}
    else setMode(action,action==="nap"?0:6500);
  }));
  v.querySelectorAll("[data-greet]").forEach(b=>b.addEventListener("click",()=>{
    setMode("idle");particles("greet",b.dataset.greet==="yuki"?29:72,48);
    next=Date.now()+22000;
  }));
  document.addEventListener("visibilitychange",()=>{if(document.hidden){setMode("idle");}else next=Date.now()+14000;});
  reduce.addEventListener?.("change",()=>{if(reduce.matches)setMode("idle")});
  setInterval(()=>{
    if(!visible())return;
    const t=Date.now();if(deadline&&t>=deadline)setMode("idle");
    if(mode==="idle"){
      if(!reduce.matches&&t>=next&&!v.dataset.speaking){
        const choice=isNight()?((turn++%3===2)?"play":"nap"):((turn++%3===2)?"nap":"play");
        if(!setMode(choice,choice==="play"?5800:9200))next=t+8000;
      }
    }else if(t-lastFx>3500){lastFx=t;particles(mode,mode==="nap"?68:49,mode==="nap"?36:44)}
  },800);
  setMode("idle");
})();
