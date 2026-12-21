(()=>{
const v=document.getElementById("village"), audio=document.getElementById("audioV"), snd=document.getElementById("snd"), reduce=matchMedia("(prefers-reduced-motion: reduce)");
for(let i=0;i<12;i++){
 const p=document.createElement("i");p.style.cssText="left:"+((i*37)%100)+"%;animation-duration:"+(7+i%6)+"s;animation-delay:-"+(i*2.37)+"s";v.querySelector(".flurry").append(p);
}
function sync(){audio.setAttribute("aria-pressed",String(sound))}
audio.onclick=()=>{snd.click();sync();if(sound)beep(880,.12,.05)};
snd.addEventListener("click",sync);sync();
for(const btn of v.querySelectorAll("[data-greet]")){
 const pet=btn.dataset.greet;let end;
 function blink(ms){clearTimeout(end);v.classList.add(pet);end=setTimeout(()=>v.classList.remove(pet),ms)}
 function idle(){if(!document.hidden&&v.offsetWidth&&!reduce.matches&&!v.dataset.speaking)blink(175);setTimeout(idle,3500+Math.random()*4800)}
 setTimeout(idle,pet==="yuki"?2600:4700);
 btn.addEventListener("click",()=>{blink(950);const f=pet==="yuki"?784:587;beep(f,.13,.04);setTimeout(()=>beep(f*1.25,.18,.04),115)})
}
})();