<script src="https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js"></script>
<script>
"use strict";
const START=1000, PAY=100, PEEK=60, TALK=60, FIRST=15, AFTER=7, MAX=8, MAXR=30, MAXW=2000, VOTE=75, FOOL=50, QTIME=10, PULL=20, SHOWDOWN=9, TASKPAY=400, SETPAY=500, FREEZE=3000;
// LOCK: відбиток ключа, його вписує build.ps1. Сам ключ є лише в посиланні та у файлі key.txt, якого немає в репозиторії
const LOCK="@@LOCK@@";
const PREFIX="liars-auction-ua9-", ABC="ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const EV={double:"💰",blind:"🙈",two:"🎁",fog:"🌫️",bank:"🔥"}, CARDS={freeze:"❄️",steal:"🧤",push:"📣",potato:"🥔",shield:"🛡️",spy:"👀",rush:"⏰",mask:"🎭",insure:"🧯"}, REACT=["🍅","🌹","🤡","👏","😱"];
// v: вартість; fx: особливий ефект. Назви лежать у перекладах за номером
const ITEMS=[["⌚",900],["💣",-400],["⏰",50],["💎",1200],["🪨",0],["🦷",-100],["🧀",600],["🧦",-150],["🍄",850],["🐱",700],["🐝",-300],["🤖",450],
["🖥️",1000],["🧱",-50],["🏋️",200],["💌",800],["💨",0],["🧾","tax"],["🏹","rob"],["🎁","gift"],["🤡",-200],["🪃","boom"],["🫖",550],["🎈",10],
["🧸",150],["👑",100],["🛸",950],["🥚",1100],["🎸",50],["🗿",650],["🧻",800],["🥒",0],["📱",-100],["🪑",-50],["🎻",1150],["🦆",500],["🪳",-250],["🧃",-150],["🖼️",750],["🏆",100],["🪙",900],["🌵",-200],["🧨",-350],["🍕",400],["🔑",300],["🕶️",350],["🐉",-450],
["🪞","mirror"],["🎰","slot"],["🐷","pig"],["🎲","dice"],["🧲","magnet"],["🏷️","back"],["🎉","party"],["🧚","poor"],["⚖️","sue"]].map(([e,x],i)=>typeof x==="string"?{i,e,fx:x}:{i,e,v:x});
// «Ва-банк» буває лише останнім раундом «Хаосу», тож випадково не випадає
const RANDOM_EV=Object.keys(EV).filter(k=>k!=="bank");
// Режим «Хаос». Типи мають лише звичайні предмети; TASKS: скільки разів треба виконати дію
const KINDS={gem:"💎",food:"🍕",pet:"🐶",tech:"🤖",junk:"🗑️"};
Object.entries({gem:[0,3,15,22,25,29,34,38,39,40,45],food:[6,8,31,37,43],pet:[9,10,24,27,35,36,46],tech:[2,11,12,26,32,44],junk:[1,4,5,7,13,14,16,20,23,28,30,33,41,42]}).forEach(([k,a])=>a.forEach(i=>ITEMS[i].kind=k));
const TASKS={junk:1,lie:2,cheap:1,rich:1,guess:2,special:1,high:1,low:1,cards:2,pass:3,profit:1};
const $=id=>document.getElementById(id), app=$("app"), topBar=$("top");
let peer=null, air=null, H=null, link=null, V=null, key="", update=null, deadline=0, clock=null, audio=null, myName="", room="";
const store={get(k){try{return sessionStorage.getItem(k)}catch(e){return null}},set(k,v){try{sessionStorage.setItem(k,v)}catch(e){}}};
const keep={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const rand=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>ABC[x%ABC.length]).join("");
const pick=a=>a[Math.floor(Math.random()*a.length)];
// Токен повертає гравця на його місце після обриву зв'язку
const token=store.get("la-token")||rand(20); store.set("la-token",token);
let look=(keep.get("la-look")||"").split(",").map(Number); if(!okLook(look[0],look[1])) look=[Math.floor(Math.random()*8),0];
function okLook(a,h){return Number.isInteger(a)&&a>=0&&a<8&&Number.isInteger(h)&&h>=0&&h<8}

/* ===== Вхід за ключем ===== */
// Адреси кімнат залежать від ключа: без нього не зайти, навіть якщо знати код кімнати й обійти екран входу
let KEY="", ROOMS="", asked="";
async function digest(s){
  const d=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s));
  return Array.from(new Uint8Array(d),x=>x.toString(16).padStart(2,"0")).join("");
}
async function unlock(k){
  if(!k||!crypto.subtle||await digest("lock:"+k)!==LOCK) return false;
  ROOMS=PREFIX+(await digest("room:"+k)).slice(0,24)+"-"; KEY=k; keep.set("la-key",k); return true;
}
const linkFor=code=>location.href.split("#")[0]+"#"+(code.length===6?"":"k="+KEY+"&")+"r="+code;

function el(tag,props,...kids){
  const n=document.createElement(tag);
  for(const [k,v] of Object.entries(props||{})){ if(k==="class") n.className=v; else n[k]=v; }
  n.append(...kids); return n;
}
const btn=(t,f,c)=>el("button",{type:"button",onclick:f,class:c||""},t);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const sign=n=>(n>0?"+":n<0?"−":"")+Math.abs(n);
const REELS={slot:["🍒","💎","🍋","🔔","💩"],dice:["⚀","⚁","⚂","⚃","⚄","⚅"]};
const SOLO=["shield","spy","rush","mask","insure"]; // ці картки граються без цілі
const itemText=(it,m=1)=>it.out!==undefined?L("value",sign(it.out)):it.fx?L(it.fx)+(m>1&&it.fx!=="mirror"?" ×"+m:""):L("value",sign(it.v*m));
function beep(f,d=.1,type="square"){
  if(!vol.fx||!wakeAudio()) return;
  try{
    const o=audio.createOscillator(),g=audio.createGain();
    o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.05,audio.currentTime);
    g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+d);
    o.connect(g).connect(fxOut);o.start();o.stop(audio.currentTime+d);
  }catch(e){}
}
let netKey="";
function net(k){netKey=k;$("net").hidden=!k;$("net").textContent=k?L(k):""}

/* ===== Хост: єдине місце, де живе стан гри ===== */
// Вихід у меню: кожна роль закриває свій зв'язок по-своєму
let leave=null, beats=[], relays=[];
// Лише STUN: безкоштовні TURN-сервери PeerJS більше не існують, замість них є запасний шлях нижче
const ICE={config:{iceServers:[{urls:["stun:stun.l.google.com:19302","stun:stun.cloudflare.com:3478"]}],sdpSemantics:"unified-plan"}};
function closeRoom(){
  const p=peer, a=air, rs=relays; relays=[]; for(const x of H.p) if(x.conn&&x.conn.open) x.conn.send({t:"bye"}); onAir({t:"bye"});
  beats.forEach(clearInterval); H=null;V=null;air=null;peer=null;leave=null;key="";room=asked="";
  setTimeout(()=>{p.destroy();if(a)a.end(true);rs.forEach(c=>c.end(true))},500); net(""); home();
}
function hostRoom(){
  net("creating"); room=rand(5);
  const p=peer=new Peer(ROOMS+room,ICE);
  p.on("open",()=>{
    net(""); if(H) return;
    H={phase:"lobby",p:[{name:myName,token,money:START,conn:null,on:true,av:look[0],hat:look[1]}],w:[],watch:"",mode:"simple",size:3,round:-1,total:0,rounds:6,insider:-1,deck:[],ev:"",end:0,price:0,lead:-1};
    beats=[setInterval(hostTick,100),setInterval(hostPing,3000)]; leave=closeRoom; sync();
    for(const b of Object.keys(BROKERS)) relayHost(b,room);
  });
  p.on("connection",c=>wire(c)); revive(p);
  p.on("error",e=>{
    if(H||p!==peer) return; p.destroy();
    if(e.type==="unavailable-id") return hostRoom();
    net(""); home("eCreate");
  });
}
function revive(p){p.on("disconnected",()=>setTimeout(()=>{if(p.disconnected&&!p.destroyed)p.reconnect()},2000))}
function wire(c){
  c.on("data",m=>{try{hostMsg(c,m)}catch(e){console.error(e)}});
  c.on("close",()=>drop(c)); c.on("error",()=>drop(c));
}
/* Глядачі не з'єднуються з хостом напряму, інакше побачили б його IP. Хост публікує стан у публічний
   MQTT-сервер, а глядачі читають. Перша літера коду глядача каже, який це сервер. */
const BROKERS={E:"wss://broker.emqx.io:8084/mqtt",M:"wss://broker.hivemq.com:8884/mqtt"};
let mqttLib=null;
function loadMqtt(){
  return mqttLib=mqttLib||new Promise((ok,no)=>document.head.append(el("script",{src:"https://unpkg.com/mqtt@5.10.1/dist/mqtt.min.js",onload:ok,onerror:()=>{mqttLib=null;no()}})));
}
async function dial(b,sub,onMsg){
  await loadMqtt();
  const c=mqtt.connect(BROKERS[b],{clean:true,reconnectPeriod:3000,connectTimeout:7000,clientId:"la"+rand(14)});
  c.on("message",(t,d)=>{try{onMsg(JSON.parse(d.toString()))}catch(e){console.error(e)}});
  await new Promise((ok,no)=>{
    const t=setTimeout(()=>{c.end(true);no()},8000);
    c.once("connect",()=>c.subscribe(sub,e=>{clearTimeout(t);e?(c.end(true),no()):ok()}));
    c.on("error",()=>{});
  });
  return c;
}
/* ===== Запасний шлях для гравців =====
   Якщо роутер або VPN не дає з'єднатися напряму, гравець і хост листуються через ті самі MQTT-сервери.
   Сервери публічні, тому все зашифровано: знайомство ключем кімнати, далі окремим ключем для кожного гравця,
   щоб і інші гравці не могли підглянути чужі таємниці. */
const b64=u=>{let t="";for(const x of new Uint8Array(u))t+=String.fromCharCode(x);return btoa(t)}, unb64=t=>Uint8Array.from(atob(t),x=>x.charCodeAt(0));
const AES={name:"AES-GCM",length:256}, EC={name:"ECDH",namedCurve:"P-256"}, bytes=t=>new TextEncoder().encode(t);
async function shut(k,m,way){
  const iv=crypto.getRandomValues(new Uint8Array(12));
  return b64(iv)+"."+b64(await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:bytes(way)},k,bytes(JSON.stringify(m))));
}
async function unshut(k,t,way){
  const [iv,d]=t.split(".").map(unb64);
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv,additionalData:bytes(way)},k,d)));
}
async function relayRoom(code){
  const d=await crypto.subtle.digest("SHA-256",bytes("seal:"+KEY+":"+code));
  return {topic:PREFIX+"r/"+(await digest("relay:"+KEY+":"+code)).slice(0,32),seal:await crypto.subtle.importKey("raw",d,"AES-GCM",false,["encrypt","decrypt"])};
}
async function relayPair(){
  const p=await crypto.subtle.generateKey(EC,false,["deriveKey"]);
  return {pub:b64(await crypto.subtle.exportKey("raw",p.publicKey)),
    async with(k){return crypto.subtle.deriveKey({name:"ECDH",public:await crypto.subtle.importKey("raw",unb64(k),EC,false,[])},p.privateKey,AES,false,["encrypt","decrypt"])}};
}
// Поводиться як з'єднання PeerJS: on, send, open, close
function pipe(){
  const f={}; let k=null, put=null, out="", inn="", sent=0, got=0, q=Promise.resolve(), r=Promise.resolve();
  const w={open:false,seen:Date.now(),on(e,h){f[e]=h},
    start(key,o,i,publish){k=key;out=o;inn=i;put=publish;w.open=true;if(f.open)f.open()},
    send(m){if(!w.open)return;const n=++sent;q=q.then(async()=>put(await shut(k,{n,m},out))).catch(()=>{})},
    // Черга зберігає порядок, а лічильник відкидає повтори
    take(t){r=r.then(async()=>{const x=await unshut(k,t,inn);if(!w.open||x.n<=got)return;got=x.n;w.seen=Date.now();if(x.m.t==="end")w.shut();else if(f.data)f.data(x.m)}).catch(()=>{})},
    shut(){if(!w.open)return;w.open=false;if(f.close)f.close()},
    close(){w.send({t:"end"});w.shut();q.then(()=>w.done&&w.done())}};
  return w;
}
async function relayHost(b,code){
  const mine=H, {topic,seal}=await relayRoom(code), who=new Map(); let c=null;
  const hear=async m=>{
    if(!m||typeof m.id!=="string"||m.id.length>24) return;
    const old=who.get(m.id);
    if(typeof m.d==="string"){if(old&&old.w)old.w.take(m.d);return}
    if(typeof m.h!=="string") return;
    if(old){if(old.hi)c.publish(topic+"/"+m.id,old.hi);return}
    const x={}; who.set(m.id,x);
    try{
      const k=(await unshut(seal,m.h,"hi")).k, me=await relayPair(), key=await me.with(k), hi=JSON.stringify({h:await shut(seal,{k:me.pub},"yo"+m.id)});
      const w=pipe(); wire(w); w.start(key,"h","g",d=>c.publish(topic+"/"+m.id,JSON.stringify({d})));
      x.w=w; x.hi=hi; c.publish(topic+"/"+m.id,hi);
    }catch(e){who.delete(m.id)}
    for(const [id,y] of who) if(y.w&&Date.now()-y.w.seen>40000) who.delete(id);
  };
  while(H===mine&&!c){
    try{c=await dial(b,topic+"/h",hear)}catch(e){await new Promise(ok=>setTimeout(ok,10000))}
  }
  if(!c) return;
  if(H!==mine) c.end(true); else relays.push(c);
}
function relayJoin(code){
  const w=pipe(), all=[], id=rand(20); let over=false, won=null, t=0;
  w.done=()=>{over=true;clearInterval(t);setTimeout(()=>all.forEach(c=>c.end(true)),300)};
  (async()=>{
    const {topic,seal}=await relayRoom(code), me=await relayPair(), hi=JSON.stringify({id,h:await shut(seal,{k:me.pub},"hi")});
    for(const b of Object.keys(BROKERS)){
      let c=null, early=[];
      const hear=async m=>{
        if(over||!m) return;
        if(typeof m.d==="string"){if(won===c&&c){w.open?w.take(m.d):early.push(m.d)}return}
        if(won||typeof m.h!=="string") return;
        won=c;
        try{
          const key=await me.with((await unshut(seal,m.h,"yo"+id)).k); if(over) return;
          clearInterval(t); w.start(key,"g","h",d=>c.publish(topic+"/h",JSON.stringify({id,d}))); early.forEach(w.take);
          all.forEach(x=>{if(x!==c)x.end(true)});
        }catch(e){won=null}
      };
      dial(b,topic+"/"+id,hear).then(x=>{if(over||won)return x.end(true);c=x;all.push(x);x.publish(topic+"/h",hi)}).catch(()=>{});
    }
    if(!over) t=setInterval(()=>{if(!won)all.forEach(c=>c.publish(topic+"/h",hi))},3000);
  })().catch(()=>{});
  return w;
}
let opening=false, airAt=0, crowdAt=0, crowdN=0;
async function openWatch(){
  if(air||opening) return; opening=true; const mine=H;
  for(const b of Object.keys(BROKERS)){
    const code=b+rand(5);
    try{const c=await dial(b,PREFIX+code+"/in",fanMsg);if(H!==mine){c.end(true);opening=false;return}air=c;H.watch=code;break}catch(e){}
  }
  opening=false; if(H!==mine) return; if(!air) toast(L("watchFail")); sync();
}
function onAir(m){if(air&&air.connected){airAt=Date.now();air.publish(PREFIX+H.watch+"/out",JSON.stringify(m))}}
// Глядач може лише заявити про себе, кинути реакцію та проголосувати за подію
function fanMsg(m){
  if(!H||!m||typeof m.id!=="string"||m.id.length>24) return;
  const now=Date.now(); let w=H.w.find(x=>x.id===m.id);
  if(!w){if(H.w.length>=MAXW)return; w={id:m.id,ov:""};H.w.push(w);H.fresh=true}
  w.seen=now;
  if(m.a==="hi"&&m.first) H.fresh=true;
  else if(m.a==="react"){if(now-crowdAt>1000){crowdAt=now;crowdN=0} if(++crowdN<=8) react(w,m)}
  else if(m.a==="ov"&&H.phase==="reveal"&&H.opts&&H.opts.includes(m.k)&&w.ov!==m.k){w.ov=m.k;H.fresh=true}
}
function hostMsg(c,m){
  if(!m||typeof m!=="object"||!H) return;
  const p=H.p.find(x=>x.conn===c);
  if(p) p.seen=Date.now();
  if(m.t==="leave") return drop(c);
  if(m.t==="join"){
    if(p||typeof m.token!=="string"||m.token.length<10) return;
    const old=H.p.find((x,i)=>i>0&&x.token===m.token);
    if(old){const prev=old.conn;old.conn=c;old.on=true;old.seen=Date.now();if(prev)prev.close()}
    else{
      const no=H.phase!=="lobby"?"eBusy":H.p.length>=H.size?"eFull":"";
      if(no) return c.send({t:"no",text:no});
      const ok=okLook(m.av,m.hat);
      H.p.push({name:String(m.name||"").trim().slice(0,14)||`Player ${H.p.length+1}`,token:m.token,money:START,conn:c,on:true,seen:Date.now(),av:ok?m.av:H.p.length%8,hat:ok?m.hat:0});
    }
    return sync();
  }
  if(p&&m.t==="act"&&act(H.p.indexOf(p),m)) sync();
}
function drop(c){
  if(!H) return;
  const i=H.p.findIndex(x=>x.conn===c); if(i<0) return;
  if(H.phase==="lobby") H.p.splice(i,1); else{H.p[i].on=false;H.p[i].conn=null}
  sync();
}
function hostPing(){
  const n=H.w.length; H.w=H.w.filter(w=>Date.now()-w.seen<16000); if(H.w.length!==n) H.fresh=true;
  if(Date.now()-airAt>2500) onAir({t:"ping"});
  for(const p of [...H.p]) if(p.conn){
    if(Date.now()-p.seen>15000){const c=p.conn;drop(c);c.close()} else if(p.conn.open) p.conn.send({t:"ping"});
  }
}
function all(msg){for(const x of H.p) if(x.conn&&x.conn.open) x.conn.send(msg); onAir(msg); incoming(msg)}
function react(p,m){
  const now=Date.now(); if(!Number.isInteger(m.e)||!REACT[m.e]||now-(p.reactAt||0)<250) return;
  p.reactAt=now; all({t:"react",e:m.e});
}
// Колекцію за два кола не зібрати, тож «Хаос» типово довший
const laps=()=>H.mode==="chaos"?3:2, mult=()=>({double:2,bank:3})[H.ev]||1;
// Повертає true, якщо стан змінився і його треба розіслати
function act(i,m){
  const host=i===0, ins=i===H.insider, p=H.p[i], ph=H.phase, now=Date.now();
  switch(m.a){
  case "chat":{
    const text=String(m.text||"").trim().slice(0,160);
    if(text&&now-(p.chatAt||0)>=400){p.chatAt=now;all({t:"chat",name:p.name,text})} return false}
  case "quick": if(Number.isInteger(m.q)&&QUICK[m.q]&&now-(p.chatAt||0)>=400){p.chatAt=now;all({t:"chat",name:p.name,q:m.q})} return false;
  case "react": react(p,m); return false;
  case "look": if(ph!=="lobby"||!okLook(m.av,m.hat)) return false; p.av=m.av;p.hat=m.hat; return true;
  case "size": if(!host||ph!=="lobby"||!Number.isInteger(m.n)||m.n<Math.max(2,H.p.length)||m.n>MAX) return false; if(H.rounds===H.size*laps()) H.rounds=Math.min(MAXR,m.n*laps()); H.size=m.n; return true;
  case "mode":{
    if(!host||ph!=="lobby"||!["simple","chaos"].includes(m.k)||m.k===H.mode) return false;
    const usual=H.rounds===H.size*laps(); H.mode=m.k; if(usual) H.rounds=H.size*laps(); return true}
  case "rounds": if(!host||ph!=="lobby"||!Number.isInteger(m.n)||m.n<1||m.n>MAXR) return false; H.rounds=m.n; return true;
  case "watch": if(host&&ph==="lobby") openWatch(); return false;
  case "start":
    if(!host||ph!=="lobby"||H.p.length!==H.size) return false;
    H.round=-1;H.insider=-1;H.deck=[];H.opts=null;H.total=H.rounds;
    // Удвох торгуватися ні з ким, тож додаємо бота. Інсайдером він не буває
    if(H.size===2) H.p.push({name:"Bot",bot:true,conn:null,on:true,av:8,hat:0});
    H.p.forEach(p=>Object.assign(p,{money:START,det:true,frozen:0,shelf:{},task:null,cards:shuffle(Object.keys(CARDS)).slice(0,2),st:{fooled:0,right:0,wrong:0,best:0,worst:0,tasks:0}}));
    if(H.mode==="chaos") H.p.forEach(newTask);
    nextRound(); return true;
  case "hint": case "ready":
    if(!ins||ph!=="peek") return false;
    // Чернетка зберігається одразу, щоб не зникла, коли вийде час; інші її ще не бачать
    H.hint=String(m.text||"").trim().slice(0,80); H.truth=H.ev!=="fog"&&typeof m.truth==="boolean"?m.truth:null;
    if(m.a==="hint") return false; openTalk(); return true;
  case "vote": if(ph!=="talk"||ins||H.truth===null||typeof m.yes!=="boolean") return false; H.votes[i]=m.yes; return true;
  case "detect":
    if(ph!=="talk"||ins||H.truth===null||!p.det) return false;
    p.det=false; H.det[i]=Math.random()<.25?!H.truth:H.truth; all({t:"det",i}); return true;
  case "ask":{
    const text=String(m.text||"").trim().slice(0,80);
    if(ph!=="talk"||ins||!text||H.qs.some(q=>q.i===i)) return false;
    H.qs.push({i,text,ans:"",end:0}); nextQuestion(); return true}
  case "ans":{
    const q=H.qs.find(q=>!q.ans); if(ph!=="talk"||!ins||!q||q.i!==m.q||!["yes","no"].includes(m.k)) return false; answer(q,m.k); return true}
  case "auction": if(ph!=="talk"||!(ins||host)) return false; openBids(); return true;
  case "bid":
    // Клієнт називає повну суму: якщо його випередили, застаріла ставка не пройде
    if(ph!=="bid"||H.ev==="blind"||ins||now<p.frozen||!Number.isInteger(m.to)||m.to%50||m.to<=H.price||m.to>H.price+200||m.to>p.money||i===H.lead) return false;
    place(i,m.to); return true;
  case "seal": if(ph!=="bid"||H.ev!=="blind"||ins||!Number.isInteger(m.to)||m.to%50||m.to<0||m.to>p.money) return false; H.sealed[i]={to:m.to,at:now}; return true;
  case "card": if(playCard(i,m.k,m.to)) return true; if(ph==="bid"){const no={t:"cant"};if(p.conn&&p.conn.open)p.conn.send(no);else if(host)incoming(no)} return false;
  case "pull": if(ph!=="reveal"||!H.wait||i!==H.lead) return false; settle(); return true;
  case "next": if(!host||!["reveal","bank"].includes(ph)||H.wait) return false; nextRound(); return true;
  case "lobby": if(!host||ph!=="end") return false; H.p=H.p.filter(p=>p.on&&!p.bot);H.insider=-1;H.ev="";phase("lobby",0); return true;
  }
  return false;
}
function phase(name,sec){H.phase=name;H.span=sec;H.end=sec?Date.now()+sec*1000:0}
function openTalk(){phase("talk",TALK)}
function nextQuestion(){
  const q=H.qs.find(q=>!q.ans); if(!q||q.end) return;
  q.end=Date.now()+QTIME*1000; H.end=Math.max(H.end,q.end+300);
}
function answer(q,k){q.ans=k;all({t:"qa",i:q.i,text:q.text,k});nextQuestion()}
function openBids(){
  H.qs.filter(q=>!q.ans).forEach(q=>q.ans="hush");
  H.price=0;H.lead=-1;H.botMax=Math.floor(Math.random()*13)*50;botWait();phase("bid",FIRST);
  const b=H.p.findIndex(p=>p.bot); if(b>=0&&H.ev==="blind") H.sealed[b]={to:Math.min(H.botMax,Math.floor(H.p[b].money/50)*50),at:Date.now()};
}
function place(i,to){H.price=to;H.lead=i;H.end=Date.now()+AFTER*1000;H.span=AFTER;botWait()}
function botWait(){H.botAt=Date.now()+1500+Math.random()*3000}
// Бот не знає, що в ящику: торгується до випадкової межі
function botTick(){
  const i=H.p.findIndex(p=>p.bot), now=Date.now();
  if(i<0||H.phase!=="bid"||H.ev==="blind"||H.lead===i||now<H.botAt||now<H.p[i].frozen||now>=H.end||H.price+50>Math.min(H.botMax,H.p[i].money)) return;
  place(i,H.price+50); sync();
}
function playCard(i,k,to){
  const p=H.p[i], q=Number.isInteger(to)?H.p[to]:null;
  if(H.phase!=="bid"||H.ev==="blind"||i===H.insider||H.used[i]||!p.cards.includes(k)) return false;
  const spend=()=>{H.used[i]=true;p.cards.splice(p.cards.indexOf(k),1);return true};
  if(SOLO.includes(k)){
    if(k==="rush"){if(H.end-Date.now()<3500) return false; H.end=Date.now()+3000;all({t:"card",k,i})}
    else if(k==="spy"){const s=H.items.reduce((n,x)=>n+(x.v||0),0)*mult(); H.spy[i]=H.items.some(x=>x.fx)?"spyFx":s>=500?"spyHi":"spyLo"}
    else{H.on[k][i]=true; if(k==="mask") all({t:"card",k})}
    return spend();
  }
  if(!q||to===H.insider||to===i) return false;
  // Лідер торгів не може втратити монети, якими вже поставив
  const loose=n=>Math.max(0,Math.min(100,H.p[n].money-(H.lead===n?H.price:0))), pushable=n=>H.lead!==n&&H.price+50<=H.p[n].money;
  if(k==="steal"&&!loose(to)||k==="push"&&!pushable(to)||k==="potato"&&(H.lead!==i||q.money<H.price)) return false;
  // Щит розвертає картку проти того, хто її зіграв
  let from=i, at=to; const back=H.on.shield[to]; if(back){H.on.shield[to]=false;from=to;at=i}
  if(k==="freeze") H.p[at].frozen=Date.now()+FREEZE;
  else if(k==="steal"){const x=loose(at);H.p[at].money-=x;H.p[from].money+=x}
  else if(k==="push"){if(pushable(at))place(at,H.price+50)}
  else if(!back) place(at,H.price);
  all({t:"card",k,i,to}); if(back) all({t:"shield",i:to,k}); return spend();
}
function hostTick(){
  botTick(); const now=Date.now();
  // Прихід глядачів і їхні голоси розсилаються пачкою, а не на кожне повідомлення
  if(H.fresh&&now-(H.freshAt||0)>400){H.fresh=false;H.freshAt=now;sync()}
  if(H.phase==="talk"){const q=H.qs.find(q=>!q.ans); if(q&&now>=q.end){answer(q,"hush");return sync()}}
  if(!H.end||now<H.end) return;
  if(H.phase==="peek") openTalk(); else if(H.phase==="talk") openBids(); else if(H.phase==="bid") sold(); else if(H.phase==="bank") nextRound(); else if(H.wait) settle(); else return;
  sync();
}
const last=()=>H.mode==="chaos"&&H.total>1&&H.round===H.total-1;
function pickEvent(){
  if(last()){H.opts=null;return "bank"}
  const n={}; H.w.forEach(w=>{if(w.ov)n[w.ov]=(n[w.ov]||0)+1;w.ov=""});
  const top=Math.max(0,...Object.values(n)); H.opts=null;
  if(top) return pick(Object.keys(n).filter(k=>n[k]===top));
  return H.round>0&&Math.random()<.5?pick(RANDOM_EV):"";
}
function draw(){if(!H.deck.length)H.deck=shuffle([...ITEMS]);return H.deck.pop()}
function nextRound(){
  if(H.round+1>=H.total){H.insider=-1;H.ev="";H.titles=titles();return phase("end",0)}
  // Перед «Ва-банком» усі бачать, хто на якому місці
  if(H.mode==="chaos"&&H.total>1&&H.round+2===H.total&&H.phase!=="bank"){H.ev="";return phase("bank",SHOWDOWN)}
  H.round++; if(H.round>0) H.p.forEach(p=>p.money+=PAY);
  if(H.round>0&&H.round%3===0) H.p.forEach(p=>{if(p.cards.length<3)p.cards.push(pick(Object.keys(CARDS).filter(k=>!p.cards.includes(k))))});
  do H.insider=(H.insider+1)%H.p.length; while(!H.p[H.insider].on||H.p[H.insider].bot);
  H.ev=pickEvent(); H.items=H.ev==="two"?[draw(),draw()]:[draw()];
  Object.assign(H,{seller:Math.random()<.5,hint:"",truth:null,votes:{},det:{},qs:[],used:{},spy:{},on:{shield:{},mask:{},insure:{}},sealed:{},price:0,lead:-1});
  phase("peek",PEEK);
}
// Повертає копію предмета; out: скільки він дав, reels: що випало на барабанах
function useItem(it,b,price,m,ins,wasPoor){
  const r={...it}, gain=n=>{r.out=n;b.money=Math.max(0,b.money+n)}, take=(p,n)=>{const x=Math.min(n,p.money);p.money-=x;b.money+=x};
  if(it.fx==="slot"){
    const x=Math.random(); let s=x<.1?["💎","💎","💎"]:["🍒","🍒","🍒"];
    if(x>=.5) do s=[0,1,2].map(()=>pick(REELS.slot)); while(s[0]===s[1]&&s[1]===s[2]);
    r.reels=s; gain((x<.1?2000:x<.5?1000:-500)*m);
  }
  else if(it.fx==="dice"){const n=1+Math.floor(Math.random()*6);r.reels=[REELS.dice[n-1]];gain(n*150*m)}
  else if(it.fx==="pig") gain(Math.min(1500,200+100*H.round)*m);
  else if(it.fx==="poor") gain((wasPoor?900:100)*m);
  else if(it.fx==="mirror") [b.money,ins.money]=[ins.money,b.money];
  else if(it.fx==="back") b.money+=price*m;
  else if(it.fx==="party") H.p.forEach(p=>p.money+=200*m);
  else if(it.fx==="sue") take(ins,400*m);
  else if(it.fx==="magnet") take(H.p.filter(p=>p!==b).sort((x,y)=>y.money-x.money)[0],300*m);
  else if(it.fx==="tax") b.money-=Math.round(b.money/4*m);
  else if(it.fx==="boom") b.money+=price*2*m;
  else if(it.fx==="rob") H.p.forEach(p=>{if(p!==b){const x=Math.min(150*m,p.money);p.money-=x;b.money+=x}});
  else if(it.fx==="gift") H.p.forEach(p=>{if(p!==b){const x=Math.min(100*m,b.money);b.money-=x;p.money+=x}});
  else b.money=Math.max(0,b.money+it.v*m);
  return r;
}
function sold(){
  if(H.ev==="blind"){
    const s=Object.entries(H.sealed).map(([i,x])=>({i:+i,...x})).filter(x=>x.to>0).sort((a,b)=>b.to-a.to||a.at-b.at)[0];
    H.price=s?s.to:0; H.lead=s?s.i:-1;
  }
  const p=H.p[H.lead];
  if(!p||!H.items.some(x=>x.fx==="slot")) return settle();
  // Автомат чекає, доки покупець смикне ричаг. Результату ще немає ні в кого; якщо покупця немає, ричаг спрацює сам
  H.wait=true; H.last={wait:true,hint:H.hint,truth:H.truth,price:H.price,lead:H.lead,items:H.items,m:mult(),seller:H.seller,reward:reward()};
  phase("reveal",p.bot||!p.on?3:PULL);
}
const reward=()=>H.seller?Math.round(H.price/2):Math.max(0,400-Math.round(H.price/2));
function settle(){
  const {price,lead,truth}=H, m=mult(), before=H.p.map(p=>p.money), ins=H.p[H.insider]; let items=H.items, insured=0;
  if(lead>=0){
    const b=H.p[lead]; b.money-=price; items=items.map(it=>useItem(it,b,price,m,ins,before[lead]===Math.min(...before)));
    if(H.on.insure[lead]&&b.money<before[lead]){insured=Math.round((before[lead]-b.money)/2);b.money+=insured}
    const d=b.money-before[lead]; b.st.best=Math.max(b.st.best,d); b.st.worst=Math.min(b.st.worst,d);
  }
  const deal=lead>=0?H.p[lead].money-before[lead]:0, paid=reward();
  ins.money+=paid;
  if(truth!==null) for(const [i,yes] of Object.entries(H.votes)){
    const p=H.p[i]; if(yes===truth){p.money+=VOTE;p.st.right++}else{p.st.wrong++;ins.money+=FOOL;ins.st.fooled++}
  }
  const extra=H.mode==="chaos"?chaos(price,lead,deal):{};
  H.last={...extra,hint:H.hint,truth,price,lead,items,m,insured,seller:H.seller,reward:paid,pulled:!!H.wait,deal,votes:{...H.votes},diff:H.p.map((p,i)=>p.money-before[i])};
  H.wait=false; H.opts=H.w.length&&H.round+1<H.total&&!(H.mode==="chaos"&&H.round+2===H.total)?shuffle([...RANDOM_EV]).slice(0,3):null;
  phase("reveal",0);
}
function newTask(p){if(!p.bot)p.task={k:pick(Object.keys(TASKS).filter(k=>!p.task||k!==p.task.k)),n:0}}
// Полиці й таємні завдання: рахуються раз, коли раунд уже розрахований
function chaos(price,lead,deal){
  const sets=[], tasks=[], yes=Object.values(H.votes).filter(x=>x).length;
  if(lead>=0) for(const {kind} of H.items) if(kind){
    const p=H.p[lead], s=p.shelf; s[kind]=(s[kind]||0)+1;
    if(s[kind]===3){delete s[kind];p.money+=SETPAY;sets.push({i:lead,k:kind})}
  }
  H.p.forEach((p,i)=>{
    const t=p.task; if(!t) return;
    const won=lead===i, ins=i===H.insider;
    t.n+=Number({
      junk:won&&H.items.some(x=>x.v<0), lie:ins&&H.truth===false?yes:0, cheap:won&&price<200, rich:won&&price>=600,
      guess:H.truth!==null&&H.votes[i]===H.truth, special:won&&H.items.some(x=>x.fx), high:ins&&price>=500, low:ins&&price<=100,
      cards:!!H.used[i], pass:won?-t.n:!ins, profit:won&&deal>=500
    }[t.k]);
    if(t.n<TASKS[t.k]) return;
    p.money+=TASKPAY; p.st.tasks++; tasks.push({i,k:t.k}); newTask(p);
  });
  return {sets,tasks};
}
function titles(){
  const out=[], best=(k,f)=>{const top=Math.max(...H.p.map(f)); if(top>0) out.push({k,i:H.p.findIndex(p=>f(p)===top),n:top})};
  best("tLiar",p=>p.st.fooled); best("tNaive",p=>p.st.wrong); best("tSleuth",p=>p.st.right); best("tShark",p=>p.st.best); best("tJunk",p=>-p.st.worst); best("tTask",p=>p.st.tasks);
  return out;
}
// Кожен отримує лише те, що йому можна знати. w: глядач, він бачить ящик, але не код гравців
function viewFor(i,w){
  const ph=H.phase, now=Date.now(), me=H.p[i], live=["peek","talk","bid"].includes(ph);
  const v={phase:ph,mode:H.mode,me:i,room:w?H.watch:room,round:H.round,total:H.total,rounds:H.rounds,size:H.size,insider:H.insider,price:H.price,lead:H.lead,span:H.span||0,ev:H.ev,fans:H.w.length,
    left:H.end?Math.max(0,H.end-now):0,p:H.p.map(p=>({name:p.name,money:p.money,on:p.on,av:p.av,hat:p.hat,bot:!!p.bot,sh:p.shelf||{},fz:Math.max(0,(p.frozen||0)-now)}))};
  if(i===0) v.watch=H.watch;
  if(!w&&ph!=="lobby"&&ph!=="end") v.cards=me.cards;
  // Завдання знає лише той, хто його отримав, і глядачі
  if(H.mode==="chaos"&&ph!=="lobby"&&ph!=="end"){if(w)v.tasks=H.p.map((p,i)=>({i,...p.task})).filter(t=>t.k);else v.task=me.task}
  // Лідера в масці бачить лише він сам
  if(ph==="bid"&&H.lead>=0&&H.lead!==i&&H.on.mask[H.lead]) v.lead=-2;
  if(ph==="talk"||ph==="bid") v.hint=H.hint;
  if(live&&(w||i===H.insider)) v.secret={items:H.ev==="fog"&&!w?null:H.items,m:mult(),seller:H.seller,truth:H.truth};
  if(ph==="talk"){
    v.canVote=H.truth!==null; v.votes=Object.keys(H.votes).length;
    if(!w){v.vote=H.votes[i];v.canDet=me.det;v.det=H.det[i];v.asked=H.qs.some(q=>q.i===i)}
    const q=H.qs.find(q=>!q.ans)||H.qs[H.qs.length-1]; if(q) v.q={i:q.i,text:q.text,ans:q.ans,left:Math.max(0,q.end-now)};
  }
  if(ph==="bid"&&!w&&i!==H.insider){v.used=!!H.used[i];v.spy=H.spy[i];v.on=Object.keys(H.on).filter(k=>H.on[k][i]);v.seal=H.sealed[i]?H.sealed[i].to:0}
  if(ph==="reveal"){
    v.last=H.last;
    if(H.opts) v.opts=H.opts.map(k=>({k,n:H.w.filter(x=>x.ov===k).length}));
  }
  if(ph==="end") v.titles=H.titles;
  return v;
}
function sync(){
  H.p.forEach((p,i)=>{if(p.conn&&p.conn.open)p.conn.send({t:"view",v:viewFor(i)})});
  if(H.w.length) onAir({t:"view",v:viewFor(-1,true)});
  render(viewFor(0));
}

/* ===== Глядач ===== */
async function watchRoom(code){
  room=code; net("connecting"); const id=rand(14); let seen=Date.now(), c=null;
  const stop=k=>{clearInterval(t);clearInterval(hi);if(c)c.end(true);c=null;fan=null;leave=null;V=null;key="";net("");home(k)};
  const say=m=>{if(c&&c.connected)c.publish(PREFIX+code+"/in",JSON.stringify({...m,id}))};
  let t=0, hi=0;
  try{
    c=await dial(code[0],PREFIX+code+"/out",m=>{
      seen=Date.now(); if(m.t==="bye"){room=asked="";stop("byeHost")} else if(m.t==="view"){net("");render(m.v)} else if(V){if(m.t==="ping")net("");else incoming(m)}
    });
  }catch(e){return stop("eNet")}
  fan=say; leave=()=>stop(""); seen=Date.now(); say({a:"hi",first:true}); hi=setInterval(()=>say({a:"hi",first:!V}),5000);
  t=setInterval(()=>{if(Date.now()-seen>12000){if(!V)stop("eNoRoom");else net("lost")}},1000);
}
let fan=null;

/* ===== Гість ===== */
function joinRoom(code){
  if(code.length===6) return watchRoom(code);
  room=code; net("connecting"); let stopped=false, lastSeen=Date.now(), retry=null, relay=false, got=false, tries=0;
  const fail=t=>{
    if(stopped) return; stopped=true; clearInterval(watch); clearTimeout(retry); const p=peer, c=link;
    if(c&&c.open) c.send({t:"leave"}); setTimeout(()=>{if(c)c.close();p.destroy()},400);
    link=null;V=null;leave=null;key="";net("");home(t);
  };
  leave=()=>fail("");
  const again=()=>{if(stopped||retry)return;net("lost");retry=setTimeout(()=>{retry=null;connect()},2500)};
  // Спроба не вдалася: пробуємо інший шлях, напряму або через сервер
  const miss=()=>{
    if(stopped||retry) return; tries++; relay=!relay; lastSeen=Date.now();
    if(V) again(); else if(tries>=2) fail("eHost"); else connect();
  };
  function connect(){
    if(stopped) return;
    if(!relay&&!peer.open){if(peer.disconnected&&!peer.destroyed)try{peer.reconnect()}catch(e){} relay=true}
    const old=link, c=link=relay?relayJoin(room):peer.connect(ROOMS+room,{reliable:true}); lastSeen=Date.now(); got=false;
    if(old) old.close();
    c.on("open",()=>c.send({t:"join",name:myName,token,av:look[0],hat:look[1]}));
    c.on("data",m=>{
      if(c!==link||!m) return; lastSeen=Date.now(); got=true;
      if(m.t==="view"){net("");render(m.v)} else if(m.t==="ping") c.send({t:"pong"}); else if(m.t==="no") fail(m.text); else if(m.t==="bye"){room=asked="";fail("byeHost")} else incoming(m);
    });
    c.on("close",()=>{if(c===link)again()});
    c.on("error",()=>{if(c===link&&!got)miss()});
  }
  peer=new Peer(ICE); let first=true;
  peer.on("open",()=>{if(first){first=false;if(!link)connect()}});
  peer.on("error",e=>{if(stopped||relay)return; if(!V&&e.type==="peer-unavailable") fail("eNoRoom"); else if(!got||!link.open) miss()});
  const watch=setInterval(()=>{
    if(retry||Date.now()-lastSeen<(got?15000:relay?15000:7000)) return;
    if(got) again(); else miss();
  },1000);
}
function send(m){
  if(fan) return fan(m);
  m.t="act"; if(H){if(act(0,m))sync()} else if(link&&link.open) link.send(m)}
