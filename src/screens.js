/* ===== Екран ===== */
let errKey="", draft={r:-1,text:"",truth:null};
// Мову кожен обирає собі: по мережі йдуть лише номери предметів і ключі, а не готовий текст
const globe=$("lang"), langBox=$("langs");
Object.entries(LANGS).forEach(([v,n])=>{const b=btn(n,()=>setLang(v));b.dataset.l=v;b.lang=v;langBox.append(b)});
function openLangs(on){
  langBox.hidden=!on; globe.ariaExpanded=String(on);
  if(on) langBox.querySelector("[aria-pressed=true]").focus();
}
globe.onclick=()=>openLangs(langBox.hidden);
addEventListener("pointerdown",e=>{if(!langBox.hidden&&!langBox.contains(e.target)&&!globe.contains(e.target))openLangs(false)});
addEventListener("keydown",e=>{if(e.key==="Escape"&&!langBox.hidden){openLangs(false);globe.focus()}});
function labels(){
  document.documentElement.lang=LANG==="zh"?"zh-CN":LANG; document.title=L("title");
  if(LANG==="zh"&&!$("zhfont")) document.head.append(el("link",{id:"zhfont",rel:"stylesheet",href:"https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;900&display=swap"}));
  langBox.querySelectorAll("button").forEach(b=>b.ariaPressed=String(b.dataset.l===LANG)); globe.ariaLabel=globe.title=L("lang"); paintSound(); helpBtn.ariaLabel=helpBtn.title=L("rules");
  $("back").lastChild.textContent=L("menu"); $("back").ariaLabel=$("back").title=L("toMenu");
  const i=$("chat").querySelector("input"); i.placeholder=L("chatPh"); i.ariaLabel=chatBtn.ariaLabel=L("chatLabel"); quickBtn.ariaLabel=quickBtn.title=L("quick"); $("chat").querySelector("form button").ariaLabel=L("send");
  if(netKey) net(netKey);
}
function setLang(v){
  openLangs(false); globe.focus(); if(v===LANG) return;
  LANG=v; try{localStorage.setItem("la-lang",LANG)}catch(e){}
  labels();
  if(shutting) key=""; else if(V){key="";V.left=Math.max(0,deadline-performance.now());render(V)} else if(!netKey) home(errKey);
}
const isWatch=c=>c.length===6&&Object.hasOwn(BROKERS,c[0]);
// Читає ключ і код кімнати з посилання та прибирає їх з адресного рядка, щоб не засвітити на стрімі
async function enter(){
  const q=new URLSearchParams(location.hash.slice(1)), k=(q.get("k")||"").toUpperCase();
  asked=(q.get("r")||"").toUpperCase().slice(0,6)||asked;
  if(location.hash) try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}
  if(!await unlock(k)&&!KEY) await unlock(keep.get("la-key"));
  if(asked) room=asked;
  home(k&&!KEY?"eKey":"");
}
addEventListener("hashchange",()=>{if(!V&&!netKey&&location.hash.length>1)enter()});
function locked(err){
  errKey=err||"";
  const msg=el("p",{class:"bad",role:"alert"},err?L(err):"");
  const box=el("input",{class:"field",placeholder:L("lockPh"),ariaLabel:L("lockPh"),autocomplete:"off",value:isWatch(asked)?asked:"",onkeydown:e=>{if(e.key==="Enter")go()}});
  const go=async()=>{
    const s=box.value.trim(), q=new URLSearchParams(s.split("#")[1]||""), code=(q.get("r")||s).toUpperCase(), k=(q.get("k")||s).toUpperCase();
    if(await unlock(k)){if(q.get("r"))room=asked=code;return curtain(()=>home())}
    if(isWatch(code)){app.querySelectorAll("button").forEach(b=>b.disabled=true);return joinRoom(code)}
    errKey="eKey";msg.textContent=L("eKey");box.focus();
  };
  $("chat").hidden=true; topBar.replaceChildren(); clearInterval(clock); document.body.dataset.phase="home";
  app.replaceChildren(el("div",{class:"hero"},mascot(),el("div",{},el("h1",{},L("title")),el("p",{},L("lockD")),el("div",{class:"row"},box,btn(L("lockGo"),go)),msg)));
}
// Вихід питає підтвердження лише тоді, коли є що втратити
const backBtn=$("back");
backBtn.onclick=()=>{
  if(!V||!leave||shutting) return;
  const others=V.me===0&&V.p.filter(p=>!p.bot&&p.on).length>1, busy=V.me>=0&&!["lobby","end"].includes(V.phase);
  if(!others&&!busy) return leave();
  const d=el("dialog",{class:"look"},el("p",{class:"asktext"},L(V.me===0?"leaveHost":"leaveGame")),el("div",{class:"row"},btn(L("leave"),()=>{d.close();if(leave)leave()}),btn(L("cancel"),()=>d.close(),"alt")));
  d.onclose=()=>d.remove(); document.body.append(d); d.showModal();
};
function home(err){
  const ph=document.body.dataset.phase; document.body.classList.remove("spin"); clearInterval(clock); update=null; backBtn.hidden=true;
  if(ph&&ph!=="home"){
    document.querySelectorAll("dialog").forEach(d=>d.close()); openChat(false);
    return curtain(()=>{document.body.dataset.phase="home";$("log").replaceChildren();home(err)});
  }
  if(!KEY) return locked(err);
  errKey=err||"";
  const name=el("input",{class:"field",maxLength:14,placeholder:L("name"),ariaLabel:L("name"),value:myName,oninput:e=>myName=e.target.value});
  const code=el("input",{class:"field",maxLength:6,placeholder:L("code"),ariaLabel:L("code"),value:room,autocomplete:"off",oninput:e=>room=e.target.value});
  const msg=el("p",{class:"bad",role:"alert"},err?L(err):"");
  const say=k=>{errKey=k;msg.textContent=L(k)};
  const go=f=>{
    myName=name.value.trim(); if(!myName){say("eName");return name.focus()}
    if(typeof Peer==="undefined") return say("eLib");
    f();
  };
  const busy=()=>app.querySelectorAll("button").forEach(b=>b.disabled=true);
  const join=()=>go(()=>{const c=code.value.trim().toUpperCase();if(c.length!==5&&!isWatch(c)){say("eCode");return code.focus()}busy();joinRoom(c)});
  code.onkeydown=e=>{if(e.key==="Enter")join()};
  $("chat").hidden=true; topBar.replaceChildren(); clearInterval(clock); document.body.dataset.phase="home";
  app.replaceChildren(el("div",{class:"hero"},mascot(),el("div",{},el("h1",{},L("title")),
    el("ol",{class:"rules"},el("li",{},L("r1")),el("li",{},L("r2")),el("li",{},L("r3"))),
    name,el("div",{class:"row"},btn(L("create"),()=>go(()=>{busy();hostRoom()}))),
    el("div",{class:"row"},code,btn(L("join"),join,"alt")),msg,el("div",{class:"row"},btn("⚡ "+L("quick"),quickSettings,"alt small")))));
}
// Екран будується раз на фазу, далі лише оновлюється: інакше кліки губилися б посеред торгів
let raise=null;
// На ці екрани переходимо через штору: стара сцена ховається, нова з'являється вже за нею
function render(v){
  v.at=performance.now(); V=v; if(shutting) return;
  if(document.body.dataset.phase!==v.phase&&["lobby","peek","bank","end"].includes(v.phase)) return curtain(()=>{if(V)show(V)});
  show(v);
}
const goal=t=>L("tk_"+t.k)+(TASKS[t.k]>1?` ${t.n}/${TASKS[t.k]}`:"");
const shelf=p=>{const k=Object.keys(KINDS).filter(k=>p.sh[k]); return k.length?[el("span",{class:"shelf",title:L("shelf",k.map(x=>L("k_"+x)+" "+p.sh[x]+"/3").join(", "))},k.map(x=>KINDS[x].repeat(p.sh[x])).join(""))]:[]};
// Завдання можна розмити, щоб не засвітити на стрімі
let taskHidden=false;
function show(v){
  deadline=v.at+v.left; $("chat").hidden=false; backBtn.hidden=false; openLangs(false); document.body.dataset.phase=v.phase;
  $("chat").querySelector("form").hidden=quickBtn.hidden=v.me<0; if(v.me<0)openQuick(false);
  v.p.forEach(p=>{if(p.bot)p.name=L("bot")});
  const kept=topBar.querySelector(".players"), slid=kept?kept.scrollLeft:0; topBar.replaceChildren();
  if(v.phase!=="lobby"&&v.phase!=="end"){
    const info=el("div",{class:"info-r"},el("span",{class:"chip plain"},L("round",v.round+1,v.total))), list=el("div",{class:"players"});
    if(v.ev) info.append(el("span",{class:"chip plain evc",title:L(v.ev+"D")},EV[v.ev]+" "+L(v.ev)));
    v.p.forEach((p,i)=>list.append(el("span",{class:"chip"+(i===v.insider?" in":"")+(i===v.me?" me":"")+(p.on?"":" off")},avatar(p),el("span",{class:"nm"},p.name+(i===v.me?" "+L("you"):"")),el("b",{},String(p.money)),...shelf(p))));
    if(v.fans) info.append(el("span",{class:"chip plain"},"👁 "+v.fans));
    topBar.append(info,list);
    if(v.task) topBar.append(el("button",{type:"button",class:"mission"+(taskHidden?" off":""),title:L("taskHide"),onclick:e=>{taskHidden=!taskHidden;e.currentTarget.classList.toggle("off",taskHidden)}},"🎯 ",el("span",{},L("task")+": "),el("b",{},goal(v.task)),` +${TASKPAY}`));
    if(v.tasks) topBar.append(el("div",{class:"mission fan"},...v.tasks.map(t=>el("div",{},"🎯 "+v.p[t.i].name+": "+goal(t)))));
  }
  if(slid) topBar.querySelector(".players")?.scrollTo(slid,0);
  const k=v.phase+":"+v.round+":"+(v.me===v.insider)+":"+(v.me===0);
  if(k!==key){key=k;document.body.classList.remove("spin");openQuick(false);if(v.phase==="bid"){openChat(false);document.querySelectorAll(".guide").forEach(d=>d.close())}if(v.phase==="peek"&&v.me===v.insider)buzz([80,60,80]);bits=[];raise=null;clearInterval(clock);update=SCREENS[v.phase](v)}
  if(update) update(v);
}
// Короткі події: приходять окремо від стану гри
function incoming(m){
  const who=i=>V&&V.p[i]?V.p[i].name:"?";
  if(m.t==="chat") addChat(String(m.name)+":",Number.isInteger(m.q)&&QUICK[m.q]?phrase(m.q):String(m.text));
  else if(m.t==="qa") addChat("❓ "+who(m.i)+":",`${m.text} → ${L(m.k)}`);
  else if(m.t==="react"&&REACT[m.e]) fling(m.e);
  else if(m.t==="det"){toast("🔎 "+L("detUsed",who(m.i)));[600,900,600,900].forEach((f,i)=>setTimeout(()=>beep(f,.08,"sine"),i*110))}
  else if(m.t==="cant") toast(L("cant"));
  else if(m.t==="shield"&&CARDS[m.k]){const s="🛡️ "+L("shieldHit",who(m.i),L(m.k));toast(s);addChat("🃏",s);beep(990,.3,"triangle")}
  else if(m.t==="card"&&CARDS[m.k]){
    const s=CARDS[m.k]+" "+(m.k==="mask"?L("maskOn"):who(m.i)+(m.to===undefined?"":" → "+who(m.to))+": "+L(m.k)); toast(s); addChat("🃏",s);
    beep({freeze:1400,steal:300,push:220}[m.k]||520,.35,"triangle");
  }
}
function toast(s){
  const d=el("div",{},s); $("toast").append(d); while($("toast").children.length>3)$("toast").firstChild.remove(); setTimeout(()=>d.remove(),2800);
}
function addChat(who,text){
  const l=$("log"); l.append(el("div",{},el("b",{},who+" "),text));
  while(l.children.length>60) l.firstChild.remove(); l.scrollTop=l.scrollHeight;
}
$("chat").querySelector("form").onsubmit=e=>{
  e.preventDefault(); const i=e.target.querySelector("input"); if(i.value.trim()){send({a:"chat",text:i.value});i.value=""}
};
/* ===== Телефон ===== */
const chatBox=$("chat"), chatBtn=el("button",{id:"ct",type:"button",ariaExpanded:"false",onclick:()=>openChat(!chatBox.classList.contains("open"))},"💬");
function openChat(on){if(on)openQuick(false);chatBox.classList.toggle("open",on);chatBtn.ariaExpanded=String(on);$("log").scrollTop=1e6;if(!on&&chatBox.contains(document.activeElement))document.activeElement.blur()}
$("react").append(chatBtn,quickBtn);
$("log").onclick=()=>{if(!chatBox.classList.contains("open"))openChat(true)};
addEventListener("pointerdown",e=>{if(chatBox.classList.contains("open")&&!chatBox.contains(e.target)&&!globe.contains(e.target))openChat(false)});
const buzz=p=>{if(vol.fx&&navigator.vibrate)navigator.vibrate(p)};
// iPhone не зменшує сторінку під клавіатуру, тож чат піднімаємо самі
if(window.visualViewport){
  const vv=visualViewport, fit=()=>{const s=document.documentElement.style;s.setProperty("--vh",vv.height+"px");s.setProperty("--kb",(vv.scale>1.05?0:Math.max(0,innerHeight-vv.height-vv.offsetTop))+"px")};
  vv.addEventListener("resize",fit);vv.addEventListener("scroll",fit);fit();
}
// Поки триває гра, екран не гасне: інакше телефон обірве зв'язок (працює лише за https)
let awake=null;
async function stayAwake(){if(V&&!awake&&navigator.wakeLock&&!document.hidden){try{awake=await navigator.wakeLock.request("screen");awake.onrelease=()=>awake=null}catch(e){}}}
addEventListener("click",stayAwake);document.addEventListener("visibilitychange",stayAwake);
REACT.forEach((x,e)=>$("react").append(el("button",{type:"button",ariaLabel:x,onclick:()=>send({a:"react",e})},x)));
const secs=()=>Math.max(0,Math.ceil((deadline-performance.now())/1000));
function countdown(node,nose){
  let last=99; const f=()=>{
    const s=secs();node.textContent=s;if(s<last&&s<=5&&s>0)beep(440,.06);last=s;
    if(nose) nose.style.transform=`scaleX(${.15+.85*Math.min(1,Math.max(0,1-(deadline-performance.now())/1000/V.span))})`;
  }; f(); clock=setInterval(f,200);
}
const loot=a=>a.map(x=>x.e).join("");
// live: екран показу, де автомат справжній. Ричаг може смикнути лише покупець
function machine(it,s){
  const can=s.wait&&V.me===s.lead, arm=[el("i",{class:"stick"}),el("i",{class:"ball"})];
  const lever=can?el("button",{type:"button",class:"lever ready",ariaLabel:L("lever"),title:L("lever"),onclick:()=>{lever.disabled=true;send({a:"pull"});setTimeout(()=>lever.disabled=false,1500)}},...arm):el("div",{class:"lever"+(s.pulled?" down":"")},...arm);
  return el("div",{class:"slot"},el("div",{class:"reels"},...(it.reels||["?","?","?"]).map(x=>el("span",{},x))),lever);
}
const itemsBlock=(s,live)=>el("div",{class:"items"},...s.items.map(it=>el("div",{},el("div",{class:"emo"},it.e),el("div",{class:"big"},itemName(it)),...(V&&V.mode==="chaos"&&it.kind?[el("p",{class:"tag"},KINDS[it.kind]+" "+L("k_"+it.kind))]:[]),...(live&&it.fx==="slot"?[machine(it,s)]:it.reels?[el("div",{class:"reels"},...it.reels.map(x=>el("span",{},x)))]:[]),el("p",{class:it.reels?"late":""},itemText(it,s.m)))));
// Інсайдер підглядає, утримуючи кнопку; глядачеві картка відкрита завжди
function secretCard(s,open){
  const card=el("div",{class:"secret"}), info=el("div",{style:"display:contents"});
  const role=()=>el("p",{class:"role"},L(s.seller?"seller":"sabo"));
  const inside=()=>s.items?itemsBlock(s):el("p",{},"🌫️ "+L("fogYou"));
  if(open){
    card.append(el("p",{class:"tag"},"👁 "+L("youWatch")),inside(),el("p",{class:"role"},L(s.seller?"sellerN":"saboN")+(s.truth===null?"":" · "+L(s.truth?"wasTrue":"wasLie"))));
    return card;
  }
  const hide=()=>info.replaceChildren(el("div",{class:"big"},L("secret")));
  const peek=()=>info.replaceChildren(inside(),role());
  const b=btn(L("hold"),null);
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);peek()};
  b.onpointerup=b.onpointercancel=b.onblur=hide;
  b.onkeydown=e=>{if(e.code==="Space"||e.code==="Enter"){e.preventDefault();peek()}}; b.onkeyup=hide;
  b.oncontextmenu=e=>e.preventDefault(); b.style.touchAction="none"; b.style.userSelect="none";
  hide(); card.append(info,b); return card;
}
const claim=(v,h)=>h?L("claim",v.p[v.insider].name,h):L("silent",v.p[v.insider].name);
const seat=(p,extra)=>el("div",{class:"seat"},avatar(p),p.name+(extra||""));
const evBanner=v=>v.ev?[el("div",{class:"event"},el("span",{},EV[v.ev]),el("div",{},el("b",{},L(v.ev)),el("div",{},L(v.ev+"D"))))]:[];
async function copyLink(b,code){
  const url=linkFor(code);
  if(navigator.share&&matchMedia("(pointer:coarse)").matches){try{await navigator.share({title:L("title"),url});return}catch(e){if(e.name==="AbortError")return}}
  try{await navigator.clipboard.writeText(url);b.textContent=L("copied")}catch(e){prompt(L("copyPrompt"),url)}
}
function openLook(){
  const d=el("dialog",{class:"look",ariaLabel:L("look")}), big=el("div",{class:"seat"}), draw=()=>{
    big.replaceChildren(avatar({av:look[0],hat:look[1]}));
    const row=(k,n)=>el("div",{class:"thumbs"},...Array.from({length:8},(_,i)=>{
      const a=k?{av:look[0],hat:i}:{av:i,hat:0}, b=el("button",{type:"button",ariaLabel:L(n)+" "+(i+1),ariaPressed:String(look[k]===i),onclick:()=>{
        look[k]=i;keep.set("la-look",look.join());send({a:"look",av:look[0],hat:look[1]});draw();d.querySelectorAll(".thumbs")[k].children[i].focus()}},avatar(a)); return b}));
    d.replaceChildren(big,el("b",{},L("char")),row(0,"char"),el("b",{},L("hat")),row(1,"hat"),btn(L("done"),()=>d.close()));
  };
  draw(); d.onclose=()=>d.remove(); document.body.append(d); d.showModal();
}
const SCREENS={
  lobby(v){
    const http=location.protocol.startsWith("http"), fan=v.me<0, code=el("div",{class:"big code"},v.room), list=el("div",{class:"seats"}), wait=el("p"), tools=el("div",{class:"row"}), fans=el("div",{class:"row fans"});
    const modeP=el("p",{class:"dim"}); let modes=[];
    let start=null, step=null, num=null, less=null, more=null, nums=[], shown=false; const even=el("p",{class:"dim"});
    if(http){const c=btn(L("copy"),()=>copyLink(c,v.room),"alt");tools.append(c)}
    if(!fan) tools.append(btn(L("look"),openLook,"alt"));
    app.replaceChildren(el("div",{class:"ticket"},L(fan?"watchCode":"code"),code),tools);
    if(v.me===0){
      nums=[2,3,4,5,6,7,8].map(n=>btn(String(n),()=>send({a:"size",n})));
      app.append(el("h2",{},L("howMany")),el("div",{class:"nums"},...nums));
      modes=[["simple","🎩 "+L("mSimple")],["chaos","🔥 "+L("mChaos")]].map(([k,n])=>{const b=btn(n,()=>send({a:"mode",k}),"mark");b.dataset.k=k;return b});
      app.append(el("h2",{},L("mode")),el("div",{class:"row"},...modes));
      const set=n=>{send({a:"rounds",n:Math.min(MAXR,Math.max(1,Math.round(n)||1))});if(V)num.value=V.rounds};
      num=el("input",{class:"field",type:"number",min:1,max:MAXR,ariaLabel:L("rounds"),onchange:()=>set(+num.value)});
      less=btn("−",()=>set(V.rounds-1),"alt"); less.ariaLabel=L("fewer"); more=btn("+",()=>set(V.rounds+1),"alt"); more.ariaLabel=L("moreR");
      step=el("div",{class:"step-r"},el("b",{},L("rounds")),less,num,more);
      start=btn(L("start"),()=>send({a:"start"}),"start");
    }
    app.append(modeP,list,wait); if(start) app.append(el("div",{class:"row"},step,start),even,fans);
    let was=null;
    return v=>{
      const free=Math.max(0,v.size-v.p.length);
      list.replaceChildren(...v.p.map((p,i)=>seat(p,(i===0?" "+L("host"):"")+(i===v.me?" "+L("you"):""))),...Array.from({length:free},()=>el("div",{class:"seat dim"},el("div",{class:"empty"},"?"),L("free"))));
      wait.textContent=fan?L("watchWait"):(free?L("waiting",free):L(v.me===0?"readyHost":"readyGuest"))+(v.size===2?" "+L("botNote"):"");
      const ch=v.mode==="chaos"; modes.forEach(b=>b.ariaPressed=String(b.dataset.k===v.mode));
      modeP.replaceChildren(...(v.me===0?[]:[el("b",{},(ch?"🔥 ":"🎩 ")+L(ch?"mChaos":"mSimple")+". ")]),L(ch?"mChaosD":"mSimpleD"));
      nums.forEach((b,i)=>{b.ariaPressed=String(i+2===v.size);b.disabled=i+2<v.p.length});
      if(!start) return;
      start.disabled=free>0; if(document.activeElement!==num) num.value=v.rounds;
      less.disabled=v.rounds<=1;more.disabled=v.rounds>=MAXR;
      even.hidden=v.rounds%v.size===0;even.textContent=L("uneven",v.size);
      if(was===v.watch+v.fans) return; was=v.watch+v.fans;
      if(!v.watch){const b=btn("👁 "+L("watchOn"),()=>{b.disabled=true;send({a:"watch"});setTimeout(()=>b.disabled=false,6000)},"alt");return fans.replaceChildren(b)}
      // Код гравців ховається, щоб його не засвітити на стрімі
      const show=btn(L("showCode"),()=>{shown=!shown;code.classList.toggle("blur",!shown)},"alt small"); code.classList.toggle("blur",!shown);
      fans.replaceChildren(el("div",{class:"fanbox"},el("span",{},L("watchCode")+" ",el("b",{class:"big"},v.watch)),el("span",{class:"dim"},L("fans",v.fans)),el("span",{class:"dim"},L("watchNote"))),show);
      if(http){const c=btn(L("watchCopy"),()=>copyLink(c,v.watch),"alt small");fans.append(c)}
    };
  },
  bank(v){
    const t=el("div",{class:"big time"}), table=el("table"), s=[...v.p].sort((a,b)=>b.money-a.money);
    s.forEach(p=>table.append(el("tr",{},el("td",{},`${1+s.filter(q=>q.money>p.money).length}. ${p.name}`),el("td",{},String(p.money)))));
    app.replaceChildren(el("h1",{class:"allin"},"🔥 "+L("bank")),el("p",{class:"bubble"},L("bankD")),table,t,...(v.me===0?[btn(L("bankGo"),()=>send({a:"next"}),"go")]:[]));
    [196,247,294,392].forEach((f,i)=>setTimeout(()=>beep(f,.3,"sawtooth"),i*170)); countdown(t);
  },
  peek(v){
    const t=el("div",{class:"big time"}), mine=v.me===v.insider;
    if(mine){
      if(draft.r!==v.round) draft={r:v.round,text:"",truth:null};
      const fog=v.ev==="fog", push=()=>{go.disabled=!hint.value.trim()||(!fog&&draft.truth===null);send({a:"hint",text:hint.value,truth:draft.truth})};
      const go=btn(L("goLie"),()=>send({a:"ready",text:hint.value,truth:draft.truth}),"go");
      const hint=el("input",{class:"field",style:"width:100%;max-width:520px",maxLength:80,placeholder:L("hintPh"),ariaLabel:L("hintLabel"),autocomplete:"off",value:draft.text,
        oninput:()=>{draft.text=hint.value;push()},onkeydown:e=>{if(e.key==="Enter"&&!e.isComposing&&!go.disabled)go.click()}});
      const marks=[true,false].map(x=>btn(L(x?"isTrue":"isLie"),()=>{draft.truth=x;paint();push()},"mark "+(x?"yes":"no")));
      const paint=()=>marks.forEach((b,i)=>b.ariaPressed=String(draft.truth===(i===0))); paint();
      go.disabled=!hint.value.trim()||(!fog&&draft.truth===null);
      app.replaceChildren(el("div",{class:"row"},el("h2",{},L("insider")),t),...evBanner(v),el("p",{class:"insh"},L("insHelp")),secretCard(v.secret),hint,...(fog?[]:[el("div",{class:"row"},...marks),el("p",{class:"dim"},L("markHelp"))]),go);
    }
    else app.replaceChildren(el("h2",{},L("peeks",v.p[v.insider].name)),...evBanner(v),...(v.secret?[secretCard(v.secret,true)]:[el("div",{class:"scene"},el("div",{class:"liar"},avatar(v.p[v.insider])),crate("shake"))]),t);
    countdown(t);
  },
  talk(v){
    draft={r:-1,text:"",truth:null};
    const t=el("div",{class:"big time"}), mine=v.me===v.insider, fan=v.me<0, who=el("div",{class:"liar"},avatar(v.p[v.insider],true)), q=el("div",{class:"ask"}), side=el("div",{class:"side"});
    app.replaceChildren(el("h2",{},mine?L("yourTurn"):L("lies",v.p[v.insider].name)),el("div",{class:"scene"},who,t,...(v.secret?[]:[crate("shake")])),
      ...(v.secret?[secretCard(v.secret,fan)]:[]),el("p",{class:"bubble"},claim(v,v.hint)),q,side);
    let votes=[], det=null, form=null, qk="";
    if(!mine&&!fan){
      votes=[true,false].map(yes=>btn((yes?"👍 ":"👎 ")+L(yes?"believe":"doubt"),()=>send({a:"vote",yes}),"mark "+(yes?"yes":"no")));
      det=btn("🔎 "+L("det"),()=>send({a:"detect"}),"alt det"); det.title=L("detHelp");
      const i=el("input",{class:"field",maxLength:80,placeholder:L("askPh"),ariaLabel:L("askPh"),autocomplete:"off"});
      form=el("form",{class:"row askform",onsubmit:e=>{e.preventDefault();if(i.value.trim())send({a:"ask",text:i.value})}},i,el("button",{class:"alt"},L("ask")));
      side.append(...(v.canVote?[el("p",{class:"dim"},L("voteHelp",VOTE)),el("div",{class:"row"},...votes,det)]:[]),form);
    }
    if(mine||v.me===0) side.append(btn(L("startBids"),()=>send({a:"auction"}),mine?"go":"small"));
    countdown(t,who.querySelector(".nose"));
    return v=>{
      votes.forEach((b,i)=>b.ariaPressed=String(v.vote===(i===0)));
      if(det){det.disabled=!v.canDet;if(v.det!==undefined){det.textContent="🔎 "+L(v.det?"detT":"detL");det.classList.add("res")}else det.textContent="🔎 "+L("det")}
      if(form) form.hidden=v.asked;
      const k=v.q?v.q.i+v.q.ans:""; if(k===qk) return; qk=k;
      if(!v.q) return q.replaceChildren();
      q.replaceChildren(el("p",{},L("qNow",v.p[v.q.i].name,v.q.text)));
      if(v.q.ans) q.firstChild.append(" ",el("b",{class:"ans"},L(v.q.ans)));
      else{
        const bar=el("div",{class:"bar thin"},el("i")); q.append(bar);
        if(!calm.matches) bar.firstChild.animate([{width:v.q.left/QTIME/10+"%"},{width:"0%"}],{duration:v.q.left,fill:"forwards"});
        if(mine){const i=v.q.i;beep(700,.12);q.append(el("div",{class:"row"},btn(L("yes"),()=>send({a:"ans",q:i,k:"yes"})),btn(L("no"),()=>send({a:"ans",q:i,k:"no"}))))}
      }
    };
  },
  bid(v){
    knock();
    const blind=v.ev==="blind", bidder=v.me>=0&&v.me!==v.insider, price=el("div",{class:"big price"}), who=el("p"), fill=el("i"), crowd=el("div",{class:"crowd"}), seats=[], hand=el("div",{class:"row hand"}), note=el("p",{class:"note"});
    v.p.forEach((p,i)=>{if(i!==v.insider){const s=seat(p), pad=el("span",{class:"paddle"});s.append(pad);seats.push({i,s,pad});crowd.append(s)}});
    app.replaceChildren(el("p",{class:"bubble"},claim(v,v.hint)),price,who,el("div",{class:"bar"},fill),crowd);
    let a,b,z,prev=0,mySeal=v.seal||0,frozenTill=[],handKey="",sel="";
    if(v.secret) app.append(secretCard(v.secret,v.me<0));
    if(bidder){
      raise=n=>{
        if(!blind) return send({a:"bid",to:V.price+n});
        const to=n?Math.min(mySeal+n,Math.floor(V.p[V.me].money/50)*50):0; mySeal=to; send({a:"seal",to}); refresh();
      };
      a=btn("+50",()=>raise(50)); b=btn("+200",()=>raise(200)); if(blind) z=btn(L("reset"),()=>raise(0),"alt");
      app.append(el("div",{class:"row acts"},a,b,...(z?[z]:[])),hand,note,el("p",{class:"dim keys"},L("keys")));
    }
    // Картка грається у два кроки: спершу сама картка, потім ціль
    const paintHand=()=>{
      const v=V; if(!bidder||blind) return;
      const k=v.cards.join()+v.used+sel; if(k===handKey) return; handKey=k;
      if(v.used||!v.cards.length) return hand.replaceChildren();
      if(!sel) return hand.replaceChildren(...v.cards.map(c=>el("button",{type:"button",class:"card",title:L(c+"D"),onclick:()=>{sel=c;paintHand()}},el("span",{},CARDS[c]),L(c))));
      const c=sel; hand.replaceChildren(el("span",{class:"tell"},`${CARDS[c]} ${L(c+"D")}`),...(SOLO.includes(c)?[btn(L("play"),()=>{send({a:"card",k:c});sel="";paintHand()},"small")]:seats.filter(s=>s.i!==v.me).map(s=>btn(v.p[s.i].name,()=>{send({a:"card",k:c,to:s.i});sel="";paintHand()},"small"))),btn(L("cancel"),()=>{sel="";paintHand()},"alt small"));
    };
    const refresh=()=>{
      const v=V, now=performance.now(), ice=i=>frozenTill[i]>now;
      seats.forEach(({i,s})=>s.classList.toggle("ice",ice(i)));
      if(blind){price.textContent=bidder?mySeal:"?";who.textContent=L("blindD")}
      else{price.textContent=v.price;who.textContent=ice(v.me)?L("frozen"):v.lead===-2?"🎭 "+L("leadsMask"):v.lead<0?L("first"):v.lead===v.me?L("youLead"):L("leads",v.p[v.lead].name)}
      if(!a) return;
      const m=v.p[v.me].money, cur=blind?mySeal:v.price, off=!blind&&(v.lead===v.me||ice(v.me));
      if(!blind){a.textContent=L("give",cur+50);b.textContent=L("give",cur+200)}
      a.disabled=off||cur+50>m; b.disabled=off||cur+200>m;
    };
    let last=99;
    clock=setInterval(()=>{
      const left=deadline-performance.now(), s=Math.ceil(left/1000); fill.style.width=Math.min(100,Math.max(0,left/V.span/10))+"%";
      if(s<last&&s<=3&&s>0) beep(330,.08); last=s; refresh();
    },50);
    let led=false;
    return v=>{
      if(led&&v.lead!==v.me) buzz(120); led=!blind&&v.me>=0&&v.lead===v.me;
      v.p.forEach((p,i)=>frozenTill[i]=performance.now()+p.fz-1);
      seats.forEach(({i,s,pad})=>{s.classList.toggle("lead",!blind&&i===v.lead);if(i===v.lead)pad.textContent=v.price});
      if(v.price!==prev){prev=v.price;last=99;pop(price);beep(520+Math.min(v.price,1500)/2,.09)}
      if(bidder) note.textContent=[v.spy?CARDS.spy+" "+L(v.spy):"",...(v.on||[]).map(k=>`${CARDS[k]} ${L(k)} ✓`)].filter(Boolean).join("  ");
      paintHand(); refresh();
    };
  },
  reveal(v){
    const first=v.last, none=first.lead<0, box=crate("show"+(first.items.length>1?" pair":""),loot(first.items));
    const sums=el("div",{class:"row late"}), ev=el("div",{class:"evote"}), extra=el("div"), foot=el("div",{class:"late"}), pull=el("div",{class:"pull"});
    let items=itemsBlock(first,!none), state="", mine="";
    const info=el("div",{class:"info"},...(none?[]:[el("p",{},L("pays",v.p[first.lead].name,first.price))]),pull,items,extra);
    if(first.hint) info.append(el("p",{class:"bubble"},claim(v,first.hint),...(first.truth===null?[]:[" ",el("b",{class:"verdict "+(first.truth?"t":"l")},L(first.truth?"wasTrue":"wasLie"))])));
    info.append(el("p",{},L("was",v.p[v.insider].name,L(first.seller?"sellerN":"saboN"),first.reward)));
    app.replaceChildren(el("div",{class:"stamp"},L(none?"nosale":"sold")),el("div",{class:"duo"},box,info),sums,ev,foot); foot.append(v.me===0?btn(v.round+1<v.total?L("next",PAY):L("results"),()=>send({a:"next"}),"go"):el("p",{class:"dim"},L("hostNext")));
    knock();
    // Барабани крутяться в усіх, а суми сховані, доки не зупиниться останній
    const roll=(r,done)=>{
      const all=[...items.querySelectorAll(".reels")].flatMap((n,j)=>{const it=r.items.filter(x=>x.reels)[j];return [...n.children].map((s,i)=>({s,end:it.reels[i],pool:REELS[it.fx]}))});
      let t=0; all.forEach(x=>x.s.classList.add("roll"));
      const id=setInterval(()=>{
        if(!box.isConnected) return clearInterval(id);
        t++; all.forEach((x,i)=>{const stop=9+i*7; if(t<stop)x.s.textContent=pick(x.pool); else if(t===stop){x.s.textContent=x.end;x.s.classList.remove("roll");beep(500+i*140,.12,"triangle")}});
        if(t%2) beep(240,.02); if(t>=9+(all.length-1)*7+4){clearInterval(id);done()}
      },80);
    };
    const waiting=r=>{
      const t=el("span",{class:"big"}), me=v.me===r.lead;
      pull.append(L(me?"pullYou":"pullWho",v.p[r.lead].name),t); countdown(t); if(me) buzz([80,60,80]);
      // Невидимі суми й кнопка тримають місце, щоб автомат не стрибав після ривка
      document.body.classList.add("spin"); sums.append(el("span",{class:"chip"},avatar(v.p[r.lead]),"0"));
      setTimeout(()=>{if(box.isConnected)box.classList.add("open")},650);
    };
    const settled=(v,r)=>{
      const good=!none&&r.deal>=0, spin=r.items.some(x=>x.reels)&&!calm.matches;
      clearInterval(clock); pull.style.visibility="hidden"; sums.replaceChildren(); if(!spin) document.body.classList.remove("spin");
      const now=itemsBlock(r,!none); items.replaceWith(now); items=now;
      if(spin){document.body.classList.add("spin");items.querySelectorAll(".reels span").forEach(x=>x.textContent="?")}
      v.p.forEach((p,i)=>{
        const voted=r.truth!==null&&i in r.votes, mark=voted?(r.votes[i]?"👍":"👎")+(r.votes[i]===r.truth?"✅":"❌"):"";
        if(r.diff[i]||voted) sums.append(el("span",{class:"chip"},avatar(p),p.name,el("span",{class:r.diff[i]>=0?"good":"bad",style:"font-weight:800"},sign(r.diff[i])||"0"),mark))});
      const bonus=(icon,s,n)=>extra.append(el("p",{class:"good late"},icon+" "+s+" +"+n));
      (r.sets||[]).forEach(x=>bonus(KINDS[x.k],L("setDone",v.p[x.i].name,L("k_"+x.k)),SETPAY));
      (r.tasks||[]).forEach(x=>bonus("🎯",L("taskDone",v.p[x.i].name,L("tk_"+x.k)),TASKPAY));
      if(r.insured) extra.append(el("p",{class:"good late"},"🧯 "+L("insured",r.insured)));
      const finish=()=>{
        if(!box.isConnected) return;
        document.body.classList.remove("spin"); if(good) box.classList.add("win");
        beep(good?880:140,.5,good?"triangle":"sawtooth"); burst(good?"coin":"smoke",good?90:45,items.querySelector(".slot")||box);
        if(!good){app.classList.add("quake");setTimeout(()=>app.classList.remove("quake"),600)}
      };
      if(r.pulled){beep(160,.18,"square");buzz(60)}
      // Після ривка барабани рушають, коли ричаг дійде до низу
      setTimeout(()=>{
        if(!box.isConnected) return;
        box.classList.add("open"); if(none) return;
        if(spin) roll(r,finish); else finish();
      },r.pulled?380:650);
    };
    return v=>{
      const r=v.last, s=r.wait?"wait":"done";
      if(s!==state){state=s;if(r.wait)waiting(r);else settled(v,r)}
      if(!v.opts) return ev.replaceChildren();
      ev.replaceChildren(el("p",{},L(v.me<0?"evYour":"evVote")),el("div",{class:"row"},...v.opts.map(o=>v.me<0
        ?el("button",{type:"button",class:"mark",ariaPressed:String(o.k===mine),title:L(o.k+"D"),onclick:()=>{mine=o.k;send({a:"ov",k:o.k});update(V)}},`${EV[o.k]} ${L(o.k)} · ${o.n}`)
        :el("span",{class:"chip plain",title:L(o.k+"D")},`${EV[o.k]} ${L(o.k)} · ${o.n}`))));
    };
  },
  end(v){
    const s=[...v.p].sort((a,b)=>b.money-a.money), w=s.filter(p=>p.money===s[0].money), pod=el("div",{class:"podium"}), table=el("table");
    [1,0,2].forEach(i=>{if(s[i]){
      const place=1+s.filter(p=>p.money>s[i].money).length;
      pod.append(el("div",{},avatar(s[i]),s[i].name,el("div",{class:"step",style:`height:${[118,82,54][place-1]}px`},String(place))))}});
    s.forEach(p=>table.append(el("tr",{},el("td",{},`${1+s.filter(q=>q.money>p.money).length}. ${p.name}`),el("td",{},String(p.money)))));
    const icons={tLiar:"🤥",tNaive:"🐑",tSleuth:"🔎",tShark:"💎",tJunk:"🗑️",tTask:"🎯"};
    const tt=el("div",{class:"titles"},...v.titles.map(t=>el("div",{},el("span",{},icons[t.k]),el("div",{},el("small",{},L(t.k)),el("b",{},v.p[t.i].name)))));
    app.replaceChildren(el("h1",{},w.length>1?L("tie"):L("wins",w[0].name)),el("div",{class:"duo"},pod,tt),table,
      v.me===0?btn(L("rematch"),()=>send({a:"lobby"}),"go"):el("p",{class:"dim"},L("hostRematch")));
    setTimeout(()=>{if(!pod.isConnected)return;burst("coin",160,pod);[523,659,784,1047].forEach((f,i)=>setTimeout(()=>beep(f,.25,"triangle"),i*130))},900);
  }
};
addEventListener("keydown",e=>{
  const m=/^(?:Digit|Numpad)([12])$/.exec(e.code);
  if(!m||e.repeat||/^(INPUT|SELECT)$/.test(e.target.tagName)||!V||V.phase!=="bid"||!raise) return;
  raise(m[1]==="1"?50:200);
});
addEventListener("beforeunload",e=>{if(H&&H.p.length>1)e.preventDefault()});
addEventListener("pagehide",()=>{if(peer)peer.destroy();if(air)air.end(true)});
labels(); enter();
</script>
</body>
</html>
