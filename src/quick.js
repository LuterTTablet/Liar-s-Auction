/* ===== Швидкий чат ===== */
// Рядок: мем, він однаковий усіма мовами. Масив: переклади в порядку uk, en, de, fr, pl, zh.
// Мережею йде номер фрази, тож нові дописуй лише в кінець
const QUICK=["Say wallahi bro","Trust me bro","Source: trust me","Bro is cooking 🔥","Let him cook","Ain't no way 💀","That's cap 🧢","Emotional damage!","Bruh","Sus 📮","GG EZ","Skill issue",
["Клянусь мамою!","I swear on my mum!","Ich schwör auf meine Mutter!","Je le jure sur ma mère !","Przysięgam na mamę!","我拿我妈发誓！"],
["Клянусь мамою, там діамант","I swear on my mum, it's a diamond","Ich schwör auf meine Mutter, da ist ein Diamant drin","Sur ma mère, c'est un diamant","Przysięgam na mamę, tam jest diament","我拿我妈发誓，里面是钻石"],
["Повір мені, бро","Believe me, bro","Glaub mir, Bro","Crois-moi, frérot","Uwierz mi, bro","相信我，兄弟"],
["Він бреше!","He's lying!","Er lügt!","Il ment !","On kłamie!","他在撒谎！"],
["Не беріть, там сміття","Don't buy it, it's trash","Finger weg, das ist Schrott","N'achetez pas, c'est de la camelote","Nie bierzcie, to śmieć","别买，里面是垃圾"],
["Я б узяв","I'd buy it","Ich würd's nehmen","Moi, je le prendrais","Ja bym brał","换我就买了"],
["Це пастка","It's a trap","Das ist eine Falle","C'est un piège","To pułapka","这是陷阱"],
["Дід казав брати","Grandpa said to buy it","Opa hat gesagt: kaufen","Papi a dit d'acheter","Dziadek kazał brać","爷爷说了要买"],
["Я на цьому квартиру втратив","I lost my flat on one of these","Dafür ging meine Wohnung drauf","J'y ai laissé mon appart","Przez to poszło moje mieszkanie","我为这个把房子都赔了"],
["Мені вже погано від цих цін","These prices make me sick","Mir wird schlecht bei den Preisen","Ces prix me rendent malade","Słabo mi od tych cen","这价格看得我头晕"],
["Бери, потім подякуєш","Take it, thank me later","Nimm's, danken kannst du später","Prends, tu me remercieras","Bierz, podziękujesz później","拿下吧，以后你会谢我"],
["Я взагалі ніколи не брешу","I never lie. Ever","Ich lüge nie. Wirklich nie","Moi, je ne mens jamais","Ja w ogóle nigdy nie kłamię","我从来不撒谎"]
];
const QMAX=12, QLEN=60, QDEF=[0,1,5,6,10,12,15,16,18,19,20,22];
const phrase=e=>typeof e==="string"?e:Array.isArray(QUICK[e])?QUICK[e][Object.keys(LANGS).indexOf(LANG)]:QUICK[e];
// panel: що на панелі й у якому порядку (номер або власний текст); own: усі власні фрази
const mine=(()=>{
  let s=null; try{s=JSON.parse(keep.get("la-quick"))}catch(e){}
  if(!s||!Array.isArray(s.panel)||!Array.isArray(s.own)) return {panel:[...QDEF],own:[]};
  const own=[...new Set(s.own.filter(x=>typeof x==="string"&&x.trim()).map(x=>x.slice(0,QLEN)))];
  return {own,panel:[...new Set(s.panel)].filter(x=>typeof x==="string"?own.includes(x):Number.isInteger(x)&&x>=0&&x<QUICK.length).slice(0,QMAX)};
})();
const quickBox=el("div",{id:"quick",hidden:true}), quickBtn=el("button",{id:"qb",type:"button",ariaExpanded:"false",onclick:()=>openQuick(quickBox.hidden)},"⚡");
$("chat").append(quickBox);
function openQuick(on){
  quickBox.hidden=!on; quickBtn.ariaExpanded=String(on); if(!on) return;
  openChat(false);
  quickBox.replaceChildren(...mine.panel.map(e=>btn(phrase(e),()=>{send(typeof e==="string"?{a:"chat",text:e}:{a:"quick",q:e});openQuick(false)})),btn("⚙️ "+L("qSet"),()=>{openQuick(false);quickSettings()},"set"));
}
addEventListener("pointerdown",e=>{if(!quickBox.hidden&&!quickBox.contains(e.target)&&!quickBtn.contains(e.target))openQuick(false)});
addEventListener("keydown",e=>{if(e.key==="Escape"&&!quickBox.hidden){openQuick(false);quickBtn.focus()}});
function quickSettings(){
  const d=el("dialog",{class:"look guide",ariaLabel:L("quick")}), on=el("div"), off=el("div"), count=el("h3"), msg=el("p",{class:"bad",role:"alert"});
  const save=()=>{keep.set("la-quick",JSON.stringify(mine));msg.textContent="";draw()};
  const act=(icon,name,f,no)=>{const b=btn(icon,f,"alt");b.ariaLabel=b.title=L(name);b.disabled=!!no;return b};
  const row=(e,...b)=>el("div",{class:"qrow"},el("span",{},phrase(e)),...b);
  const put=e=>{if(mine.panel.length>=QMAX){msg.textContent=L("qFull",QMAX);return false} mine.panel.push(e);return true};
  const swap=(i,j)=>{const p=mine.panel;[p[i],p[j]]=[p[j],p[i]];save();const b=on.children[j].querySelectorAll("button")[j<i?0:1];(b.disabled?on.children[j].querySelector("button:not(:disabled)"):b).focus()};
  const draw=()=>{
    const p=mine.panel; count.textContent=L("qPanel")+` ${p.length}/${QMAX}`;
    on.replaceChildren(...p.map((e,i)=>row(e,act("↑","qUp",()=>swap(i,i-1),!i),act("↓","qDown",()=>swap(i,i+1),i===p.length-1),act("−","qOff",()=>{p.splice(i,1);save()}))));
    off.replaceChildren(...[...mine.own,...QUICK.keys()].filter(e=>!p.includes(e)).map(e=>row(e,...(typeof e==="string"?[act("🗑️","qDel",()=>{mine.own=mine.own.filter(x=>x!==e);save()})]:[]),act("+","qOn",()=>{if(put(e))save()}))));
  };
  const box=el("input",{class:"field",maxLength:QLEN,placeholder:L("qPh"),ariaLabel:L("qPh"),autocomplete:"off"});
  const add=el("form",{class:"qadd",onsubmit:e=>{
    e.preventDefault(); const t=box.value.trim(); if(!t||mine.own.includes(t)) return;
    // Якщо панель повна, фраза все одно збережеться нижче, у запасі
    mine.own.unshift(t); const ok=mine.panel.length<QMAX; if(ok) mine.panel.push(t); box.value=""; save(); if(!ok) msg.textContent=L("qFull",QMAX);
  }},box,el("button",{},L("qAdd")));
  d.append(el("h2",{},L("quick")),el("p",{class:"dim"},L("qHelp")),add,msg,count,on,el("h3",{},L("qMore")),off,
    el("div",{class:"shut-r"},btn(L("qReset"),()=>{mine.panel=[...QDEF];save()},"alt")," ",btn(L("done"),()=>d.close())));
  draw(); d.onclick=e=>{if(e.target===d)d.close()}; d.onclose=()=>d.remove(); document.body.append(d); d.showModal(); d.scrollTop=0;
}
