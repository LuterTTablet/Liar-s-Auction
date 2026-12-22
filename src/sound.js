/* ===== Звук ===== */
// Гучність музики та ефектів окремо, від 0 до 100, запам'ятовується на пристрої
const vol={music:35,fx:70}, before={music:35,fx:70};
(keep.get("la-vol")||"").split(",").forEach((x,i)=>{const n=parseInt(x,10);if(n>=0&&n<=100)vol[i?"fx":"music"]=n});
let fxOut=null, musicOut=null, noise=null;
function wireAudio(ctx){
  audio=ctx; const squash=ctx.createDynamicsCompressor(); squash.connect(ctx.destination);
  fxOut=ctx.createGain(); musicOut=ctx.createGain(); fxOut.connect(squash); musicOut.connect(squash);
  noise=ctx.createBuffer(1,ctx.sampleRate*.2,ctx.sampleRate); const d=noise.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
  setVol();
}
function setVol(){
  if(!audio) return;
  fxOut.gain.value=vol.fx/70; musicOut.gain.setTargetAtTime(document.hidden?0:Math.pow(vol.music/100,1.5)*1.5,audio.currentTime,.05);
}
// Браузер дозволяє звук лише після першого дотику до сторінки
function wakeAudio(){
  if(!audio){if(navigator.userActivation&&!navigator.userActivation.hasBeenActive) return false; try{wireAudio(new AudioContext())}catch(e){return false}}
  if(audio.state!=="running"&&audio.resume) audio.resume().catch(()=>{});
  return true;
}
function tone(out,type,f,t,d,g,f2){
  const o=audio.createOscillator(), a=audio.createGain(); o.type=type; o.frequency.setValueAtTime(f,t); if(f2) o.frequency.exponentialRampToValueAtTime(f2,t+d);
  a.gain.setValueAtTime(.0001,t); a.gain.linearRampToValueAtTime(g,t+.006); a.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(a).connect(out); o.start(t); o.stop(t+d+.02);
}
function hiss(out,kind,f,t,d,g){
  const s=audio.createBufferSource(), q=audio.createBiquadFilter(), a=audio.createGain(); s.buffer=noise; s.loop=true; q.type=kind; q.frequency.value=f; q.Q.value=kind==="bandpass"?2.5:.7;
  a.gain.setValueAtTime(g,t); a.gain.exponentialRampToValueAtTime(.0001,t+d); s.connect(q).connect(a).connect(out); s.start(t); s.stop(t+d);
}
const swish=()=>{if(vol.fx&&wakeAudio())hiss(fxOut,"lowpass",900,audio.currentTime,.42,.16)};
// Кнопки стукають, як маленький молоток: головні нижче, другорядні вище
function tap(b){
  if(!vol.fx||!wakeAudio()) return;
  const t=audio.currentTime, c=b?b.classList:{contains:()=>false};
  if(b&&b.closest("#react")){tone(fxOut,"sine",420,t,.11,.26,980);return}
  if(c.contains("card")){hiss(fxOut,"bandpass",2600,t,.12,.45);tone(fxOut,"triangle",520,t+.03,.1,.16,760);return}
  const low=c.contains("go")||c.contains("start")||c.contains("acts"), f=low?310:c.contains("alt")||c.contains("mark")?620:470;
  tone(fxOut,"triangle",f,t,.1,.3,f*.6); hiss(fxOut,"bandpass",1900,t,.04,.4);
  if(low) tone(fxOut,"triangle",f*1.5,t+.08,.13,.22);
}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("button"); if(b) tap(b)},true);

/* ===== Саундтрек: грається нотами просто в браузері, без файлів ===== */
// Акорди по тактах: [бас, мінор чи мажор із септимою]
const SONG=[[45,"m"],[45,"m"],[50,"m"],[45,"m"],[41,"M"],[40,"7"],[45,"m"],[40,"7"]], CH={m:[0,3,7,10],M:[0,4,7,11],7:[0,4,7,10]};
// Мелодія: на яких вісімках звучить яка нота акорду
const TUNE=[[[0,2],[3,1],[4,2],[6,3]],[[1,2],[2,1],[5,0]],[[0,2],[3,1],[4,2],[7,3]],[[2,0]],[[0,3],[2,2],[3,1],[6,2]],[[0,1],[3,2],[5,3]],[[0,0],[3,2],[6,1]],[[1,3],[2,2],[3,1]]];
const MOOD={peek:{bpm:96,sneak:1},talk:{bpm:100,sneak:1},bid:{bpm:152,rush:1},bank:{bpm:140,rush:1},end:{bpm:126}};
const hz=m=>440*Math.pow(2,(m-69)/12);
let step=0, nextAt=0;
function playStep(t,mood,beat){
  const bar=Math.floor(step/8)%8, e=step%8, [root,q]=SONG[bar], ch=CH[q], loop=Math.floor(step/64), out=musicOut;
  // Контрабас крокує чвертями й наприкінці такту підводить до наступного акорду
  if(e%2===0&&(!mood.sneak||e!==2)){const n=e===6?SONG[(bar+1)%8][0]+(bar%2?1:-1):root+[0,ch[2],12][e/2]; tone(out,"triangle",hz(n),t,beat*.85,.3); tone(out,"sine",hz(n),t,beat*.6,.2)}
  if(e===2||e===6) hiss(out,"bandpass",2300,t,.07,mood.sneak?.3:.24);
  if(!mood.sneak&&(e%2===0||e===3||e===7||mood.rush)) hiss(out,"highpass",7500,t,.045,e%2?.05:.08);
  if(mood.rush&&e%4===0) tone(out,"sine",115,t,.13,.32,46);
  if(!mood.sneak&&(e===3||(e===6&&bar%2))) ch.slice(1).forEach(n=>tone(out,"triangle",hz(root+12+n),t,.14,.05));
  // У тихих фазах мелодія звучить через такт, а кожне друге коло вище на октаву
  if(!mood.sneak||bar%2===0) for(const [s,i] of TUNE[bar]) if(s===e){const f=hz(root+(root<44?36:24)+ch[i]+(loop%2&&!mood.sneak?12:0)); tone(out,"sine",f,t,.55,.13); tone(out,"sine",f*4,t,.12,.025)}
}
function schedule(until){
  while(nextAt<until){
    const mood=MOOD[document.body.dataset.phase]||{bpm:112}, beat=60/mood.bpm;
    playStep(nextAt,mood,beat); nextAt+=beat*(step%2?.36:.64); step++;
  }
}
setInterval(()=>{
  if(!audio||audio.state!=="running"||!vol.music||document.hidden) return;
  if(nextAt<audio.currentTime) nextAt=audio.currentTime+.06;
  schedule(audio.currentTime+.3);
},80);
document.addEventListener("visibilitychange",setVol);
for(const k of ["pointerup","keydown"]) addEventListener(k,()=>{if(vol.music)wakeAudio()});

/* ===== Панель гучності ===== */
const sndBtn=$("mute"), sndBox=$("sound"), sliders={};
function paintSound(){
  sndBtn.textContent=vol.music||vol.fx?"🔊":"🔇"; sndBtn.ariaLabel=sndBtn.title=L("sound");
  for(const [k,s] of Object.entries(sliders)){
    s.range.value=vol[k]; s.num.textContent=vol[k]; s.name.textContent=s.range.ariaLabel=L(k); s.icon.textContent=vol[k]?s.on:"🔇"; s.icon.ariaLabel=L(vol[k]?"mute":"unmute")+": "+L(k);
  }
}
function changeVol(k,n){vol[k]=n; if(n) before[k]=n; keep.set("la-vol",vol.music+","+vol.fx); wakeAudio(); setVol(); paintSound()}
for(const [k,on] of [["music","🎵"],["fx","👆"]]){
  const s=sliders[k]={on,name:el("b"),num:el("span",{class:"num"}),icon:el("button",{type:"button",onclick:()=>changeVol(k,vol[k]?0:before[k])}),
    range:el("input",{type:"range",min:0,max:100,step:5,oninput:e=>changeVol(k,+e.target.value)})};
  if(k==="fx") s.range.onchange=()=>tap(null);
  sndBox.append(el("div",{class:"vol"},s.icon,s.name,s.num,s.range));
}
function openSound(on){
  if(!on&&sndBox.contains(document.activeElement)) sndBtn.focus();
  sndBox.hidden=!on; sndBtn.ariaExpanded=String(on);
}
sndBtn.onclick=()=>openSound(sndBox.hidden);
addEventListener("pointerdown",e=>{if(!sndBox.hidden&&!sndBox.contains(e.target)&&!sndBtn.contains(e.target))openSound(false)});
addEventListener("keydown",e=>{if(e.key==="Escape"&&!sndBox.hidden)openSound(false)});
