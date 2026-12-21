/* Lucky Cat Studio V2.1 — approved reference-based portrait art first;
   progressive WebGL or original artwork only if the portrait cannot load. */
(() => {
  "use strict";
  const URL = "/yuki-yoshi-reference-v21.png";
  const NS = "http://www.w3.org/2000/svg";
  const XLINK = "http://www.w3.org/1999/xlink";
  const portrait = new Image();
  let installed = false;
  function install(){
    if(installed || portrait.naturalWidth !== 1536 || portrait.naturalHeight !== 1024) return;
    installed = true;
    document.querySelectorAll(".painted-cat").forEach((cat, index) => {
      const crop = cat.querySelector("svg.painted-crop");
      if (!crop) return;
      const yoshi = cat.classList.contains("yoshi");
      const layer = document.createElementNS(NS, "g");
      layer.setAttribute("class", "lnc-portrait-layer");
      const image = document.createElementNS(NS, "image");
      image.setAttribute("href", URL);
      image.setAttributeNS(XLINK, "xlink:href", URL);
      image.setAttribute("x", "0"); image.setAttribute("y", "0");
      image.setAttribute("width", "1536"); image.setAttribute("height", "1024");
      image.setAttribute("preserveAspectRatio", "none");
      const defs = document.createElementNS(NS, "defs");
      const clip = document.createElementNS(NS, "clipPath");
      const id = "lnc-v21-portrait-" + index;
      clip.setAttribute("id", id);
      clip.setAttribute("clipPathUnits", "userSpaceOnUse");
      const bounds = document.createElementNS(NS, "rect");
      bounds.setAttribute("x", yoshi ? "768" : "64"); bounds.setAttribute("y", "0");
      bounds.setAttribute("width", yoshi ? "768" : "704"); bounds.setAttribute("height", "1024");
      clip.appendChild(bounds); defs.appendChild(clip);
      image.setAttribute("clip-path", "url(#" + id + ")");
      layer.appendChild(image);
      crop.replaceChildren(defs,layer);
      crop.setAttribute("viewBox", yoshi ? "768 0 768 1024" : "64 0 704 1024");
      crop.setAttribute("preserveAspectRatio", "xMidYMid meet");
      crop.setAttribute("overflow", "hidden");
      cat.classList.add("lnc-portrait");
    });
    document.documentElement.classList.add("lnc-reference-ready");
  }
  function fallback(){
    if(installed) return;
    /* LEKNAMCHOK: self-contained WebGL toy mascots. Existing animated artwork is the fallback. */
(() => {
"use strict";
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const hosts=Array.from(document.querySelectorAll(".home-welcome-art,.dstage,.shrine,.heaven"));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const color=h=>[parseInt(h.slice(0,2),16)/255,parseInt(h.slice(2,4),16)/255,parseInt(h.slice(4,6),16)/255];
const VERT=`
attribute vec3 aPos;attribute vec3 aNorm;
uniform vec3 uCenter,uSize;uniform mat3 uRot,uRoot;uniform vec3 uMove;uniform vec2 uProj;
varying vec3 vN,vP,vLocal;
void main(){vec3 p=uRoot*(uRot*(aPos*uSize)+uCenter)+uMove;
 vN=normalize(uRoot*uRot*(aNorm/uSize));vP=p;vLocal=aPos;
 gl_Position=vec4(p.x*uProj.x,p.y*uProj.y,-p.z*.12,1.0);}
`;
const FRAG=`
precision mediump float;
uniform vec3 uColor;uniform float uGloss;varying vec3 vN,vP,vLocal;
void main(){vec3 n=normalize(vN);vec3 key=normalize(vec3(-.55,.85,1.2));vec3 fill=normalize(vec3(.8,.2,.2));
 float diffuse=max(0.,dot(n,key));float secondary=max(0.,dot(n,fill));float rim=pow(1.-max(0.,n.z),2.5);
 vec3 halfV=normalize(key+vec3(0.,0.,1.));float spec=pow(max(0.,dot(n,halfV)),mix(16.,64.,uGloss))*(.18+.52*uGloss);
 vec3 col=uColor*(.48+.64*diffuse+.17*secondary)+vec3(.11,.055,.13)*rim+vec3(1.,.92,.74)*spec;
 col+=vec3(.025,.014,.04)*sin(vLocal.x*113.)*sin(vLocal.y*137.)*(1.-uGloss);
 gl_FragColor=vec4(clamp(col,0.,1.),1.);}
`;
function mat(rx=0,ry=0,rz=0){
 const a=Math.cos(rx),b=Math.sin(rx),c=Math.cos(ry),d=Math.sin(ry),e=Math.cos(rz),f=Math.sin(rz);
 // Rz Ry Rx in column-major
 return [e*c,f*c,-d,e*d*b-f*a,f*d*b+e*a,c*b,e*d*a+f*b,f*d*a-e*b,c*a];
}
function geometry(ear=false){
 const p=[],n=[],idx=[],W=32,H=24;
 for(let j=0;j<=H;j++){const phi=Math.PI*j/H;let y=Math.cos(phi),r=Math.sin(phi);
 for(let i=0;i<=W;i++){const theta=2*Math.PI*i/W,x=Math.cos(theta)*r,z=Math.sin(theta)*r;
 const taper=ear?(.82-.37*y):1;p.push(x*taper,y,z*(ear?.62:1));n.push(x,y,z);
 }}
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const a=j*(W+1)+i,b=a+W+1;idx.push(a,b,a+1,b,b+1,a+1)}
 return {p:new Float32Array(p),n:new Float32Array(n),idx:new Uint16Array(idx)};
}
function compile(gl,type,source){const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh}
function setup(canvas){
 const gl=canvas.getContext("webgl",{alpha:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:false});
 if(!gl)throw Error("WebGL not available");
 const pr=gl.createProgram();gl.attachShader(pr,compile(gl,gl.VERTEX_SHADER,VERT));gl.attachShader(pr,compile(gl,gl.FRAGMENT_SHADER,FRAG));gl.linkProgram(pr);
 if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);
 const attr=["aPos","aNorm"].map(k=>gl.getAttribLocation(pr,k));const u={};["uCenter","uSize","uRot","uRoot","uMove","uProj","uColor","uGloss"].forEach(k=>u[k]=gl.getUniformLocation(pr,k));
 const meshes=[false,true].map(ear=>{const g=geometry(ear),buffers=[g.p,g.n].map(a=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);return b});const index=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,g.idx,gl.STATIC_DRAW);return {buffers,index,count:g.idx.length}});
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,0);gl.clearDepth(1);
 function draw(o){const m=meshes[o.mesh||0];gl.uniform3fv(u.uCenter,o.p);gl.uniform3fv(u.uSize,o.s);gl.uniformMatrix3fv(u.uRot,false,o.r||mat());gl.uniform3fv(u.uColor,o.c);gl.uniform1f(u.uGloss,o.g||0);
 m.buffers.forEach((b,i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(attr[i]);gl.vertexAttribPointer(attr[i],3,gl.FLOAT,false,0,0)});
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.index);gl.drawElements(gl.TRIANGLES,m.count,gl.UNSIGNED_SHORT,0)}
 return {gl,u,draw};
}
function mascot(type){
 const y=type==="yuki",fur=color(y?"f6e3c9":"a5a2aa"),light=color(y?"fff3df":"dedbdc"),dark=color(y?"c9ae95":"656272"),stripe=color(y?"d3bb9d":"58566a"),pink=color("d999a6"),nose=color(y?"5c4852":"9c5868"),black=color("201c32"),eye=color(y?"68c8ed":"e0b85d"),white=color("fff9ee"),scarf=color(y?"ad5d78":"6989b5"),gold=color("e5b75d");
 const parts=[],tail=[];
 function add(p,s,c,r=mat(),g=.18,mesh=0,tag=""){parts.push({p,s,c,r,g,mesh,tag})}
 function seg(a,b,w,c,tag=""){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],length=Math.hypot(dx,dy,dz);const rot=mat(Math.asin(clamp(dz/length,-1,1)),0,-Math.atan2(dx,dy));add(a.map((v,i)=>(v+b[i])/2),[w,length*.58,w],c,rot,.15,0,tag)}
 // swept, rounded tail; segments overlap for a soft sculpted silhouette
 let prev=[.52,-.75,-.30];
 for(let i=1;i<=16;i++){const q=i/16,pt=[.55+.64*Math.sin(q*2.28),-.75+q*1.51,-.38-.15*Math.sin(q*2.7)];const len=parts.length;seg(prev,pt,.13-.04*q,i%5===0?stripe:fur,"tail");tail.push(parts[len]);prev=pt}
 add([0,-.53,0],[.61,.74,.45],fur);add([0,-.53,.36],[.43,.55,.135],light);
 // rounded thighs, feet and tiny front paws
 for(const x of [-1,1]){
 add([x*.43,-.91,.13],[.32,.36,.31],fur,mat(0,0,x*-.10));
 add([x*.28,-1.12,.39],[.26,.17,.28],light,mat(0,x*.18,0));
 add([x*.46,-.46,.34],[.20,.39,.20],fur,mat(.24,0,x*-.18),.25,0,"arm"+x);
 add([x*.39,-.67,.48],[.17,.19,.18],light,mat(),.25,0,"paw"+x);
 for(let a=-1;a<=1;a++)add([x*.28+a*.075,-1.115,.633],[.009,.039,.012],dark,mat(),.15)
 }
 // scarf wrapped around neck and tiny golden charm
 add([0,.02,.05],[.62,.17,.44],scarf,mat(0,0,-.035),.37);
 add([.22,-.18,.42],[.19,.31,.085],scarf,mat(0,0,.36),.32);
 add([0,-.19,.46],[.135,.135,.062],gold,mat(),.80);
 add([0,-.19,.514],[.067,.067,.014],color("c6893c"),mat(),.65);
 // head, upright rounded ears (outer & soft pink inner)
 add([0,.59,.04],[.84,.72,.64],fur,mat(),.23,0,"head");
 for(const x of [-1,1]){
 const rot=mat(0,0,-x*.30);
 add([x*.55,1.12,-.015],[.37,.48,.37],fur,rot,.15,1,"head");
 add([x*.55,1.13,.155],[.245,.34,.20],pink,rot,.13,1,"head");
 }
 add([0,.23,.53],[.44,.26,.18],light,mat(),.22,0,"head");
 for(const x of [-1,1]){
 add([x*.232,.37,.55],[.30,.26,.18],light,mat(0,x*.1,0),.25,0,"head");
 // jewel-like eyes with cobalt/gold irises and layered glints
 const e=[x*.355,.65,.57],rot=mat(.03,x*.17,x*-.10);
 add(e,[.256,.286,.13],dark,rot,.3,0,"eye");
 add([e[0],e[1]+.004,e[2]+.066],[.227,.252,.123],black,rot,.75,0,"eye");
 add([e[0],e[1]-.006,e[2]+.139],[.176,.197,.058],eye,rot,.85,0,"iris");
 add([e[0]+x*.007,e[1]+.009,e[2]+.183],[.102,.155,.038],black,rot,.92,0,"iris");
 add([e[0]-.065,e[1]+.090,e[2]+.218],[.064,.066,.023],white,rot,.9,0,"iris");
 add([e[0]+.075,e[1]-.055,e[2]+.205],[.024,.026,.012],white,rot,.8,0,"iris");
 // rosy cheeks, fine round-tipped whiskers
 add([x*.60,.36,.475],[.139,.066,.055],color(y?"e4a1a6":"c98c9b"),mat(0,x*.2,0),.15,0,"head");
 for(let i=0;i<3;i++)seg([x*.50,.37-i*.055,.608],[x*(.91+i*.015),.42-i*.13,.60],.009,dark,"head");
 }
 // expressive split muzzle and little dark nose spot for Yuki
 add([0,.39,.722],[.101,.065,.047],nose,mat(.1,0,0),.63,0,"head");
 if(y)add([.053,.476,.688],[.05,.038,.025],black,mat(),.22,0,"head");
 seg([0,.36,.720],[0,.28,.718],.013,nose,"head");
 seg([0,.28,.718],[-.093,.252,.697],.012,nose,"head");seg([0,.28,.718],[.093,.252,.697],.012,nose,"head");
 // silver tabby forehead, cheeks; cream Yuki has subtle point shading
 if(!y){
 for(let i=-1;i<=1;i++){add([i*.20,.99-Math.abs(i)*.035,.53],[.057,.14,.035],stripe,mat(0,0,i*-.36),.1,0,"head")}
 for(const x of [-1,1])for(let i=0;i<2;i++)add([x*(.69-i*.03),.55-i*.14,.38+i*.025],[.12,.038,.048],stripe,mat(0,x*.40,x*-.28),.1,0,"head");
 }else{for(const x of [-1,1])add([x*.55,1.27,.06],[.12,.17,.07],dark,mat(0,0,-x*.31),.12,1,"head")}
 return {parts,fur,tail};
}
const models={yuki:mascot("yuki"),yoshi:mascot("yoshi")};
const states=[];let active=true,raf=0,then=0;
function mount(host){
 const svg=host.querySelector("svg.cat-art");if(!svg)return;
 const cats=Array.from(svg.querySelectorAll(".painted-cat")).map(el=>({el,ref:el.querySelector("svg.painted-crop")||el,type:el.classList.contains("yoshi")?"yoshi":"yuki"}));
 if(!cats.length)return;
 const canvas=document.createElement("canvas");canvas.className="lnc3d-canvas";canvas.setAttribute("aria-hidden","true");host.appendChild(canvas);let engine;
 try{engine=setup(canvas)}catch(e){canvas.remove();return}
 const state={host,svg,cats,canvas,engine,px:0,py:0,hover:false,ready:false};
 canvas.addEventListener("webglcontextlost",e=>{e.preventDefault();state.ready=false;state.lost=true;host.classList.remove("lnc3d-active");canvas.style.display="none"});
 host.addEventListener("pointermove",e=>{const r=host.getBoundingClientRect();state.px=clamp((e.clientX-r.left)/r.width*2-1,-1,1);state.py=clamp((e.clientY-r.top)/r.height*2-1,-1,1);state.hover=true});
 host.addEventListener("pointerleave",()=>{state.hover=false;state.px=0;state.py=0});states.push(state);
}
function render(s,time){
 if(s.lost||!s.host.getClientRects().length)return;
 const sr=s.svg.getBoundingClientRect(),hr=s.host.getBoundingClientRect();if(sr.width<8||sr.height<8||sr.bottom<0||sr.top>innerHeight+120)return;
 const {canvas,engine}=s,{gl,u,draw}=engine,ratio=Math.min(devicePixelRatio||1,1.8);
 const w=Math.max(2,Math.round(sr.width*ratio)),h=Math.max(2,Math.round(sr.height*ratio));
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 canvas.style.left=(sr.left-hr.left-s.host.clientLeft)+"px";canvas.style.top=(sr.top-hr.top-s.host.clientTop)+"px";canvas.style.width=sr.width+"px";canvas.style.height=sr.height+"px";
 gl.viewport(0,0,w,h);gl.disable(gl.SCISSOR_TEST);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 const classes=s.host.classList,still=reduced.matches;
 for(let i=0;i<s.cats.length;i++){
 const cat=s.cats[i],r=cat.ref.getBoundingClientRect();if(r.width<2||r.height<2)continue;
 // use an expanded portrait viewport to fit sculpted ears and tail
 const cx=(r.left+r.width/2-sr.left)*ratio,cy=(sr.bottom-r.top-r.height/2)*ratio;
 const vw=r.width*1.19*ratio,vh=r.height*1.12*ratio;
 gl.viewport(Math.round(cx-vw/2),Math.round(cy-vh/2),Math.round(vw),Math.round(vh));
 const model=models[cat.type],phase=i*1.7+(cat.type==="yoshi"?1.1:0),t=time/1000;
 const bob=still?0:Math.sin(t*2.1+phase)*.035;
 const greet=s.host.dataset.bouncing===cat.type,cheer=greet||classes.contains("happy")||classes.contains("bless")||classes.contains("open");
 const shake=classes.contains("shaking"),bow=classes.contains("closed")||classes.contains("yclosed"),thinking=classes.contains("thinkY")||classes.contains("lookS");
 const yaw=still?0:(s.px*.15+Math.sin(t*.85+phase)*.10+(shake?Math.sin(t*18)*.18:0));
 const roll=still?0:(Math.sin(t*1.4+phase)*.04+(cheer?Math.sin(t*14)*.09:0));
 const pitch=still?0:(bow?.19:thinking?.10:s.py*.045);
 const hop=still?0:(cheer?Math.abs(Math.sin(t*8))*0.16:0);
 const blinkPhase=(t+phase)%5.2,blink=bow?0.09:still?1:blinkPhase>4.96?Math.max(.06,Math.abs((blinkPhase-5.08)/.12)):1;
 gl.uniform2fv(u.uProj,[2/(3.25*vw/vh),2/3.25]);gl.uniformMatrix3fv(u.uRoot,false,mat(pitch,yaw,roll));gl.uniform3fv(u.uMove,[0,bob+hop-.05,0]);
 for(const obj of model.parts){
 let o=obj;
 if(obj.tag==="eye"||obj.tag==="iris"){
 if(blink<.19&&obj.tag==="iris")continue;
 if(blink<.99)o={...o,s:[o.s[0],o.s[1]*blink,o.s[2]]};
 }
 if(obj.tag==="tail"&&!still){o={...o,p:[o.p[0]+Math.sin(t*2.4+o.p[1]*1.2)*.06,o.p[1],o.p[2]]}}
 if((obj.tag==="arm1"||obj.tag==="paw1")&&(greet||shake||classes.contains("reach"))&&!still){let a=Math.sin(t*10)*.13;o={...o,p:[o.p[0]+.04,o.p[1]+.13+a,o.p[2]+.06],r:mat(-.4,0,-.22+a)}}
 draw(o);
 }
 }
 if(!s.ready){s.ready=true;s.host.classList.add("lnc3d-active")}
}
function loop(now){if(!active)return;raf=requestAnimationFrame(loop);if(now-then<32)return;then=now;for(const s of states){try{render(s,now)}catch(e){s.host.classList.remove("lnc3d-active");s.canvas.style.display="none";s.lost=true}}}
function visibility(){active=!document.hidden;if(active&&!raf)raf=requestAnimationFrame(loop);else if(!active&&raf){cancelAnimationFrame(raf);raf=0}}
try{hosts.forEach(mount);if(states.length){document.addEventListener("visibilitychange",visibility);raf=requestAnimationFrame(loop)}}catch(e){for(const s of states){s.host.classList.remove("lnc3d-active");s.canvas.remove()}}
})();

  }
  portrait.onload = () => {
    if (portrait.naturalWidth === 1536 && portrait.naturalHeight === 1024) install();
    else fallback();
  };
  portrait.onerror = fallback;
  portrait.src = URL;
  if(portrait.complete && portrait.naturalWidth) portrait.onload();
})();


/* V2.3 pose animation director: measured foot anchors, stable scale, independent crossfading frames. */
(() => {
  "use strict";
  const ASSET="/yuki-yoshi-poses-v22.png",NS="http://www.w3.org/2000/svg",XLINK="http://www.w3.org/1999/xlink";
  const reduce=matchMedia("(prefers-reduced-motion: reduce)");
  const rows={wave:0,curious:1,bow:2,cheer:0,shake:0,sleep:2};
  const state=new Map();
  let installed=false;
  const atlas=new Image();
  const svgEl=(name,attrs={})=>{const e=document.createElementNS(NS,name);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));return e};
  function ready(){
    if(installed || !document.documentElement.classList.contains("lnc-reference-ready") || atlas.naturalWidth!==1024 || atlas.naturalHeight!==1536)return;
    installed=true;
    document.querySelectorAll(".lnc-portrait").forEach((cat,i)=>{
      const crop=cat.querySelector("svg.painted-crop");if(!crop)return;
      const base=crop.querySelector(".lnc-portrait-layer");if(!base)return;
      const yoshi=cat.classList.contains("yoshi");
      // Foot centers and bottom edges were measured against the alpha mask of each approved sprite.
      // A shared physical scale preserves the lower body, naturally shorter head when bowing.
      const config=yoshi
        ? {target:[1058,999],scale:1.90,source:[[740,509],[764,1020],[759.5,1522]],col:512}
        : {target:[422,1001],scale:1.87,source:[[253,509],[279,1020],[275.5,1522]],col:0};
      const layers=config.source.map(([sx,sy],row)=>{
        const layer=svgEl("g",{class:"lnc-pose-layer","data-pose-row":row});
        const id="lnc-pose-clip-"+i+"-"+row;
        const defs=svgEl("defs"), clip=svgEl("clipPath",{id,clipPathUnits:"userSpaceOnUse"});
        clip.append(svgEl("rect",{x:config.col,y:row*512,width:512,height:512}));defs.append(clip);
        const align=svgEl("g",{transform:"translate("+config.target[0]+" "+config.target[1]+") scale("+config.scale+") translate("+(-sx)+" "+(-sy)+")"});
        const image=svgEl("image",{href:ASSET,x:0,y:0,width:1024,height:1536,"clip-path":"url(#"+id+")"});
        image.setAttributeNS(XLINK,"xlink:href",ASSET);
        align.append(image);layer.append(defs,align);crop.append(layer);return layer;
      });
      state.set(cat,{cat,crop,base,layers,timer:0,priority:0,kind:"idle",host:cat.closest(".home-welcome-art,.dstage,.shrine,.heaven")});
    });
    document.documentElement.classList.add("lnc-poses-ready","lnc-smooth-ready");
    const hosts=new Set([...state.values()].map(s=>s.host).filter(Boolean));
    const observer=new MutationObserver(records=>{for(const {target} of records)react(target)});
    for(const host of hosts)observer.observe(host,{attributes:true,attributeFilter:["class","data-bouncing"]});
    const home=document.querySelector(".home-welcome-art");
    if(home)for(const btn of home.querySelectorAll("[data-greet]")){
      const type=btn.dataset.greet;
      const sprite=()=>[...state.values()].find(s=>s.host===home&&s.cat.classList.contains(type));
      btn.addEventListener("click",()=>play(sprite(),"wave",1750,3));
      btn.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse"&&!reduce.matches)play(sprite(),"curious",1150,1)});
    }
    // Alternating idle personality, only on the visible homepage; no timers affect application logic.
    let next=0;
    setInterval(()=>{
      if(document.hidden||reduce.matches)return;
      const choices=[...state.values()].filter(s=>s.host!==home&&visible(s)&&s.priority===0&&!s.host.matches(".happy,.thinkY,.lookS,.dreaming,.closed,.reach,.hold,.open,.shaking,.yclosed,.bless")&&s.host.getBoundingClientRect().bottom>0&&s.host.getBoundingClientRect().top<innerHeight);
      if(!choices.length)return;
      const s=choices[next++%choices.length];if(s.priority===0){const kind=["curious","wave","curious","sleep"][next%4];play(s,kind,kind==="sleep"?1800:1500,1);}
    },7800);
  }
  function visible(s){return !!s?.host?.getClientRects().length}
  function reset(s){
    clearTimeout(s.timer);s.priority=0;s.kind="idle";s.cat.removeAttribute("data-lnc-motion");s.layers.forEach(layer=>layer.classList.remove("is-current"));
  }
  function play(s,kind,duration,priority=2){
    if(!s||!visible(s)||!(kind in rows)||priority<s.priority)return;
    if(reduce.matches && priority===1)return;
    clearTimeout(s.timer);
    const row=rows[kind];
    // Each pose has a fixed layer, so a different pose can fade out without suddenly jumping frames.
    s.layers.forEach((layer,i)=>layer.classList.toggle("is-current",i===row));
    s.kind=kind;s.priority=priority;s.cat.dataset.lncMotion=kind;
    s.timer=setTimeout(()=>reset(s),reduce.matches?800:duration);
  }
  function react(host){
    const list=[...state.values()].filter(s=>s.host===host&&visible(s));if(!list.length)return;
    if(host.classList.contains("home-welcome-art")){
      const g=host.dataset.bouncing;if(g)list.filter(s=>s.cat.classList.contains(g)).forEach(s=>play(s,"wave",1750,3));
      return;
    }
    let kind=null,duration=1350;
    if(host.classList.contains("dstage")){
      if(host.classList.contains("happy")){kind="cheer";duration=1650}
      else if(host.classList.contains("thinkY")||host.classList.contains("lookS")){kind="curious";duration=1600}
      else if(host.classList.contains("dreaming")){kind="sleep";duration=1100}
    }else if(host.classList.contains("shrine")){
      if(host.classList.contains("closed"))kind="bow";
      else if(host.classList.contains("reach")||host.classList.contains("hold"))kind="wave";
      else if(host.classList.contains("open")){kind="cheer";duration=1650}
    }else if(host.classList.contains("heaven")){
      if(host.classList.contains("shaking")){kind="shake";duration=1900}
      else if(host.classList.contains("yclosed"))kind="bow";
      else if(host.classList.contains("bless")){kind="cheer";duration=1750}
    }
    if(kind)list.forEach(s=>play(s,kind,duration,2));
  }
  atlas.onload=ready;
  atlas.src=ASSET;
  if(atlas.complete&&atlas.naturalWidth)ready();
  const watch=new MutationObserver(()=>{ready();if(installed)watch.disconnect()});
  watch.observe(document.documentElement,{attributes:true,attributeFilter:["class"]});
})();
