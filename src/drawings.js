/* ===== Малюнки ===== */
const calm=matchMedia("(prefers-reduced-motion:reduce)");
// [колір, вуха, колір вух, мордочка, колір навколо очей]
const SP=[["#9b7fe6","tri","#6d4fc2","#d9ccff"],["#b9783f","round","#7d4a20","#f0cfa2"],["#f6dbe6","long","#ef9db9","#fff"],["#ff9db4","tri","#e0708d","#ffc9d6"],
["#74c455","frog","#74c455","#c6ee9f"],["#f7f3e8","round","#2b2730","#fff","#2b2730"],["#95a5b4","tri","#4c5a68","#e6edf2","#3a4550"],["#c2c6d0","big","#f2a3b5","#eceef3"],["#5cc6d6","bot","#ffc83d","#2b4a55"]];
const FOX=["#f07f35","fox","#8f3a12","#ffe9cd"];
// Малюнки складаються лише з цих сталих, імена гравців сюди не потрапляють
function face(s,nose){
  const [c,ear,ec,mz,ring]=s, S='stroke="#231512" stroke-width="3" stroke-linejoin="round"', two=f=>f+`<g transform="translate(120 0) scale(-1 1)">${f}</g>`;
  const ears={tri:two(`<path d="M20 56 24 12 58 36Z" fill="${c}" ${S}/><path d="M29 42 31 24 46 35Z" fill="${ec}"/>`),
    fox:two(`<path d="M19 56Q17 32 25 18 38 25 48 42Z" fill="${c}" ${S}/><path d="M25 46Q24 34 27 27 34 32 38 42Z" fill="${ec}"/>`),
    round:two(`<circle cx="28" cy="34" r="15" fill="${ec}" ${S}/>`),big:two(`<circle cx="24" cy="34" r="22" fill="${c}" ${S}/><circle cx="24" cy="34" r="12" fill="${ec}"/>`),
    long:two(`<ellipse cx="42" cy="16" rx="11" ry="30" fill="${c}" ${S}/><ellipse cx="42" cy="18" rx="5" ry="20" fill="${ec}"/>`),
    frog:two(`<circle cx="38" cy="36" r="17" fill="${c}" ${S}/>`),bot:`<path d="M60 34V10" ${S}/><circle cx="60" cy="9" r="7" fill="${ec}" ${S}/>`}[ear];
  const y=ear==="frog"?38:60, head=ear==="bot"?`<rect x="18" y="32" width="84" height="70" rx="14" fill="${c}" ${S}/>`:`<ellipse cx="60" cy="68" rx="43" ry="37" fill="${c}" ${S}/>`;
  return `<path d="M60 106 38 96v22ZM60 106l22-10v22Z" fill="#d92f3c" ${S}/>${ears}${head}`+
    (ring?two(`<ellipse cx="42" cy="61" rx="15" ry="13" fill="${ring}"/>`):"")+
    `<ellipse cx="60" cy="83" rx="23" ry="15" fill="${mz}"/>`+
    two(`<circle cx="43" cy="${y}" r="9" fill="#fff" stroke="#231512" stroke-width="2"/>`)+`<circle cx="45" cy="${y}" r="4.5" fill="#231512"/><circle cx="79" cy="${y}" r="4.5" fill="#231512"/>`+
    `<path d="M49 88q11 9 23-1" fill="none" stroke="${ear==="bot"?"#ffc83d":"#231512"}" stroke-width="3" stroke-linecap="round"/>`+
    (nose?`<g class="nose" style="transform:scaleX(.15)"><rect x="60" y="68" width="110" height="12" rx="6" fill="#f2b06b" ${S}/></g>`:`<ellipse cx="60" cy="74" rx="6" ry="4.5" fill="#231512"/>`);
}
function svg(box,html,cls){const d=el("div");d.innerHTML=`<svg viewBox="${box}" aria-hidden="true" class="${cls||""}">${html}</svg>`;return d.firstChild}

const mascot=()=>svg("0 0 260 300",`<g stroke="#231512" stroke-width="4" stroke-linejoin="round"><path d="M30 300q4-92 62-104h66q58 12 62 104Z" fill="#6e1430"/><path d="M96 194 125 268 154 194Z" fill="#fff0cf"/><path d="M96 194 84 236 125 290 166 236 154 194 125 262Z" fill="#8b1b3e"/></g>
<svg x="35" y="58" width="180" height="180" viewBox="0 0 120 120">${face(FOX)}</svg>
<g stroke="#231512" stroke-width="4"><path d="M94 110 89 30q36-12 72 0l-5 80Z" fill="#2b2338"/><path d="M93 94q32 10 64 0l-1 18q-31 10-62 0Z" fill="#d92f3c"/><path d="M74 108q51 17 102 0 6 9-5 14-46 14-92 0-11-5-5-14Z" fill="#2b2338"/></g>
<circle cx="154" cy="148" r="20" fill="#fff3" stroke="#ffc83d" stroke-width="5"/><path d="M172 158q14 34 2 62" fill="none" stroke="#ffc83d" stroke-width="3"/>
<g class="gavel" stroke="#231512" stroke-width="4"><rect x="200" y="164" width="12" height="82" rx="5" fill="#c98544"/><rect x="172" y="146" width="68" height="34" rx="7" fill="#8a4a28"/><path d="M184 146v34M228 146v34" stroke="#ffc83d" stroke-width="6"/><circle cx="206" cy="240" r="15" fill="#f07f35"/></g>`,"mascot");
function crate(cls,loot){
  const S='stroke="#3a1c0e" stroke-width="4"', c=el("div",{class:"crate "+(cls||"")});
  c.append(el("div",{class:"rays"}),el("div",{class:"loot"},loot||""),
    svg("0 0 210 176",`<g ${S}><rect x="12" y="38" width="186" height="136" rx="4" fill="#c98544"/><path d="M12 83H198M12 128H198" /><rect x="12" y="38" width="26" height="136" fill="#a9652f"/><rect x="172" y="38" width="26" height="136" fill="#a9652f"/></g><g fill="#3a1c0e"><circle cx="25" cy="60" r="4"/><circle cx="25" cy="106" r="4"/><circle cx="25" cy="151" r="4"/><circle cx="185" cy="60" r="4"/><circle cx="185" cy="106" r="4"/><circle cx="185" cy="151" r="4"/></g><text x="105" y="132" text-anchor="middle" font-size="76" font-family="Dela Gothic One,Impact" fill="#7c1424">?</text>`),
    svg("0 0 210 176",`<rect x="2" y="14" width="206" height="28" rx="5" fill="#dd9c58" stroke="#3a1c0e" stroke-width="4"/><path d="M60 16v24M150 16v24" stroke="#a9652f" stroke-width="4"/>`,"lid"));
  return c;
}
/* ===== Ефекти ===== */
const fx=$("fx"), cx=fx.getContext("2d"); let bits=[], raf=0, prevT=0;
function burst(kind,n,from){
  if(calm.matches) return;
  fx.width=innerWidth; fx.height=innerHeight;
  const q=from.getBoundingClientRect(), x0=q.left+q.width/2, y0=q.top+q.height/3;
  const cols=kind==="smoke"?["#443b44","#6b5d62","#2c2529"]:["#ffc83d","#ffe28a","#e59b1c","#d92f3c"];
  for(let i=0;i<n;i++){
    const a=Math.random()*Math.PI*2, s=(kind==="smoke"?2:5)+Math.random()*9;
    bits.push({kind,x:x0,y:y0,vx:Math.cos(a)*s,vy:Math.sin(a)*s-(kind==="smoke"?1:6),r:kind==="smoke"?14+Math.random()*26:6+Math.random()*7,t:0,life:60+Math.random()*50,spin:Math.random()*6,c:cols[i%cols.length]});
  }
  if(!raf){prevT=performance.now();raf=requestAnimationFrame(tick)}
}
function tick(now){
  const k=Math.min(6,Math.max(0,(now-prevT)/16.7)); prevT=now;
  cx.clearRect(0,0,fx.width,fx.height);
  bits=bits.filter(b=>(b.t+=k)<b.life);
  for(const b of bits){
    b.x+=b.vx*k;b.y+=b.vy*k; if(b.kind==="smoke"){const f=Math.pow(.94,k);b.vx*=f;b.vy=b.vy*f-.08*k;b.r+=.4*k}else b.vy+=.32*k;
    cx.globalAlpha=Math.min(1,(b.life-b.t)/25)*(b.kind==="smoke"?.55:1); cx.fillStyle=b.c; cx.beginPath();
    cx.ellipse(b.x,b.y,b.kind==="smoke"?b.r:Math.abs(Math.cos(b.spin+b.t*.2))*b.r+1,b.r,0,0,7); cx.fill();
  }
  cx.globalAlpha=1; raf=bits.length?requestAnimationFrame(tick):0;
}
// Штори з'їжджаються, за ними міняється екран (swap), і вони роз'їжджаються вже на новому
let shutting=false, swapAt=0, openAt=0;
function curtain(swap){
  if(calm.matches) return swap();
  clearTimeout(swapAt); clearTimeout(openAt); shutting=true; app.inert=true; bits=[];
  const both=["cl","cr"].map($), quick=both.map(c=>{
    const from=getComputedStyle(c).transform; c.getAnimations().forEach(a=>a.cancel()); c.classList.add("shut");
    return c.animate([{transform:from},{transform:"translateX(0)"}],{duration:430,easing:"cubic-bezier(.5,0,.8,1)",fill:"forwards"});
  });
  swish();
  swapAt=setTimeout(()=>{
    shutting=false; app.inert=false;
    try{swap()}finally{
      scrollTo(0,0);
      both.forEach((c,i)=>{
        quick[i].cancel(); const wide=getComputedStyle(c).transform;
        c.animate([{transform:"translateX(0)"},{transform:"translateX(0)",offset:.2},{transform:wide}],{duration:850,easing:"ease-in-out"});
      });
      setTimeout(()=>{if(!shutting)swish()},170);
      openAt=setTimeout(()=>both.forEach(c=>{c.getAnimations().forEach(a=>a.cancel());c.classList.remove("shut")}),870);
    }
  },470);
}
const pop=n=>{if(!calm.matches)n.animate([{transform:"scale(1.35) rotate(-3deg)"},{transform:"none"}],{duration:260,easing:"ease-out"})};
function knock(){beep(130,.18,"triangle");setTimeout(()=>beep(95,.25,"triangle"),140)}
/* ===== Капелюхи та реакції ===== */
const HS='stroke="#231512" stroke-width="3" stroke-linejoin="round"';
const HATS=["",
`<path d="M42 32 39-10h42l-3 42Z" fill="#2b2338" ${HS}/><path d="M41 16h38l-1 14H42Z" fill="#d92f3c"/><path d="M27 30h66v9H27Z" fill="#2b2338" ${HS}/>`,
`<path d="M34 38 29 4 46 20 60-6 74 20 91 4 86 38Z" fill="#ffc83d" ${HS}/><circle cx="60" cy="27" r="5" fill="#d92f3c"/><circle cx="43" cy="29" r="3.5" fill="#2f8fe0"/><circle cx="77" cy="29" r="3.5" fill="#2f8fe0"/>`,
`<path d="M30 38q0-34 30-34t30 34Z" fill="#2f8fe0" ${HS}/><path d="M54 38h56q-4-13-24-13-22 0-32 13Z" fill="#1d5fa0" ${HS}/><circle cx="60" cy="4" r="4" fill="#ffc83d"/>`,
`<path d="M37 38 60-14 83 38Z" fill="#d92f3c" ${HS}/><path d="M50 9 72 13M43 25 78 27" stroke="#ffc83d" stroke-width="5"/><circle cx="60" cy="-14" r="7" fill="#fff0cf" ${HS}/>`,
`<path d="M37 34q0-38 13-35 10 6 20 0 13-3 13 35Z" fill="#a9652f" ${HS}/><path d="M9 24q14 13 51 12t51-12q-3 22-51 22T9 24Z" fill="#8a4a28" ${HS}/>`,
`<path d="M16 42Q22 0 60-6 98 0 104 42 60 22 16 42Z" fill="#231f33" ${HS}/><circle cx="60" cy="11" r="7" fill="#fff"/><path d="M47 25l26-6M47 19l26 6" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>`,
`<ellipse cx="60" cy="4" rx="29" ry="8" fill="none" stroke="#231512" stroke-width="11"/><ellipse cx="60" cy="4" rx="29" ry="8" fill="none" stroke="#ffd964" stroke-width="6"/>`];
const avatar=(p,nose)=>svg("0 -26 120 146",face(SP[p.av]||SP[0],nose)+`<g transform="translate(0 ${p.av===4?-15:0})">${HATS[p.hat]||""}</g>`);
// Реакція летить у брехуна, а помідор ще й розбивається
function fling(e){
  const q=(document.querySelector(".liar svg")||document.querySelector(".chip.in svg")||document.querySelector(".podium svg")||app).getBoundingClientRect();
  const x=q.left+q.width*(.3+Math.random()*.4), y=Math.min(innerHeight-60,q.top+q.height*(.35+Math.random()*.35)), left=Math.random()<.5;
  const n=el("div",{class:"fling"},REACT[e]); n.style.left=x+"px"; n.style.top=y+"px"; if($("flings").children.length>40) return; $("flings").append(n);
  const land=()=>{
    beep(e===0?110:660,.09,e===0?"sawtooth":"sine");
    if(e===0){n.textContent="";n.classList.add("splat");n.append(svg("0 0 100 100",'<path d="M50 12Q60 26 74 14 72 32 92 32 80 44 94 60 76 60 78 82 62 74 52 94 44 76 24 86 28 66 6 62 20 48 8 32 28 34 26 14 42 26 50 12Z" fill="#d92f3c"/><path d="M40 60v34M66 62v24" stroke="#d92f3c" stroke-width="8" stroke-linecap="round"/><circle cx="42" cy="42" r="5" fill="#ffc83d"/><circle cx="60" cy="52" r="4" fill="#ffc83d"/>'))}
    setTimeout(()=>n.remove(),1300);
  };
  if(calm.matches) return land();
  n.animate([{transform:`translate(${left?-innerWidth*.5:innerWidth*.5}px,${innerHeight*.5}px) rotate(0) scale(1.6)`},{transform:`translate(${left?-120:120}px,-120px) rotate(400deg) scale(1.3)`,offset:.65},{transform:"translate(0,0) rotate(720deg) scale(1)"}],{duration:650,easing:"ease-in"});
  setTimeout(land,650);
}
