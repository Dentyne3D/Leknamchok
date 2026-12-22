/* LEKNAMCHOK V3.9 — image OCR is local to the browser */
(function(root){
  "use strict";
  const normalize = s => String(s??"").replace(/[๐-๙]/g,c=>String(c.charCodeAt(0)-0x0e50));
  function candidates(text){
    const numbers=new Set();
    for(const line of normalize(text).split(/\r?\n/)){
      for(const match of line.matchAll(/(?:^|[^\d])([0-9]{6})(?!\d)/g)) numbers.add(match[1]);
      const compact=line.trim().replace(/[ \t]/g,"");
      if(/^\d{6}$/.test(compact))numbers.add(compact);
    }
    return [...numbers].slice(0,12);
  }
  function appendTicket(raw,number){
    number=normalize(number).trim();
    if(!/^\d{6}$/.test(number))return {error:"ยืนยันเลขให้ครบ 6 หลัก"};
    const parts=normalize(raw).trim().split(/[\s,;]+/).filter(Boolean);
    if(parts.some(x=>!/^\d{6}$/.test(x)))return {error:"แก้ไขรายการเลขที่กรอกไว้ด้านล่างก่อน"};
    if(parts.length>=200)return {error:"รายการเต็ม 200 ใบแล้ว"};
    return {value:[...parts,number].join(", ")};
  }
  if(typeof module!=="undefined"&&module.exports){module.exports={normalize,candidates,appendTicket};return}
  const $=id=>document.getElementById(id);
  if(!$("smartScanner"))return;
  const canvas=$("ssCanvas"),ctx=canvas.getContext("2d");
  let image=null,rotation=0,region=null,drag=null,epoch=0,busy=false,worker=null,library=null,loading=false;
  const status=t=>$("ssStatus").textContent=t;
  function sync(){
    $("ssAdd").disabled=busy||loading||!/^\d{6}$/.test(normalize($("ssConfirm").value).trim());
    $("ssRead").disabled=busy||loading||!image;
    $("ssRotate").disabled=busy||loading;
    $("ssFull").disabled=busy||loading;
    $("ssProgress").hidden=!busy;
  }
  function clearChoices(){
    $("ssChoices").replaceChildren();$("ssCandidates").hidden=true;$("ssConfirm").value="";sync();
  }
  function invalidate(){
    epoch++;busy=false;loading=false;
    if(worker){const w=worker;worker=null;Promise.resolve(w.terminate()).catch(()=>{})}
    drag=null;clearChoices();sync();
  }
  function draw(){
    if(!image)return;
    const w=image.width,h=image.height,sw=rotation%180?h:w,sh=rotation%180?w:h;
    const scale=Math.min(1,1200/Math.max(sw,sh));canvas.width=Math.max(1,Math.round(sw*scale));canvas.height=Math.max(1,Math.round(sh*scale));
    ctx.save();ctx.translate(canvas.width/2,canvas.height/2);ctx.rotate(rotation*Math.PI/180);
    ctx.drawImage(image,-w*scale/2,-h*scale/2,w*scale,h*scale);ctx.restore();
    if(region){
      const {x,y,w,h}=region;ctx.save();ctx.strokeStyle="#00ad8c";ctx.lineWidth=Math.max(2,canvas.width/250);
      ctx.setLineDash([8,5]);ctx.strokeRect(x*canvas.width,y*canvas.height,w*canvas.width,h*canvas.height);ctx.restore();
    }
  }
  function point(e){
    const r=canvas.getBoundingClientRect();
    return {x:Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),y:Math.max(0,Math.min(1,(e.clientY-r.top)/r.height))};
  }
  canvas.addEventListener("pointerdown",e=>{
    if(!image||busy||loading||e.button!==0)return;
    drag=point(e);canvas.setPointerCapture(e.pointerId);region=null;clearChoices();draw();
  });
  canvas.addEventListener("pointermove",e=>{
    if(!drag)return;const p=point(e);
    region={x:Math.min(p.x,drag.x),y:Math.min(p.y,drag.y),w:Math.abs(p.x-drag.x),h:Math.abs(p.y-drag.y)};draw();
  });
  function finishRegion(){if(!drag)return;drag=null;if(!region||region.w<.02||region.h<.02)region=null;draw();status(region?"เลือกบริเวณเลขแล้ว กดอ่านเลขจากรูป":"อ่านทั้งภาพได้เลย")}
  canvas.addEventListener("pointerup",finishRegion);canvas.addEventListener("pointercancel",finishRegion);
  function renderCrop(){
    const rot=document.createElement("canvas"),w=image.width,h=image.height;
    rot.width=rotation%180?h:w;rot.height=rotation%180?w:h;
    const rc=rot.getContext("2d");rc.fillStyle="#fff";rc.fillRect(0,0,rot.width,rot.height);rc.translate(rot.width/2,rot.height/2);rc.rotate(rotation*Math.PI/180);rc.drawImage(image,-w/2,-h/2);
    const p=region||{x:0,y:0,w:1,h:1};
    const cw=Math.max(1,Math.floor(p.w*rot.width)),ch=Math.max(1,Math.floor(p.h*rot.height));
    const scale=Math.min(2,1800/Math.max(cw,ch));
    const out=document.createElement("canvas");out.width=Math.max(1,Math.round(cw*scale));out.height=Math.max(1,Math.round(ch*scale));
    const oc=out.getContext("2d");oc.fillStyle="#fff";oc.fillRect(0,0,out.width,out.height);oc.filter="grayscale(1) contrast(1.25)";oc.drawImage(rot,Math.floor(p.x*rot.width),Math.floor(p.y*rot.height),cw,ch,0,0,out.width,out.height);
    rot.width=rot.height=1;return out;
  }
  async function selectFile(file){
    if(!file)return;invalidate();image=null;region=null;rotation=0;$("ssPreview").hidden=true;
    if(file.size>15*1024*1024||!file.size||file.type&&!file.type.startsWith("image/")){status("กรุณาเลือกรูปภาพขนาดไม่เกิน 15 MB");return}
    const id=epoch;loading=true;sync();status("กำลังเปิดรูป...");
    const url=URL.createObjectURL(file);
    try{
      const src=new Image();src.src=url;await src.decode();
      if(id!==epoch)return;
      const scale=Math.min(1,2400/Math.max(src.naturalWidth,src.naturalHeight));
      const temp=document.createElement("canvas");temp.width=Math.max(1,Math.round(src.naturalWidth*scale));temp.height=Math.max(1,Math.round(src.naturalHeight*scale));
      temp.getContext("2d").drawImage(src,0,0,temp.width,temp.height);image=temp;
      $("ssPreview").hidden=false;draw();status("เลือกกรอบเฉพาะเลข 6 หลัก แล้วกดอ่านเลขจากรูป");
    }catch(e){if(id===epoch)status("เปิดรูปนี้ไม่ได้ ลอง JPG หรือ PNG หรือกรอกเลขด้วยตนเอง")}
    finally{URL.revokeObjectURL(url);if(id===epoch){loading=false;sync()}}
  }
  function loadOCR(){
    if(root.Tesseract?.createWorker)return Promise.resolve(root.Tesseract);
    if(library)return library;
    library=new Promise((resolve,reject)=>{
      const s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js";s.async=true;s.crossOrigin="anonymous";
      const timer=setTimeout(()=>{s.remove();reject(new Error("OCR load timeout"))},20000);
      s.onload=()=>{clearTimeout(timer);root.Tesseract?.createWorker?resolve(root.Tesseract):reject(new Error("OCR unavailable"))};
      s.onerror=()=>{clearTimeout(timer);s.remove();reject(new Error("OCR network"))};document.head.append(s);
    }).catch(e=>{library=null;throw e});return library;
  }
  async function scan(){
    if(!image||busy||loading)return;
    clearChoices();const id=++epoch;busy=true;sync();$("ssProgress").value=0;status("กำลังโหลดตัวอ่าน (ครั้งแรกอาจใช้เวลา)...");
    let w=null,output=null,timer;
    const check=()=>{if(id!==epoch)throw new Error("cancelled")};
    try{
      const task=async()=>{
        const T=await loadOCR();check();
        w=await T.createWorker("eng",1,{workerPath:"https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/worker.min.js",corePath:"https://cdn.jsdelivr.net/npm/tesseract.js-core@5.1.1",logger:m=>{if(id===epoch&&busy){if(m.status==="recognizing text"){status("กำลังอ่านเลขจากรูป...");$("ssProgress").value=Math.round(m.progress*100)}else status("กำลังเตรียมตัวอ่าน...")}}});
        if(id!==epoch){await w.terminate();w=null;check()}worker=w;
        await w.setParameters({tessedit_char_whitelist:"0123456789",tessedit_pageseg_mode:region?"7":"11"});check();
        output=renderCrop();const r=await w.recognize(output);check();return r.data.text;
      };
      const result=await Promise.race([task(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error("timeout")),90000)})]);check();
      const nums=candidates(result);$("ssCandidates").hidden=!nums.length;
      for(const n of nums){
        const b=document.createElement("button");b.type="button";b.textContent=n;b.addEventListener("click",()=>{$("ssConfirm").value=n;sync();$("ssConfirm").focus()});$("ssChoices").append(b);
      }
      status(nums.length?"พบเลข "+nums.length+" รายการ เลือกและตรวจสอบเลขให้ตรงกับภาพก่อนเพิ่ม":"ไม่พบเลข 6 หลัก ลองเลือกกรอบให้ชัดขึ้นหรือกรอกเลขเอง");
    }catch(e){if(id===epoch){epoch++;busy=false;sync();status("อ่านภาพไม่สำเร็จ ลองอีกครั้งหรือกรอกเลขเอง (ต้องใช้อินเทอร์เน็ตเพื่อโหลด OCR)")}}
    finally{
      clearTimeout(timer);if(w){if(worker===w)worker=null;try{await w.terminate()}catch(e){}}
      if(output)output.width=output.height=1;
      if(id===epoch){busy=false;sync()}
    }
  }
  $("ssCamera").onclick=()=>$("ssCameraFile").click();$("ssGallery").onclick=()=>$("ssGalleryFile").click();
  for(const id of ["ssCameraFile","ssGalleryFile"]){$(id).addEventListener("change",e=>{const f=e.target.files[0];e.target.value="";selectFile(f)})}
  $("ssRotate").onclick=()=>{if(!image||busy)return;rotation=(rotation+90)%360;region=null;clearChoices();draw();status("หมุนรูปแล้ว เลือกกรอบเลขได้เลย")};
  $("ssFull").onclick=()=>{if(!image||busy)return;region=null;clearChoices();draw();status("เลือกอ่านทั้งภาพแล้ว")};
  $("ssClear").onclick=()=>{invalidate();image=null;region=null;rotation=0;canvas.width=canvas.height=1;$("ssPreview").hidden=true;status("ล้างภาพแล้ว")};
  $("ssRead").onclick=scan;
  $("ssConfirm").addEventListener("input",sync);
  $("ssAdd").onclick=()=>{
    if(busy||loading)return;
    const r=appendTicket($("ckIn").value,$("ssConfirm").value);
    if(r.error){status(r.error);return}
    $("ckIn").value=r.value;$("ckIn").dispatchEvent(new Event("input",{bubbles:true}));
    $("ssConfirm").value="";sync();status("เพิ่มเลขแล้ว ✓ ตรวจสอบงวดด้านบนและกดตรวจเลย หรือสแกนใบถัดไป");
  };
  sync();
})(typeof window!=="undefined"?window:globalThis);
