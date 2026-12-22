/* ===== Правила гри: доступні будь-коли, числа беруться з тих самих сталих, що й сама гра ===== */
const helpBtn=$("help");
helpBtn.onclick=()=>{
  const line=(icon,name,text)=>el("div",{class:"rl"},el("span",{class:"ic"},icon),el("div",{},...(name?[el("b",{},name)]:[]),el("div",{},text)));
  const part=(k,...kids)=>el("section",{},el("h3",{},L(k)),...kids), card=c=>line(CARDS[c],L(c),L(c+"D"));
  const d=el("dialog",{class:"look guide",ariaLabel:L("rules")}), mine=V&&V.cards&&V.cards.length?[part("ruMine",...V.cards.map(card))]:[];
  d.append(el("h2",{},L("rules")),line("🏆","",L("ruGoal",START)),...mine,
    part("ruRound",...["🎩","🤔","🔨","📦"].map((x,i)=>line(x,"",L("ru"+(i+1))))),
    part("ruEarn",line("💎","",L("ruE1")),line("🔎","",L("ruE2",VOTE,FOOL)),line("🤫","",L("ruE3")),line("💰","",L("ruE4",PAY))),
    ...(V&&V.mode!=="chaos"?[]:[part("ruChaos",line("🎯",L("task"),L("ruTask",TASKPAY)),line("🗄️",L("ruSet"),L("ruSetD",SETPAY)+" "+Object.keys(KINDS).map(k=>KINDS[k]+" "+L("k_"+k)).join(", ")),line(EV.bank,L("bank"),L("bankD")))]),
    part("ruEvents",...RANDOM_EV.map(k=>line(EV[k],L(k),L(k+"D")))),
    part("ruCards",el("p",{class:"dim"},L("ruCardsD")),...Object.keys(CARDS).map(card)),
    part("ruItems",...ITEMS.filter(x=>x.fx).map(x=>line(x.e,itemName(x),L(x.fx)))),
    el("div",{class:"shut-r"},btn(L("done"),()=>d.close())));
  d.onclick=e=>{if(e.target===d)d.close()}; d.onclose=()=>d.remove();
  document.body.append(d); d.showModal(); d.scrollTop=0;
};
