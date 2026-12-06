{
/* =============== IDIOMA =============== */
const LANGS=['es','ru','en'],LBL=['ES','RU','EN'];
let LI=0;
try{const l=localStorage.getItem('paselibre_lang');if(l&&LANGS.includes(l))LI=LANGS.indexOf(l);else{const n=(navigator.language||'').slice(0,2).toLowerCase();if(n==='ru')LI=1;else if(n==='en')LI=2}}catch(e){}
let S=null,draft=[],view='rat',sel=0,tab='sheet',reveal={},CA=[],ROLLING=false;
const DC={cur:'EUR',acc:'ES',mode:'comp',len:'normal',auto:'0',reg:'MIX'};
let DB=null,NET='claude',SEAT=null,UNSUB=null,lastVer=0,writing=false,again=false;
const L=x=>Array.isArray(x)?(x[LI]!=null?x[LI]:x[0]):x;
function t(x){let s=L(x);if(s==null)return '';s=String(s);if(LI===0){const A=ACC[(S&&S.cfg&&S.cfg.acc)||DC.acc]||ACC.ES;s=s.replace(/\{([a-z]+)\}/g,(a,k)=>A[k]||a)}return s}
function T(a,...v){return t(a).replace(/\{(\d+)\}/g,(m,i)=>v[+i]!=null?v[+i]:'')}
function ML(fn){const s=LI,o=[];for(let i=0;i<3;i++){LI=i;let r='';try{r=fn()}catch(e){}o.push(r)}LI=s;return o}
const W={sueldo:['{sueldo}','зарплата','salary'],laburo:['{laburo}','работа','job'],guita:['{guita}','деньги','money']};
const COLORS=['#e8574a','#3b8fd9','#f4a32c','#8a5cd6','#2fae7a','#e0559c'];
const GOAL={rapido:25000,normal:50000,largo:100000};
const SHORT={opp:['Oport.','Шанс','Opport.'],imp:['Imprev.','Беда','Setback']};
const MK={};MKT.forEach(m=>MK[m.s]=m);
const TECH=['AAPL','MSFT','NVDA','GOOG','META','TSLA','MELI'],CRYPTO=['BTC','ETH','SOL','DOGE'];
const BK={};BOOKS.forEach(b=>BK[b.id]=b);
const has=(p,id)=>(p.books||[]).includes(id);
const KEY='paselibre_v4';
const SEATKEY=c=>'paselibre_seat_'+c;

/* =============== UTILIDADES =============== */
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const F=()=>CUR[S.cfg.cur].f;
const M=x=>Math.round(x*F());
const B=()=>({rapido:2,normal:1.5,largo:1}[S.cfg.len]||1);
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const grp=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
function fmt(v){const c=CUR[S.cfg.cur];const n=grp(Math.round(Math.abs(v)));return (v<0?'−':'')+(c.pre?c.s+' '+n:n+' '+c.s)}
function usd(v){if(v>=100)return 'US$ '+grp(Math.round(v));if(v>=1)return 'US$ '+v.toFixed(2).replace('.',',');return 'US$ '+v.toFixed(4).replace('.',',')}
const pct=x=>(x>=0?'+':'−')+Math.abs(x*100).toFixed(1).replace('.',',')+'%';
const clamp=v=>Math.max(0,Math.min(10,v));
const d6=()=>1+Math.floor(Math.random()*6);
const gauss=()=>{let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
function shuffle(n){const a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function draw(name,arr){const reg=S.cfg.reg||'MIX';const pool=arr.filter(c=>!c||!c.reg||reg==='MIX'||c.reg===reg);if(!S.decks[name]||!S.decks[name].length||S.decks[name].some(i=>i>=pool.length))S.decks[name]=shuffle(pool.length);return pool[S.decks[name].pop()]}
function toast(m){let w=$('toasts');if(!w){w=document.createElement('div');w.id='toasts';document.body.appendChild(w)}const d=document.createElement('div');d.className='toast';d.textContent=m;w.appendChild(d);setTimeout(()=>d.remove(),3600)}
function log(m){S.log.unshift(typeof m==='function'?ML(m):m);S.log=S.log.slice(0,40)}
const cur=()=>S.players[S.turn];
const pn=p=>t(p.pn);
const isMine=()=>!S||!S.online||SEAT===S.turn;

/* =============== GUARDAR Y SINCRONIZAR =============== */
function save(force){if(!S)return;
  if(S.online){if(force||isMine()){S.ver=(S.ver||0)+1;lastVer=S.ver;push()}return}
  try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function push(){if(!DB||!S||!S.online)return;if(writing){again=true;return}writing=true;
  let p;try{p=DB.doc('games/'+S.code).set({ver:S.ver,state:JSON.stringify(S),at:Date.now()})}catch(e){p=Promise.reject(e)}
  p.catch(e=>{const c=e&&e.code;toast(c==='invalid_argument'?T(['No tenés permiso para jugar en esta partida: el dueño tiene que compartirte la página como Editor.','У вас нет прав на ходы в этой игре: владелец должен открыть вам доступ «Редактор».',"You can't play moves here: the owner must share the page with you as Editor."]):T(['No se pudo guardar online ({0}).','Не удалось сохранить онлайн ({0}).','Could not save online ({0}).'],c||'?'))})
   .finally(()=>{writing=false;if(again){again=false;push()}})}
const noDb=()=>NET==='p2p'?T(['Para jugar online necesitás conexión a internet. Recargá la página.','Для онлайн-игры нужен интернет. Обновите страницу.','Online play needs an internet connection. Reload the page.']):T(['El modo online solo funciona en la página publicada, con la sesión de Claude iniciada.','Онлайн-режим работает только на опубликованной странице при входе в Claude.','Online mode only works on the published page while signed in to Claude.']);
const gameLink=()=>{try{return location.href.split('#')[0]+'#'+S.code}catch(e){return S.code}};
function newCode(){const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let s='';for(let i=0;i<5;i++)s+=A[Math.floor(Math.random()*A.length)];return s}
function join(code){code=String(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
  if(code.length<4)return toast(T(['Poné el código de la partida.','Введите код игры.','Enter the game code.']));
  if(!DB)return toast(noDb());
  if(UNSUB){try{UNSUB()}catch(e){}UNSUB=null}
  let got=false;const tm=setTimeout(()=>{if(!got)toast(T(['Todavía no encuentro la partida… revisá tu conexión.','Пока не удаётся найти игру… проверьте соединение.','Still looking for the game… check your connection.']))},10000);
  try{UNSUB=DB.doc('games/'+code).onSnapshot(snap=>{
    if(!snap.exists){if(!snap.metadata||!snap.metadata.fromCache){got=true;clearTimeout(tm);if(!S||S.code!==code)toast(T(['No hay ninguna partida con el código {0}.','Игры с кодом {0} нет.','There is no game with code {0}.'],code))}return}
    got=true;clearTimeout(tm);const d=snap.data();if(!d||typeof d.state!=='string')return;
    if(S&&S.code===code&&(+d.ver||0)<=lastVer)return;
    let ns;try{ns=JSON.parse(d.state)}catch(e){return}
    if(!ns||!Array.isArray(ns.players)||!ns.cfg||!CUR[ns.cfg.cur])return;
    lastVer=+d.ver||0;remote(ns)},
   e=>{clearTimeout(tm);toast(T(['Se cortó la conexión con la partida. Volvé a entrar con el código.','Соединение с игрой прервалось. Войдите снова по коду.','Lost connection to the game. Join again with the code.']))})}
  catch(e){clearTimeout(tm);toast(noDb())}}
let SUMTOP=null;
function turnRecap(old,ns){
  if(!old||old.code!==ns.code){SUMTOP=JSON.stringify(ns.log[0]);return}
  if(old.turn===ns.turn&&old.round===ns.round)return;
  const acted=old.players[old.turn],items=[];
  for(const e of ns.log){if(JSON.stringify(e)===SUMTOP||items.length>=12)break;items.push(e)}
  SUMTOP=JSON.stringify(ns.log[0]);
  if(!acted||acted.id===SEAT||!items.length||ns.over)return;
  setTimeout(()=>{if($('ov').classList.contains('on'))return;
    card({c:acted.color||'#13594e',kind:T(['Turno de {0}','Ход: {0}','{0}\'s turn'],esc(acted.name)),title:T(['Lo que pasó','Что произошло','What happened']),
      body:`<ul class="recap">${items.slice().reverse().map(e=>`<li>${esc(L(e))}</li>`).join('')}</ul>`,
      acts:[{l:isMine()?T(['¡Ahora me toca!','Теперь мой ход!','My turn now!']):T(['Seguir','Дальше','Continue']),cls:'gold',f:closeCard}]})},300)}
function remote(ns){const old=S,wasMine=!!(old&&old.code===ns.code&&isMine()),first=!old||old.code!==ns.code;S=ns;
  turnRecap(old,ns);
  if(first){try{localStorage.setItem('paselibre_last_online',ns.code)}catch(e){}}
  if(first){SEAT=null;try{const v=localStorage.getItem(SEATKEY(S.code));if(v!=null&&(+v===-1||S.players[+v]))SEAT=+v}catch(e){}
    try{location.hash=S.code}catch(e){}closeCard();showGame();if(SEAT==null)return pickSeat();}
  view=cur().fast?'fast':'rat';
  if(!first&&isMine()&&!wasMine&&!S.over){sel=SEAT;toast(T(['¡Te toca, {0}!','Ваш ход, {0}!','Your turn, {0}!'],cur().name));clack(4)}
  render();
  if(S.over&&!(old&&old.over)&&!first)summary()}
function pickSeat(after){
  card({c:'#13594e',kind:T(['Partida {0}','Игра {0}','Game {0}'],S.code),title:T(['¿Quién sos?','Кто вы?','Who are you?']),
    body:`<p>${T(['Elegí tu jugador. Cada uno juega desde su propio teléfono.','Выберите своего игрока. Каждый играет со своего телефона.','Pick your player. Everyone plays from their own phone.'])}</p>`,
    acts:S.players.map((p,i)=>({l:p.name,cls:'gold',f:()=>{SEAT=i;try{localStorage.setItem(SEATKEY(S.code),i)}catch(e){}sel=i;closeCard();render();if(after)after();else if(isMine())toast(T(['¡Te toca, {0}!','Ваш ход, {0}!','Your turn, {0}!'],p.name))}}))
      .concat(after?[]:[{l:T(['Solo mirar','Только смотреть','Just watch']),cls:'sec',f:()=>{SEAT=-1;try{localStorage.setItem(SEATKEY(S.code),-1)}catch(e){}closeCard();render()}}])})}
function shareCard(){const p2p=NET==='p2p';card({c:'#f4b52c',kind:T(['Partida online','Онлайн-игра','Online game']),title:T(['Código: {0}','Код: {0}','Code: {0}'],S.code),
  body:p2p?`<p>${T(['Mandales a los demás este link. Lo abren en el navegador (no hace falta instalar nada), eligen su idioma arriba y eligen quién son.','Отправьте остальным эту ссылку. Её открывают в браузере (ничего устанавливать не нужно), выбирают язык вверху и своего игрока.','Send the others this link. They open it in the browser (nothing to install), pick their language at the top and choose who they are.'])}</p><p class="q" style="word-break:break-all">${esc(gameLink())}</p>
  <p class="note">${T(['Importante: dejá esta página abierta en tu dispositivo mientras juegan; la partida vive acá. Si se te cierra, la vuelve a abrir cualquiera de los jugadores.','Важно: держите эту страницу открытой, пока играете, — игра хранится здесь. Если она закроется, игру продолжит любой из игроков.','Important: keep this page open on your device while you play; the game lives here. If it closes, any player can carry it on.'])}</p>`
  :`<p>${T(['Mandales a los demás el link de esta página (botón Compartir de Claude) y este código. Cada uno abre la página, elige su idioma arriba, pone el código en «Unirme» y elige quién es.','Отправьте остальным ссылку на эту страницу (кнопка «Поделиться» в Claude) и этот код. Каждый открывает страницу, выбирает язык вверху, вводит код в поле «Войти» и выбирает своего игрока.',"Send the others the link to this page (Claude's Share button) and this code. Each one opens the page, picks their language at the top, enters the code under “Join” and picks who they are."])}</p>
  <p class="note">${T(['Para que puedan mover fichas, compartí la página con cada persona como Editor.','Чтобы игроки могли ходить, откройте им доступ к странице как «Редактор».','So they can make moves, share the page with each person as Editor.'])}</p>`,
  acts:[{l:p2p?T(['Copiar link','Скопировать ссылку','Copy link']):T(['Copiar código','Скопировать код','Copy code']),cls:'sec',f:p2p?copyLink:copyCode},{l:T(['¡A jugar!','Играем!',"Let's play!"]),cls:'gold',f:()=>{closeCard();render()}}]})}
function copyLink(){const u=gameLink();try{navigator.clipboard.writeText(u).then(()=>toast(T(['Link copiado','Ссылка скопирована','Link copied'])),()=>toast(u))}catch(e){toast(u)}}
function copyCode(){try{navigator.clipboard.writeText(S.code).then(()=>toast(T(['Código copiado','Код скопирован','Code copied'])),()=>toast(S.code))}catch(e){toast(S.code)}}

/* =============== FINANZAS =============== */
const loanU=()=>M(1000);
const pL=s=>S.mk[s].p*S.fx;
const holdV=p=>Object.keys(p.port).reduce((a,s)=>a+p.port[s].q*pL(s),0);
const divs=p=>Math.round(Object.keys(p.port).reduce((a,s)=>a+p.port[s].q*pL(s)*MK[s].d/12,0));
const passive=p=>p.assets.reduce((a,x)=>a+Math.max(0,x.cf||0),0)+(p.pbase||0)+divs(p);
function expenses(p){let e=0;for(const k in p.e)e+=p.e[k];e+=p.kids*p.kid+p.loan*loanU()*0.1;for(const x of p.extra)e+=x.m;for(const a of p.assets)if(a.cf<0)e-=a.cf;return Math.round(e)}
const income=p=>p.sal+passive(p);
const flow=p=>income(p)-expenses(p);
const freePct=p=>Math.max(0,Math.min(100,Math.round(passive(p)/Math.max(1,expenses(p))*100)));
const assetsV=p=>p.assets.reduce((a,x)=>a+(x.cost||0),0)+holdV(p);
const liabV=p=>Object.values(p.debts).reduce((a,b)=>a+b,0)+p.loan*loanU()+p.extra.reduce((a,x)=>a+(x.d||0),0)+p.assets.reduce((a,x)=>a+(x.mort||0),0);
const netW=p=>Math.round(p.cash+assetsV(p)-liabV(p));
function quad(p){if(p.fast||passive(p)>p.sal*0.5)return 'I';if(p.assets.some(a=>(a.key==='neg'&&a.sys)||a.key==='edif'))return 'D';if(p.assets.some(a=>a.key==='neg'))return 'A';return p.q}
const cush=p=>p.cash/Math.max(1,expenses(p));
function addMet(p,m){if(!m)return;for(const k in m)p.met[k]=clamp(p.met[k]+m[k])}
function metTxt(m){if(!m)return '';return Object.keys(m).map(k=>(m[k]>0?'+':'')+m[k]+' '+t(METN[k])).join(', ')}
function borrow(p,n,silent){p.loan+=n;p.cash+=n*loanU();if(!silent)log(()=>T(['{0} pidió {1} al banco (le cuesta {2} por mes).','{0} взял(а) в банке {1} (стоит {2} в месяц).','{0} borrowed {1} from the bank (costs {2} per month).'],p.name,fmt(n*loanU()),fmt(n*loanU()*0.1)))}
function pay(p,amt){p.cash-=amt;if(p.cash<0){const n=Math.ceil(-p.cash/loanU());borrow(p,n,true);log(()=>T(['{0} no tenía efectivo: el banco le prestó {1}.','У {0} не было наличных: банк выдал кредит {1}.','{0} had no cash: the bank lent {1}.'],p.name,fmt(n*loanU())));toast(T(['{0}: préstamo automático de {1}','{0}: автоматический кредит {1}','{0}: automatic loan of {1}'],p.name,fmt(n*loanU())));return n}return 0}
function decide(p,v){if(v==='good')p.dec.g++;else if(v==='bad')p.dec.b++}

/* =============== MERCADO =============== */
function initMarket(){S.mk={};MKT.forEach(m=>S.mk[m.s]={p:m.p,h:[m.p]});S.fx=CUR[S.cfg.cur].fx;S.fxh=[S.fx]}
function shock(sh){for(const k in sh){const list=k==='TECH'?TECH:k==='CRYPTO'?CRYPTO:k==='ALL'?MKT.filter(m=>!m.g&&m.s!=='USD'&&m.s!=='USDC').map(m=>m.s):[k];
  list.forEach(s=>{S.mk[s].p=Math.max(S.mk[s].p*(1+sh[k]),MK[s].p*.02);S.mk[s].h[S.mk[s].h.length-1]=S.mk[s].p})}renderTicker()}
function monthTick(){MKT.forEach(m=>{const o=S.mk[m.s];if(m.v>0){const drift=m.c==='C'?.004:.006;o.p=Math.max(o.p*Math.exp(drift+m.v*gauss()-m.v*m.v/2),m.p*.02)}o.h.push(o.p);if(o.h.length>24)o.h.shift()});
  const c=CUR[S.cfg.cur];if(c.fv)S.fx=S.fx*Math.exp(c.fd+c.fv*gauss());S.fxh.push(S.fx);if(S.fxh.length>24)S.fxh.shift();renderTicker()}
const chg=(s,n)=>{const h=S.mk[s].h;const a=h[Math.max(0,h.length-1-n)];return S.mk[s].p/a-1};
function renderTicker(){if(!S){$('ticker').classList.remove('on');return}const items=MKT.filter(m=>m.s!=='USD').map(m=>{const c=chg(m.s,1);return `<span><b>${m.s}</b> ${usd(S.mk[m.s].p)} <b class="${c>=0?'pos':'neg'}">${pct(c)}</b></span>`}).join('')
  +(S.cfg.cur!=='USD'?`<span><b>${T(['Dólar','Доллар','Dollar'])}</b> ${fmt(S.fx)}</span>`:'');$('ticker').innerHTML=`<div>${items}${items}</div>`;$('ticker').classList.add('on')}
function spark(h){const w=300,ht=60,mn=Math.min(...h),mx=Math.max(...h),r=mx-mn||1;const pts=h.map((v,i)=>`${(i/(Math.max(1,h.length-1))*w).toFixed(1)},${(ht-4-(v-mn)/r*(ht-8)).toFixed(1)}`).join(' ');
  const up=h[h.length-1]>=h[0];return `<svg class="spark" viewBox="0 0 ${w} ${ht}" preserveAspectRatio="none"><polyline points="${pts}" fill="none" stroke="${up?'#1f8a4c':'#c8382b'}" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>`}
const catName=k=>k==='TECH'?T(['Tecnológicas','Техкомпании','Tech stocks']):k==='CRYPTO'?T(['Criptomonedas','Криптовалюты','Cryptocurrencies']):k==='ALL'?T(['Toda la bolsa','Вся биржа','The whole market']):k==='GOLD'?T(['Oro','Золото','Gold']):t(MK[k].n);

/* =============== MENTOR =============== */
function mbox(v,title,reasons,extra){const cls=v==='good'?'good':v==='mid'?'mid':'bad';const lab=v==='good'?T(['Buena decisión','Хорошее решение','Good decision']):v==='mid'?T(['Pensalo bien','Подумайте хорошо','Think it over']):T(['Mala idea','Плохая идея','Bad idea']);
  return `<div class="ment ${cls}"><span class="v">${lab}</span><b>${title}</b>${reasons&&reasons.length?`<ul>${reasons.map(r=>`<li>${r}</li>`).join('')}</ul>`:''}${extra||''}</div>`}
const tip=s=>`<div class="ment"><b>${T(['Mentor:','Наставник:','Mentor:'])}</b> ${s}</div>`;
function judgeAsset(p,down,cf){
  const need=Math.max(0,down-p.cash),units=Math.ceil(need/loanU()),lc=units*loanU()*0.1,net=cf-lc,roi=down>0?cf*12/down:9;
  const r=[];let v;
  r.push(T(['Pagás <b>{0}</b> hoy y te entra <b>{1}</b> por mes: recuperás lo invertido en <b>{2} cobros</b> (rinde {3}).','Вы платите <b>{0}</b> сегодня и получаете <b>{1}</b> в месяц: вложения вернутся за <b>{2} выплат</b> (доходность {3}).','You pay <b>{0}</b> today and get <b>{1}</b> per month: you recover the investment in <b>{2} paydays</b> (returns {3}).'],fmt(down),fmt(cf),cf>0?Math.ceil(down/cf):'—',cf>0?T(['{0}% al año','{0}% в год','{0}% a year'],Math.round(roi*100)):T(['nada','ноль','nothing'])));
  if(units){r.push(T(['Te faltan {0}: el banco te presta {1} y te cobra <b>{2} por mes</b>.','Не хватает {0}: банк даёт в долг {1} и берёт <b>{2} в месяц</b>.','You are short {0}: the bank lends you {1} and charges <b>{2} per month</b>.'],fmt(need),fmt(units*loanU()),fmt(lc)));
    if(net<=0)r.push(T(['El préstamo cuesta más de lo que da el activo: perdés plata cada mes.','Кредит стоит больше, чем приносит актив: вы теряете деньги каждый месяц.','The loan costs more than the asset pays: you lose money every month.']));
    else r.push(T(['Aun pagando el préstamo te quedan {0} por mes a favor.','Даже с платой за кредит у вас остаётся {0} в месяц.','Even paying the loan you keep {0} per month.'],fmt(net)))}
  if(cf<0){v='mid';r.push(T(['No da renta: solo ganás si después lo vendés caro. Es ganancia de capital, no flujo.','Дохода не приносит: заработаете, только если потом дорого продадите. Это прирост капитала, а не денежный поток.','No income: you only win if you later sell it high. It is capital gain, not cash flow.']))}
  else if(units&&net<=0)v='bad';else if(roi>=.25)v='good';else if(roi>=.1)v='mid';else v='bad';
  if(v==='bad'&&!units)r.push(T(['Rinde muy poco para lo que ponés. Esperá una oportunidad mejor.','Слишком низкая доходность для таких вложений. Дождитесь лучшей возможности.','Returns too little for what you put in. Wait for a better opportunity.']));
  if(v==='good')r.push(T(['Este es un activo de verdad: pone {guita} en tu bolsillo sin que trabajes más horas.','Это настоящий актив: он кладёт деньги вам в карман без лишних часов работы.','This is a real asset: it puts money in your pocket without working more hours.']));
  return {v,r}}
function judgeTrade(p,s,amt,side){const m=MK[s],r=[];let v='good';
  if(side==='buy'){
    if(amt>p.cash){v='bad';r.push(T(['No te alcanza el efectivo: tendrías que pedir un préstamo para especular. Nunca inviertas con plata prestada en algo que sube y baja.','Не хватает наличных: пришлось бы брать кредит ради спекуляции. Никогда не вкладывайте заёмные деньги в то, что скачет вверх-вниз.',"You don't have enough cash: you'd have to borrow to speculate. Never invest borrowed money in something that goes up and down."]))}
    const tot=Math.max(1,p.cash+holdV(p));const share=((p.port[s]?p.port[s].q*pL(s):0)+amt)/tot;
    if(m.c==='C'&&m.s!=='USDC'){if(share>.3){v='bad';r.push(T(['Pondrías {0}% de tu plata en una sola cripto. Si cae 50% (ya pasó), perdés la mitad.','Вы вложите {0}% денег в одну криптовалюту. Если она упадёт на 50% (уже бывало), потеряете половину.','You would put {0}% of your money in a single crypto. If it falls 50% (it has happened), you lose half.'],Math.round(share*100)))}else{if(v==='good')v='mid';r.push(T(['Las criptos pueden subir mucho y caer más de 50% en meses. Poné solo lo que podrías perder.','Криптовалюты могут сильно вырасти и упасть больше чем на 50% за месяцы. Вкладывайте только то, что готовы потерять.','Cryptos can rise a lot and fall more than 50% in months. Only put in what you could lose.']))}}
    else if(share>.5&&s!=='SPY'&&s!=='BOND'){if(v==='good')v='mid';r.push(T(['Mucho en una sola empresa. Diversificá: un fondo índice reparte el riesgo.','Слишком много в одной компании. Диверсифицируйте: индексный фонд распределяет риск.','Too much in one company. Diversify: an index fund spreads the risk.']))}
    if(chg(s,3)>.3){if(v==='good')v='mid';r.push(T(['Ya subió {0} en 3 meses: puede que estés comprando caro.','Уже выросла на {0} за 3 месяца: возможно, вы покупаете дорого.','Already up {0} in 3 months: you may be buying high.'],pct(chg(s,3))))}
    if(chg(s,3)<-.25&&m.c==='A')r.push(T(['Bajó {0} en 3 meses. Si la empresa sigue siendo buena, comprar con miedo puede ser una oportunidad.','Упала на {0} за 3 месяца. Если компания по-прежнему хорошая, покупка на страхе может быть шансом.','Down {0} in 3 months. If the company is still good, buying in fear can be an opportunity.'],pct(chg(s,3))));
    if(p.cash-amt<expenses(p)*3&&amt<=p.cash){if(v==='good')v='mid';r.push(T(['Te quedarías con menos de 3 meses de gastos en efectivo. Housel: dejá siempre un colchón para imprevistos.','У вас останется меньше 3 месяцев расходов наличными. Хаузел: всегда оставляйте подушку на непредвиденное.','You would be left with less than 3 months of expenses in cash. Housel: always keep a cushion for surprises.']))}
    if(has(p,'goleman')&&chg(s,1)>.15)r.push(T(['Emoción detectada: euforia. ¿Comprás porque lo analizaste o porque todos hablan de eso?','Обнаружена эмоция: эйфория. Вы покупаете, потому что проанализировали, или потому что все об этом говорят?','Emotion detected: euphoria. Are you buying because you analyzed it or because everyone is talking about it?']));
    if(s==='SPY')r.push(T(['Un fondo índice es la forma más simple de invertir a largo plazo.','Индексный фонд — самый простой способ инвестировать вдолгую.','An index fund is the simplest way to invest long term.']));
    if(m.d>0)r.push(T(['Paga {0}% al año: eso es ingreso por activos.','Платит {0}% в год: это пассивный доход.','Pays {0}% a year: that is passive income.'],(m.d*100).toFixed(1).replace('.',',')));
    else r.push(T(['No paga renta mensual: solo ganás si sube y vendés. No suma a tu flujo para salir de la Rueda.','Ежемесячного дохода нет: заработаете, только если вырастет и вы продадите. В поток для выхода из Крысиных бегов не идёт.',"Pays no monthly income: you only win if it rises and you sell. It doesn't add to your cash flow to leave the Rat Race."]));
    if(s==='USD'&&S.cfg.cur==='ARS')r.push(T(['Con tu moneda perdiendo valor, ahorrar en dólares te protege. Pero no rinde nada.','Когда ваша валюта дешевеет, сбережения в долларах защищают. Но дохода не приносят.','With your currency losing value, saving in dollars protects you. But it earns nothing.']));
  }else{const h=p.port[s];if(!h)return {v:'mid',r:[]};const g=pL(s)/h.avg-1;
    if(g>.2){v='good';r.push(T(['Ganás {0}. Tomar ganancias para comprar un activo que dé flujo es de manual.','Прибыль {0}. Зафиксировать прибыль и купить актив с потоком — это по учебнику.','You gain {0}. Taking profits to buy a cash-flowing asset is textbook.'],pct(g)))}
    else if(g<-.2){v='mid';r.push(T(['Vendés perdiendo {0}. Si fue por miedo a una noticia, a veces conviene esperar.','Продаёте с убытком {0}. Если из-за страха перед новостью, иногда лучше подождать.','You sell at a loss of {0}. If it was fear of a headline, sometimes it is better to wait.'],pct(g)));if(has(p,'goleman'))r.push(T(['Emoción detectada: miedo. Respirá: ¿cambió algo de verdad o solo el precio?','Обнаружена эмоция: страх. Выдохните: изменилось что-то по-настоящему или только цена?','Emotion detected: fear. Breathe: did something really change, or just the price?']))}
    else{v='mid';r.push(T(['Casi sin ganancia ni pérdida. ¿Tenés un plan mejor para esta plata?','Почти без прибыли и убытка. Есть лучший план для этих денег?','Almost no gain or loss. Do you have a better plan for this money?']))}}
  return {v,r}}

/* =============== CABECERA E IDIOMA =============== */
const VERSION='v1.7.1';
function renderHeader(){document.documentElement.lang=LANGS[LI];const h1=document.querySelector('header h1');if(h1&&!h1.querySelector('small'))h1.insertAdjacentHTML('beforeend',' <small style="font-size:13px;opacity:.7;color:#fff">'+VERSION+'</small>');
  $('hsub').textContent=T(['Salí de la rueda, cumplí tu sueño y aprendé a manejar tus números para el futuro que viene.','Выйдите из крысиных бегов, исполните мечту и научитесь управлять деньгами для будущего.','Get out of the rat race, fulfill your dream and learn to manage your numbers for the future ahead.']);
  $('bNew').textContent=T(['Nueva partida','Новая игра','New game']);$('bEnd').textContent=T(['Terminar y ver resumen','Завершить и итоги','End and see summary']);$('bClaude').textContent=T(['Para Claude','Для Claude','For Claude']);
  $('langs').innerHTML=LANGS.map((l,i)=>`<button data-lang="${i}" class="${i===LI?'on':''}" aria-pressed="${i===LI}" title="${['Español','Русский','English'][i]}">${LBL[i]}</button>`).join('')}
function setLang(i){LI=i;try{localStorage.setItem('paselibre_lang',LANGS[i])}catch(e){}renderHeader();if(S&&$('game').classList.contains('on'))render();else renderSetup()}
$('langs').addEventListener('click',e=>{const b=e.target.closest('[data-lang]');if(b)setLang(+b.dataset.lang)});

/* =============== PREPARAR LA MESA =============== */
function newDraft(i){return{name:['Papá','Zoe','Thiago','Mamá','Abu','Invitado'][i]||'Jugador '+(i+1),prof:['tec','moda','tts','doc','jub','lim'][i]||PROFS[i%PROFS.length].id,dream:i%DREAMS.length,own:'',ownC:60000,priv:false,r:{sal:2000,v:false,viv:700,coche:200,tarj:100,imp:300,otros:600,kids:0,kid:200,cash:1000,pas:0,dviv:0,dotras:0}}}
const REALF=[['sal',['Sueldo o ingreso mensual','Зарплата или доход в месяц','Monthly salary or income']],['viv',['Vivienda (alquiler/hipoteca)','Жильё (аренда/ипотека)','Housing (rent/mortgage)']],['coche',['Vehículo','Транспорт','Vehicle']],['tarj',['Tarjetas y cuotas','Карты и рассрочки','Cards and installments']],['imp',['Impuestos y autónomo','Налоги и взносы','Taxes and contributions']],['otros',['Comida y otros','Еда и прочее','Food and other']],['kids',['Hijos','Дети','Children']],['kid',['Gasto por hijo','Расход на ребёнка','Cost per child']],['cash',['Ahorros hoy','Сбережения сейчас','Savings today']],['pas',['Ingresos por activos que ya tenés','Пассивный доход, который уже есть','Passive income you already have']],['dviv',['Lo que debés de hipoteca','Остаток ипотеки','Mortgage owed']],['dotras',['Otras deudas','Другие долги','Other debts']]];
function renderSetup(){
  const opt=(arr,v)=>arr.map(([k,l])=>`<option value="${k}" ${String(k)===String(v)?'selected':''}>${esc(l)}</option>`).join('');
  const po=PROFS.map(p=>[p.id,t(p.n)]).concat([['real',T(['Mi vida real (mis números)','Моя реальная жизнь (мои цифры)','My real life (my numbers)'])]]);
  const dO=DREAMS.map((d,i)=>[i,t(d.n)]).concat([['own',T(['Mi propio sueño…','Своя мечта…','My own dream…'])]]);
  const pls=draft.map((d,i)=>{const P=PROFS.find(x=>x.id===d.prof);return `<div class="pl" style="--c:${COLORS[i]}" data-i="${i}">
  <div class="plg"><label><span>${T(['Nombre','Имя','Name'])}</span><input data-f="name" value="${esc(d.name)}" maxlength="16"></label>
  <label><span>${T(['Profesión','Профессия','Profession'])}</span><select data-f="prof">${opt(po,d.prof)}</select></label>
  <label><span>${T(['Sueño','Мечта','Dream'])}</span><select data-f="dream">${opt(dO,d.dream)}</select></label></div>
  ${P&&P.nt?`<p class="note" style="margin:8px 0 0">${esc(t(P.nt))}</p>`:''}
  <div class="own plg ${d.dream==='own'?'on':''}"><label><span>${T(['Tu sueño, con tus palabras','Ваша мечта своими словами','Your dream, in your own words'])}</span><input data-f="own" value="${esc(d.own)}" maxlength="70" placeholder="${esc(T(['Ej. abrir un circo en la playa','Напр. открыть цирк на пляже','E.g. open a circus on the beach']))}"></label>
  <label><span>${T(['¿Cuánto cuesta? (en Vía Libre)','Сколько стоит? (на Скоростной дорожке)','How much does it cost? (on the Fast Track)'])}</span><input type="number" data-f="ownC" value="${d.ownC}" min="1000" step="1000"></label></div>
  <div class="real ${d.prof==='real'?'on':''}"><div class="plg">
  ${REALF.map(([k,l])=>`<label><span>${T(l)}</span><input type="number" min="0" data-r="${k}" value="${d.r[k]}"></label>`).join('')}
  </div><label class="chk"><input type="checkbox" data-r="v" ${d.r.v?'checked':''}> ${T(['Mi ingreso varía cada mes (avisos, gorra, comisiones)','Мой доход меняется каждый месяц (заказы, чаевые, комиссии)','My income varies each month (jobs, tips, commissions)'])}</label>
  <p class="note">${T(['Poné los montos en la moneda elegida arriba. En una partida online los ven los demás jugadores.','Укажите суммы в выбранной выше валюте. В онлайн-игре их видят другие игроки.','Enter amounts in the currency chosen above. In an online game the other players can see them.'])}</p></div>
  <div class="row"><label class="chk"><input type="checkbox" data-f="priv" ${d.priv?'checked':''}> ${T(['Ocultar mis números a los demás','Скрыть мои цифры от других','Hide my numbers from others'])}</label>
  ${draft.length>1?`<button class="sec" data-del="${i}" style="min-height:36px">${T(['Quitar','Убрать','Remove'])}</button>`:''}</div></div>`}).join('');
  $('setup').innerHTML=`<h2>${T(['Armá la mesa','Соберите стол','Set the table'])}</h2>
  <p class="lead">${T(['Elegí moneda, sumá jugadores (de 1 a 6) y que cada uno elija su profesión… o juegue con su propia vida.','Выберите валюту, добавьте игроков (от 1 до 6), и пусть каждый выберет профессию… или играет своей реальной жизнью.','Choose the currency, add players (1 to 6) and let each one pick a profession… or play with their own life.'])}</p>
  <div class="cfg">
  <label><span>${T(['Moneda','Валюта','Currency'])}</span><select data-c="cur">${opt([['EUR',T(['Euros (€)','Евро (€)','Euros (€)'])],['USD',T(['Dólares (US$)','Доллары (US$)','Dollars (US$)'])],['ARS',T(['Pesos argentinos ($)','Аргентинские песо ($)','Argentine pesos ($)'])],['RUB',T(['Rublos (₽)','Рубли (₽)','Rubles (₽)'])]],DC.cur)}</select></label>
  <label><span>${T(['Cartas de','Карточки','Cards from'])}</span><select data-c="reg">${opt([['MIX',T(['España y Rusia','Испания и Россия','Spain and Russia'])],['ES',T(['España','Испания','Spain'])],['RU',T(['Rusia','Россия','Russia'])]],DC.reg)}</select></label>
  <label><span>${T(['Acento (en español)','Акцент (для испанского)','Accent (in Spanish)'])}</span><select data-c="acc">${opt([['ES',T(['España','Испания','Spain'])],['AR','Argentina'],['NE',T(['Neutro','Нейтральный','Neutral'])]],DC.acc)}</select></label>
  <label><span>${T(['Modo','Режим','Mode'])}</span><select data-c="mode">${opt([['comp',T(['Competir: gana el primero','Соревнование: побеждает первый','Compete: first one wins'])],['coop',T(['Cooperar: salimos todos juntos','Вместе: выходим все вместе','Cooperate: we all get out together'])]],DC.mode)}</select></label>
  <label><span>${T(['Duración','Длительность','Length'])}</span><select data-c="len">${opt([['rapido',T(['Rápida (30–45 min)','Быстрая (30–45 мин)','Quick (30–45 min)'])],['normal',T(['Normal (1 hora)','Обычная (1 час)','Normal (1 hour)'])],['largo',T(['Larga','Длинная','Long'])]],DC.len)}</select></label>
  <label><span>${T(['Planilla','Таблица','Sheet'])}</span><select data-c="auto">${opt([['0',T(['La ordeno yo (se aprende más)','Заполняю сам (учит больше)','I sort it myself (you learn more)'])],['1',T(['Automática','Автоматически','Automatic'])]],DC.auto)}</select></label>
  </div>
  <div id="plist">${pls}</div>
  <div class="row"><button class="sec" id="bAdd">${T(['+ Sumar jugador','+ Добавить игрока','+ Add player'])}</button><button class="gold" id="bStart">${T(['Jugar en este dispositivo','Играть на этом устройстве','Play on this device'])}</button><span id="resumeBox"></span></div>
  <div class="onl"><h3>${T(['Jugar online, cada uno en su teléfono','Онлайн: каждый со своего телефона','Play online, each on their own phone'])}</h3>
  <p>${T(['Armá los jugadores arriba y creá la partida. Te da un link y un código: los demás abren esta misma página, eligen su idioma, ponen el código y eligen quién son. Cada uno ve el juego en su idioma.','Добавьте игроков выше и создайте игру. Появится код: остальные открывают эту же страницу, выбирают язык, вводят код и выбирают, кто они. Каждый видит игру на своём языке.','Set up the players above and create the game. You get a code: the others open this same page, pick their language, enter the code and choose who they are. Everyone sees the game in their own language.'])}</p>
  <div class="row"><button class="gold" id="bOnline">${T(['Crear partida online','Создать онлайн-игру','Create online game'])}</button></div>
  <div class="row"><input id="jCode" maxlength="8" autocomplete="off" placeholder="${esc(T(['Código','Код','Code']))}" style="max-width:170px;text-transform:uppercase;letter-spacing:.1em" aria-label="${esc(T(['Código de la partida','Код игры','Game code']))}"><button id="bJoin">${T(['Unirme','Войти','Join'])}</button></div>
  ${DB?'':`<p class="note">${noDb()}</p>`}</div>
  <p class="note">${T(['Sueldos y precios: valores de juego aproximados. Bolsa y cripto arrancan con precios reales del 3 de diciembre de 2026 y después se mueven solos dentro del juego.','Зарплаты и цены — примерные игровые значения. Биржа и крипта стартуют с реальных цен на 3 декабря 2026 года, а потом меняются сами внутри игры.','Salaries and prices are approximate game values. Stocks and crypto start at real prices from 3 December 2026 and then move on their own in the game.'])}</p>`;
  resumeBox()}
$('setup').addEventListener('input',e=>{const c=e.target.dataset.c;if(c){DC[c]=e.target.value;if(c==='acc')renderSetup();return}
  const el=e.target.closest('.pl');if(!el)return;const d=draft[+el.dataset.i];const f=e.target.dataset.f,r=e.target.dataset.r;
  if(f){d[f]=e.target.type==='checkbox'?e.target.checked:(f==='ownC'?+e.target.value:e.target.value);if(f==='prof'||f==='dream')renderSetup()}
  if(r)d.r[r]=e.target.type==='checkbox'?e.target.checked:Math.max(0,+e.target.value||0)});
$('setup').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.del!=null){draft.splice(+b.dataset.del,1);renderSetup();return}
  if(b.id==='bAdd'){if(draft.length<6){draft.push(newDraft(draft.length));renderSetup()}else toast(T(['Máximo 6 jugadores','Максимум 6 игроков','Max 6 players']));return}
  if(b.id==='bStart'){buildState();start();handoff();return}
  if(b.id==='bOnline'){createOnline();return}
  if(b.id==='bJoin'){join($('jCode').value);return}
  if(b.id==='bResOn'){join(b.dataset.code);return}
  if(b.id==='bRes'){let s=null;try{s=JSON.parse(localStorage.getItem(KEY))}catch(e){}if(s){S=s;sel=S.turn;start()}}});
$('setup').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='jCode')join(e.target.value)});
function makePlayer(d,i,cfg){
  const f=CUR[cfg.cur].f,k=cfg.len==='rapido'?2:1;
  const p={id:i,name:d.name.trim()||'Jugador '+(i+1),color:COLORS[i],priv:d.priv,pos:0,fast:false,skip:0,charity:0,met:{t:5,r:5,b:5},assets:[],extra:[],port:{},loan:0,kids:0,pays:0,gus:0,won:false,iq:0,dec:{g:0,b:0},fbiz:[],fcf:0,fstart:0,books:[],pend:0};
  if(d.prof==='real'){const r=d.r;Object.assign(p,{prof:'real',pn:['Mi vida real','Моя реальная жизнь','My real life'],q:'E',ai:1,real:true,sal:r.sal,v:r.v?1:0,e:{imp:r.imp,viv:r.viv,coche:r.coche,tarj:r.tarj,otros:r.otros},debts:{viv:r.dviv,tarj:r.dotras},kid:r.kid,kids:r.kids,cash:r.cash*k,pbase:r.pas})}
  else{const P=PROFS.find(x=>x.id===d.prof);const e={},db={};for(const x in P.e)e[x]=Math.round(P.e[x]*f);for(const x in P.d)db[x]=Math.round(P.d[x]*f);
    Object.assign(p,{prof:P.id,pn:P.n,q:P.q,ai:P.ai,sal:Math.round(P.sal*f),v:P.v,e,debts:db,kid:Math.round(P.kid*f),cash:Math.round(P.cash*f)*k,pbase:0})}
  if(!p.e.viv&&p.debts.viv)p.debts.viv=0;
  p.dream=d.dream==='own'?{n:d.own.trim()||'★',c:Math.round(+d.ownC||60000),r:{b:5,r:5},own:true}:{...DREAMS[+d.dream],c:Math.round(DREAMS[+d.dream].c*f)};
  return p}
function buildState(){const cfg={cur:DC.cur,acc:DC.acc,mode:DC.mode,len:DC.len,auto:DC.auto==='1',reg:DC.reg};
  S={cfg,players:[],turn:0,decks:{},log:[],phase:'roll',round:1,over:false};
  S.players=draft.map((d,i)=>makePlayer(d,i,cfg));initMarket();
  const ds=S.players.map(p=>({...p.dream,owner:p.id}));let j=0;
  while(ds.length<6){const D=DREAMS[(j++*5)%DREAMS.length];if(!ds.some(x=>JSON.stringify(x.n)===JSON.stringify(D.n)))ds.push({...D,c:M(D.c),owner:-1})}
  S.fdreams=ds.slice(0,6).map(d=>({...d,bought:0}));
  log(()=>T(['Empieza la partida. Mes 1.','Игра начинается. Месяц 1.','The game begins. Month 1.']));sel=0;tab='sheet';view='rat';return S}
function createOnline(){if(!DB)return toast(noDb());if(!draft.length)return;
  buildState();S.online=true;S.code=newCode();S.ver=1;lastVer=1;SEAT=null;try{location.hash=S.code}catch(e){}
  showGame();pickSeat(()=>{push();join(S.code);shareCard()})}
function showGame(){$('setup').style.display='none';$('game').classList.add('on');view=cur().fast?'fast':'rat';renderTicker();render()}
function start(){showGame();save()}
$('bNew').onclick=()=>{if(S&&S.online){confirmBox(T(['¿Salir de esta partida online? Podés volver con el código {0}.','Выйти из этой онлайн-игры? Вернуться можно по коду {0}.','Leave this online game? You can come back with code {0}.'],S.code),()=>{wipe();showSetup()});return}
  if(S&&!S.over){confirmBox(T(['¿Empezar otra partida? Se pierde la actual.','Начать новую игру? Текущая будет потеряна.','Start a new game? The current one will be lost.']),()=>{wipe(true);showSetup()});return}wipe(true);showSetup()};
function wipe(clearLocal){if(UNSUB){try{UNSUB()}catch(e){}UNSUB=null}
  if(S&&S.online){SEAT=null;lastVer=0;try{location.hash=''}catch(e){}}else if(clearLocal){try{localStorage.removeItem(KEY)}catch(e){}}
  S=null;renderTicker()}
function showSetup(){closeCard();$('game').classList.remove('on');$('setup').style.display='block';if(!draft.length)draft=[newDraft(0),newDraft(1),newDraft(2)];renderSetup()}
function confirmBox(msg,yes){card({c:'#5a5f66',kind:T(['Confirmar','Подтвердить','Confirm']),title:msg,acts:[{l:T(['Sí','Да','Yes']),cls:'bad',f:()=>{closeCard();yes()}},{l:T(['Cancelar','Отмена','Cancel']),cls:'sec',f:closeCard}]})}
function resumeBox(){let s=null;try{s=JSON.parse(localStorage.getItem(KEY))}catch(e){}
  let oc=null;try{oc=localStorage.getItem('paselibre_last_online')}catch(e){}
  const el=$('resumeBox');if(el)el.innerHTML=(oc?`<button class="gold" id="bResOn" data-code="${esc(oc)}">${T(['Volver a la partida online {0}','Вернуться в онлайн-игру {0}','Back to online game {0}'],esc(oc))}</button>`:'')+(s&&!s.over&&!s.online?`<button class="sec" id="bRes">${T(['Seguir la partida guardada','Продолжить сохранённую игру','Resume saved game'])}</button>`:'')}

/* =============== TABLERO =============== */
const PIPS={1:[5],2:[3,7],3:[3,5,7],4:[1,3,7,9],5:[1,3,5,7,9],6:[1,3,4,6,7,9]};
const dieH=v=>`<div class="die" aria-label="${v}">${[1,2,3,4,5,6,7,8,9].map(i=>PIPS[v].includes(i)?'<span class="pip" style="grid-area:'+(Math.ceil(i/3))+'/'+(((i-1)%3)+1)+'"></span>':'').join('')}</div>`;
let AC=null;function clack(n){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();for(let i=0;i<n;i++){const t0=AC.currentTime+i*0.07+Math.random()*0.03;const b=AC.createBuffer(1,AC.sampleRate*0.03,AC.sampleRate),d=b.getChannelData(0);for(let j=0;j<d.length;j++)d[j]=(Math.random()*2-1)*Math.pow(1-j/d.length,3);
  const src=AC.createBufferSource(),g=AC.createGain(),fl=AC.createBiquadFilter();fl.type='bandpass';fl.frequency.value=1800+Math.random()*1500;g.gain.value=0.35*(1-i/n);src.buffer=b;src.connect(fl);fl.connect(g);g.connect(AC.destination);src.start(t0)}}catch(e){}}
const cellPos=i=>i<7?[1,i+1]:i<12?[i-5,7]:i<19?[7,19-i]:[25-i,1];
const SUEPOS=[2,5,8,11,14,17];
function render(){
  if(!S)return;
  const track=view==='fast'?FAST:RAT,n=track.length;const pos=i=>n===24?cellPos(i):cellPos(Math.floor(i*24/n));
  let h='';const used=new Set();
  track.forEach((k,i)=>{const [r,c]=pos(i);used.add(n===24?i:Math.floor(i*24/n));const here=S.players.filter(p=>(view==='fast')===p.fast&&p.pos===i&&!p.won);
    const dr=k==='sue'?S.fdreams[SUEPOS.indexOf(i)]:null;
    let title=t(SQ[k][1]);if(dr)title=t(dr.n)+(dr.owner>=0?T([' (sueño de {0})',' (мечта: {0})'," ({0}'s dream)"],S.players[dr.owner].name):'');
    const lab=dr&&dr.owner>=0?S.players[dr.owner].name:(SHORT[k]?t(SHORT[k]):t(SQ[k][1]));
    h+=`<div class="sq ${k} ${here.includes(cur())?'here':''}" style="grid-area:${r}/${c};--b:${SQ[k][2]}" title="${esc(title)}"><i>${SQ[k][0]}</i>${esc(lab)}<div class="tok">${here.map(p=>`<b style="--c:${p.color}"></b>`).join('')}</div></div>`});
  for(let m=0;m<24;m++)if(!used.has(m)){const [r,c]=cellPos(m);h+=`<div class="sq" style="grid-area:${r}/${c};--b:rgba(255,255,255,.12)"></div>`}
  const p=cur(),G=M(GOAL[S.cfg.len]);
  h+=`<div id="hub"><div class="sub">${T(['Mes {0} · {1} · turno de','Месяц {0} · {1} · ход','Month {0} · {1} · turn of'],S.round,t(TRACKN[view]))}</div><div class="who" style="color:${p.color}">${esc(p.name)}</div>
  <div class="dice" id="dice">${(S.lastDice||[1]).map(dieH).join('')}</div>
  <div class="hubb" id="hubb">${hubButtons(p)}</div>
  <div class="free"><div class="sub">${p.fast?T(['Flujo nuevo: {0} de {1}','Новый поток: {0} из {1}','New cash flow: {0} of {1}'],fmt(p.fcf-p.fstart),fmt(G)):T(['Libertad financiera {0}%','Финансовая свобода {0}%','Financial freedom {0}%'],freePct(p))}</div>
  <div class="bar"><span style="width:${p.fast?Math.min(100,(p.fcf-p.fstart)/G*100):freePct(p)}%"></span></div></div></div>`;
  $('board').innerHTML=h;
  $('tRat').textContent=t(TRACKN.rat);$('tFast').textContent=t(TRACKN.fast);
  $('tRat').className=view==='rat'?'':'off';$('tFast').className=view==='fast'?'':'off';
  $('legend').innerHTML=[...new Set(track)].map(k=>`<span><b style="--c:${SQ[k][2]}"></b>${esc(t(SQ[k][1]))}</span>`).join('');
  $('onl').innerHTML=S.online?`<div class="onlbar"><span>${T(['Partida online <b>{0}</b>','Онлайн-игра <b>{0}</b>','Online game <b>{0}</b>'],esc(S.code))} · ${SEAT!=null&&SEAT>=0&&S.players[SEAT]?T(['sos <b>{0}</b>','вы: <b>{0}</b>','you are <b>{0}</b>'],esc(S.players[SEAT].name)):T(['solo mirando','только смотрите','just watching'])}</span>
    <span class="ob">${NET==='p2p'?`<button class="sec" data-o="link">${T(['Copiar link','Скопировать ссылку','Copy link'])}</button>`:''}<button class="sec" data-o="send">${T(['Enviar mi jugada','Отправить мой ход','Send my move'])}</button><button class="sec" data-o="seat">${T(['Cambiar jugador','Сменить игрока','Switch player'])}</button><button class="sec" data-o="code">${T(['Copiar código','Скопировать код','Copy code'])}</button></span></div>`:'';
  $('ptabs').innerHTML=S.players.map((q,i)=>`<button style="--c:${q.color}" class="${i===sel?'cur':''}" data-p="${i}">${esc(q.name)}${S.online&&i===SEAT?' ('+T(['vos','вы','you'])+')':''}${i===S.turn?' ●':''}</button>`).join('');
  $('vSheet').textContent=T(['Mi planilla','Моя таблица','My sheet']);$('vMk').textContent=T(['Bolsa y cripto','Биржа и крипта','Stocks & crypto']);$('vBk').textContent=T(['Biblioteca','Библиотека','Library']);$('vLog').textContent=T(['Historial','История','History']);
  [['sheet','vSheet'],['mk','vMk'],['bk','vBk'],['log','vLog']].forEach(([k,id])=>$(id).className=tab===k?'':'off');
  renderPanel()}
function hubButtons(p){
  if(S.over)return `<button class="gold" data-a="sum">${T(['Ver resumen','Итоги','See summary'])}</button>`;
  if(!isMine())return `<div id="netst" class="netst">${netHtml()}</div><div class="sub">${T(['Esperando a {0}…','Ждём: {0}…','Waiting for {0}…'],esc(p.name))}</div>${S.log[0]?`<div class="sub last">${esc(L(S.log[0]))}</div>`:''}`;
  if(S.phase==='roll'){if(p.skip>0)return `<button class="gold" data-a="skip">${T(['Pierde turno ({0})','Пропуск хода ({0})','Loses turn ({0})'],p.skip)}</button>`;
    return p.charity>0?`<button class="gold" data-a="r1">${T(['1 dado','1 кубик','1 die'])}</button><button class="gold" data-a="r2">${T(['2 dados','2 кубика','2 dice'])}</button>`:`<button class="gold" data-a="r1">${T(['Tirar dado','Бросить кубик','Roll the die'])}</button>`}
  if(S.phase==='act')return ROLLING||$('ov').classList.contains('on')?`<button disabled>${T(['Resolviendo…','Решаем…','Resolving…'])}</button>`:`<button data-a="fix">${T(['Terminar jugada','Завершить ход','Finish move'])}</button>`;
  return `<button data-a="next">${T(['Pasar turno','Передать ход','End turn'])}</button>`}
$('board').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||!S)return;const a=b.dataset.a;
  if(a==='sum')return summary();if(!isMine())return;
  if(a==='r1')roll(1);if(a==='r2')roll(2);if(a==='next')nextTurn();if(a==='fix'){S.phase='end';render();save()}
  if(a==='skip'){const p=cur();p.skip--;log(()=>T(['{0} pierde el turno.','{0} пропускает ход.','{0} loses the turn.'],p.name));S.phase='end';nextTurn()}});
$('tRat').onclick=()=>{view='rat';render()};$('tFast').onclick=()=>{view='fast';render()};
$('ptabs').addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(b){sel=+b.dataset.p;render()}});
document.addEventListener('click',e=>{const b=e.target.closest('#netst [data-o=send]');if(b)sendMove()});
$('onl').addEventListener('click',e=>{const b=e.target.closest('[data-o]');if(!b||!S)return;if(b.dataset.o==='seat')pickSeat();if(b.dataset.o==='code')copyCode();if(b.dataset.o==='link')copyLink();if(b.dataset.o==='send')sendMove()});
$('vSheet').onclick=()=>{tab='sheet';render()};$('vMk').onclick=()=>{tab='mk';render()};$('vLog').onclick=()=>{tab='log';render()};$('vBk').onclick=()=>{tab='bk';render()};

/* =============== PANEL: PLANILLA / BOLSA / LIBROS / HISTORIAL =============== */
function renderBooks(){const p=S.players[sel];
  $('sheet').innerHTML=`<h3>${T(['Biblioteca','Библиотека','Library'])} <small>${T(['{0} leyó {1} de 3','{0}: прочитано {1} из 3','{0} read {1} of 3'],esc(p.name),p.books.length)}</small></h3>
  <p class="note">${T(['Además de Kiyosaki, el juego usa tres libros clave. Cada uno te da un poder en el juego. Se leen al caer en la casilla "Libro".','Кроме Кийосаки, в игре есть три ключевые книги. Каждая даёт способность. Их читают, попав на клетку «Книга».','Besides Kiyosaki, the game uses three key books. Each gives you a power. You read them by landing on a "Book" square.'])}</p>
  ${BOOKS.map(b=>`<div class="bk" style="--c:${b.c}"><h4>${t(b.n)}</h4><div class="au">${t(b.a)}</div>${has(p,b.id)?`<span class="badge">${T(['Leído ✓','Прочитано ✓','Read ✓'])}</span>`:''}
  <p><b>${T(['La idea:','Идея:','The idea:'])}</b> ${t(b.idea)}</p><ul>${b.keys.map(k=>`<li>${t(k)}</li>`).join('')}</ul><div class="pw"><b>${T(['En el juego:','В игре:','In the game:'])}</b> ${t(b.pw)}</div></div>`).join('')}
  ${tip(T(['Kiyosaki te enseña el mapa (activos, pasivos, flujo). Housel, cómo comportarte con la plata. Gerber, cómo armar un negocio que no te esclavice. Goleman, cómo manejar las emociones que te hacen tomar malas decisiones.','Кийосаки даёт карту (активы, пассивы, поток). Хаузел — как вести себя с деньгами. Гербер — как построить бизнес, который вас не поработит. Гоулман — как управлять эмоциями, из-за которых мы ошибаемся.','Kiyosaki gives you the map (assets, liabilities, cash flow). Housel, how to behave with money. Gerber, how to build a business that does not enslave you. Goleman, how to manage the emotions that lead to bad decisions.']))}`}
function renderPanel(){if(tab==='bk')return renderBooks();if(tab==='mk')return renderMarket();
  if(tab==='log'){$('sheet').innerHTML=`<h3>${T(['Lo que pasó','Что произошло','What happened'])}</h3><ol id="log" reversed>${S.log.map(m=>`<li>${esc(L(m))}</li>`).join('')}</ol>`;return}renderSheet()}
function ln(a,b,cls,btn){return `<div class="ln ${cls||''}"><span>${a}</span><span>${b}${btn||''}</span></div>`}
function renderSheet(){
  const p=S.players[sel],mineSeat=S.online&&SEAT===p.id,hide=p.priv&&!reveal[p.id]&&!mineSeat,my=S.turn===p.id&&S.phase!=='act'&&!S.over&&isMine();
  const mo='/'+T(['mes','мес','mo']);
  const inc=[ln(esc(cap(t(W.sueldo)))+(p.v?T([' (varía)',' (меняется)',' (varies)']):''),fmt(p.sal))].concat(
    p.assets.filter(a=>a.cf>0).map(a=>ln(esc(t(a.n)),'+'+fmt(a.cf),'pos')),
    divs(p)?[ln(T(['Dividendos e intereses','Дивиденды и проценты','Dividends and interest']),fmt(divs(p)),'pos')]:[],p.pbase?[ln(T(['Pasivos que ya tenías','Пассивный доход, что уже был','Passive income you already had']),fmt(p.pbase),'pos')]:[]);
  const ex=Object.keys(p.e).filter(k=>p.e[k]>0).map(k=>ln(esc(cap(t(EXN[k]))),fmt(p.e[k])))
    .concat(p.kids?[ln(T(['Hijos ({0})','Дети ({0})','Children ({0})'],p.kids),fmt(p.kids*p.kid))]:[],p.loan?[ln(T(['Intereses del banco','Проценты банку','Bank interest']),fmt(p.loan*loanU()*0.1))]:[],p.extra.map(x=>ln(esc(t(x.n)),fmt(x.m))),
      p.assets.filter(a=>a.cf<0).map(a=>ln(T(['Mantener: {0}','Содержание: {0}','Upkeep: {0}'],esc(t(a.n))),fmt(-a.cf))));
  const as=p.assets.map((a,i)=>ln(esc(t(a.n))+(a.key==='neg'?`<small class="note"> ${a.sys?T(['· con sistemas','· с системами','· with systems']):T(['· depende de vos','· зависит от вас','· depends on you'])}</small>`:''),fmt(a.cost),'',a.key==='neg'&&!a.sys&&my&&has(p,'gerber')&&p.cash>=a.cost*.15?`<button class="sec" data-sys="${i}">${T(['Sistemas','Системы','Systems'])}</button>`:'')).concat(Object.keys(p.port).map(s=>ln(`${esc(t(MK[s].n))} <small class="note">${pct(pL(s)/p.port[s].avg-1)}</small>`,fmt(p.port[s].q*pL(s)))));
  const payB=T(['Cancelar','Погасить','Pay off']);
  const li=Object.keys(p.debts).filter(k=>p.debts[k]>0).map(k=>ln(esc(cap(t(DEN[k]))),fmt(p.debts[k]),'',my&&!p.fast&&p.cash>=p.debts[k]?`<button class="sec" data-pay="${k}">${payB}</button>`:''))
    .concat(p.assets.filter(a=>a.mort).map(a=>ln(T(['Hipoteca: {0}','Ипотека: {0}','Mortgage: {0}'],esc(t(a.n))),fmt(a.mort))),p.extra.filter(x=>x.d).map(x=>ln(T(['Cuotas: {0}','Рассрочка: {0}','Installments: {0}'],esc(t(x.n))),fmt(x.d),'',my&&p.cash>=x.d?`<button class="sec" data-px="${p.extra.indexOf(x)}">${payB}</button>`:'')),
      p.loan?[ln(T(['Préstamo del banco','Банковский кредит','Bank loan']),fmt(p.loan*loanU()),'',my&&p.cash>=loanU()?`<button class="sec" data-loan="-1">${T(['Devolver','Вернуть','Repay'])}</button>`:'')]:[]);
  const empty=s=>ln(s,'','e');
  const d=p.dream,req=Object.keys(d.r).map(k=>t(METN[k])+' '+d.r[k]).join(', ');
  const canReveal=!S.online||mineSeat;
  $('sheet').innerHTML=`<h3><span style="color:${p.color}">${esc(p.name)}</span><small>${esc(pn(p))} · ${t(QN[quad(p)])} · ${T(['IQ financiero {0}','Финансовый IQ {0}','Financial IQ {0}'],p.iq)}</small></h3>
  ${hide?`<p class="note">${T(['Números ocultos.','Цифры скрыты.','Numbers hidden.'])}${canReveal?' '+T(['Solo {0} debería tocar este botón.','Нажимать эту кнопку должен только {0}.','Only {0} should tap this button.'],esc(p.name)):''}</p>${canReveal?`<button class="sec" data-rev="1">${T(['Mostrar mis números','Показать мои цифры','Show my numbers'])}</button>`:''}`:p.priv&&!mineSeat?`<button class="sec" data-rev="0" style="min-height:34px">${T(['Ocultar','Скрыть','Hide'])}</button>`:''}
  <div class="${hide?'hidden':''}">
  <div class="kpis"><div class="kpi"><span>${T(['Efectivo','Наличные','Cash'])}</span><b>${fmt(p.cash)}</b></div>
  <div class="kpi"><span>${p.fast?T(['Flujo Vía Libre','Поток (дорожка)','Fast Track flow']):T(['Flujo mensual','Поток в месяц','Monthly cash flow'])}</span><b class="${(p.fast||flow(p)>=0)?'pos':'neg'}">${p.fast?fmt(p.fcf):fmt(flow(p))}</b></div>
  <div class="kpi"><span>${T(['Patrimonio neto','Чистый капитал','Net worth'])}</span><b class="${netW(p)>=0?'':'neg'}">${fmt(netW(p))}</b></div>
  <div class="kpi"><span>${T(['Colchón','Подушка','Cushion'])}</span><b class="${cush(p)>=3?'pos':''}">${T(['{0} meses','{0} мес.','{0} months'],cush(p).toFixed(1).replace('.',','))}</b></div></div>
  <div class="sh">${T(['Estado de resultados (cada mes)','Отчёт о доходах (каждый месяц)','Income statement (each month)'])}</div>
  <div class="fs one"><div class="box I"><h4><span>${t(ZN.I)}</span><span>${fmt(income(p))}</span></h4>${inc.join('')}</div>
  <div class="box G"><h4><span>${t(ZN.G)}</span><span>${fmt(expenses(p))}</span></h4>${ex.join('')||empty(T(['Ninguno','Нет','None']))}</div></div>
  <div class="flowbar"><span>${T(['Ingresos − Gastos = Flujo de caja','Доходы − Расходы = Денежный поток','Income − Expenses = Cash flow'])}</span><span class="${flow(p)>=0?'pos':'neg'}">${fmt(flow(p))}${mo}</span></div>
  <div class="flowbar"><span>${T(['Ingreso por activos {0} vs gastos {1}','Пассивный доход {0} против расходов {1}','Passive income {0} vs expenses {1}'],fmt(passive(p)),fmt(expenses(p)))}</span><span>${passive(p)>expenses(p)?T(['¡Libre!','Свобода!','Free!']):T(['Faltan {0}','Не хватает {0}','{0} to go'],fmt(expenses(p)-passive(p)))}</span></div>
  <div class="sh">${T(['Balance (lo que tenés y lo que debés)','Баланс (что у вас есть и что вы должны)','Balance sheet (what you own and owe)'])}</div>
  <div class="fs"><div class="box A"><h4><span>${t(ZN.A)}</span><span>${fmt(assetsV(p))}</span></h4>${as.join('')||empty(T(['Todavía ninguno','Пока нет','None yet']))}</div>
  <div class="box P"><h4><span>${t(ZN.P)}</span><span>${fmt(liabV(p))}</span></h4>${li.join('')||empty(T(['Sin deudas','Без долгов','No debts']))}</div></div>
  ${p.fast&&p.fbiz.length?`<div class="sh">${T(['Negocios Vía Libre','Бизнесы Скоростной дорожки','Fast Track businesses'])}</div>${p.fbiz.map(b=>ln(esc(t(b.n)),'+'+fmt(b.cf),'pos')).join('')}`:''}
  ${my&&!p.fast?`<div class="row"><button class="sec" data-loan="1" style="min-height:38px">${T(['Pedir préstamo de {0}','Взять кредит {0}','Borrow {0}'],fmt(loanU()))}</button></div>`:''}
  </div>
  <div class="sh">${T(['Lo que no se compra','То, что не купишь',"What money can't buy"])}</div>
  ${['t','r','b'].map(k=>`<div class="met" style="--c:${p.color}"><span>${t(METL[k])}</span><div class="bar"><span style="width:${p.met[k]*10}%"></span></div><b>${p.met[k]}</b></div>`).join('')}
  <div class="dream"><b>${T(['Sueño:','Мечта:','Dream:'])}</b> ${esc(t(d.n))} · ${fmt(d.c)}<br><span class="note">${T(['Para disfrutarlo necesitás {0}.','Чтобы насладиться ею, нужно: {0}.','To enjoy it you need {0}.'],req)}</span></div>`}
$('sheet').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!S)return;const p=S.players[sel];
  if(b.dataset.rev){reveal[p.id]=b.dataset.rev==='1';renderPanel();return}
  if(b.dataset.s){openTrade(b.dataset.s);return}
  if(p.id!==S.turn||!isMine())return;
  if(b.dataset.loan==='1'){card({c:'#7a4bb8',kind:T(['Banco','Банк','Bank']),title:T(['¿Pedir {0}?','Взять {0}?','Borrow {0}?'],fmt(loanU())),body:`<p>${T(['Te suma {0} de efectivo, pero agrega un <b>pasivo</b> de {0} y un <b>gasto</b> de {1} por mes hasta que lo devuelvas.','Добавляет {0} наличными, но и <b>пассив</b> на {0} плюс <b>расход</b> {1} в месяц, пока не вернёте.','Adds {0} in cash, but also a <b>liability</b> of {0} and an <b>expense</b> of {1} per month until you repay it.'],fmt(loanU()),fmt(loanU()*0.1))}</p>`+mbox('mid',T(['Pedí prestado solo para comprar algo que dé más flujo que lo que cuesta el préstamo.','Берите в долг только ради того, что приносит больше, чем стоит кредит.','Borrow only to buy something that yields more than the loan costs.']),[]),
    acts:[{l:T(['Pedir','Взять','Borrow']),cls:'gold',f:()=>{borrow(p,1);closeCard();teach([{t:T(['Préstamo del banco','Банковский кредит','Bank loan']),a:loanU(),z:'P',w:T(['Es plata que debés: va en Pasivos.','Это деньги, которые вы должны: в Пассивы.','It is money you owe: goes in Liabilities.'])},{t:T(['Intereses del préstamo por mes','Проценты по кредиту в месяц','Loan interest per month']),a:loanU()*0.1,z:'G',w:T(['Sale de tu bolsillo cada mes: es un Gasto.','Уходит из кармана каждый месяц: это Расход.','Leaves your pocket every month: it is an Expense.'])}],after)}},{l:T(['Mejor no','Лучше не надо','Better not']),cls:'sec',f:closeCard}]});return}
  if(b.dataset.sys){const a=p.assets[+b.dataset.sys];const c=Math.round(a.cost*.15);card({c:'#2f6fb8',kind:t(BK.gerber.n),title:T(['Armar sistemas en {0}','Системы для: {0}','Build systems in {0}'],t(a.n)),body:`<p>${T(['Escribís el manual de cómo se hace cada cosa y contratás a alguien que lo siga. Cuesta <b>{0}</b>.','Вы пишете инструкцию, как делается каждая вещь, и нанимаете человека, который ей следует. Стоит <b>{0}</b>.','You write the manual for how each thing is done and hire someone to follow it. It costs <b>{0}</b>.'],fmt(c))}</p>`+mbox('good',T(['Trabajar SOBRE el negocio, no EN el negocio.','Работать НАД бизнесом, а не В бизнесе.','Work ON the business, not IN the business.']),[T(['La renta sube de {0} a {1}.','Доход растёт с {0} до {1}.','Income rises from {0} to {1}.'],fmt(a.cf),fmt(Math.round(a.cf*1.25))),T(['Deja de quitarte tiempo libre en cada cobro.','Больше не отнимает свободное время при каждой выплате.','It stops taking your free time every payday.']),T(['Pasás de Autoempleado a Dueño de negocio.','Вы переходите из самозанятых во владельцы бизнеса.','You go from Self-employed to Business owner.'])]),
    acts:[{l:T(['Armar sistemas','Построить системы','Build systems']),cls:'gold',f:()=>{p.cash-=c;a.sys=true;a.cf=Math.round(a.cf*1.25);p.iq++;decide(p,'good');log(()=>T(['{0} armó sistemas en {1}: ahora funciona sin él.','{0} построил(а) системы в «{1}»: теперь всё работает без хозяина.','{0} built systems in {1}: now it runs without them.'],p.name,t(a.n)));closeCard();after()}},{l:T(['Ahora no','Не сейчас','Not now']),cls:'sec',f:closeCard}]});return}
  if(b.dataset.loan==='-1'){p.loan--;p.cash-=loanU();log(()=>T(['{0} devolvió {1} al banco. Ahorra {2} por mes.','{0} вернул(а) банку {1}. Экономит {2} в месяц.','{0} repaid {1} to the bank. Saves {2} per month.'],p.name,fmt(loanU()),fmt(loanU()*0.1)));decide(p,'good');after()}
  if(b.dataset.pay){const k=b.dataset.pay;const sv=p.e[k];p.cash-=p.debts[k];p.debts[k]=0;p.e[k]=k==='viv'?Math.round(p.e[k]*0.15):0;decide(p,'good');
    log(()=>T(['{0} canceló {1} y ahorra {2} por mes.','{0} погасил(а): {1} и экономит {2} в месяц.','{0} paid off {1} and saves {2} per month.'],p.name,t(DEN[k]).toLowerCase(),fmt(sv-p.e[k])));after()}
  if(b.dataset.px){const x=p.extra[+b.dataset.px];p.cash-=x.d;p.extra.splice(+b.dataset.px,1);decide(p,'good');log(()=>T(['{0} canceló las cuotas de {1}.','{0} погасил(а) рассрочку: {1}.','{0} paid off the installments for {1}.'],p.name,t(x.n)));after()}});
function renderMarket(){
  const p=S.players[sel];let cat='';const mo=T(['mes','мес','mo']);
  const rows=MKT.filter(m=>!(m.fxOnly&&S.cfg.cur==='USD')).map(m=>{let h='';if(m.c!==cat){cat=m.c;h+=`<tr class="cat"><td colspan="3">${t(CATN[cat])}</td></tr>`}
    const c1=chg(m.s,1),c12=chg(m.s,12),own=p.port[m.s];
    return h+`<tr data-s="${m.s}"><td><b>${esc(t(m.n))}</b><small>${m.s==='USD'?'1 US$ = '+fmt(S.fx):usd(S.mk[m.s].p)+(S.cfg.cur!=='USD'?' · '+fmt(pL(m.s)):'')}${m.d?' · '+T(['paga {0}%/año','платит {0}%/год','pays {0}%/yr'],(m.d*100).toFixed(1).replace('.',',')):''}</small></td>
    <td><b class="${c1>=0?'pos':'neg'}">${pct(c1)}</b><small>${mo}</small></td><td>${own?`<b>${fmt(own.q*pL(m.s))}</b><small class="${pL(m.s)>=own.avg?'pos':'neg'}">${pct(pL(m.s)/own.avg-1)}</small>`:`<small>${S.mk[m.s].h.length>2?T(['{0} desde el inicio','{0} с начала','{0} since start'],pct(c12)):'—'}</small>`}</td></tr>`}).join('');
  $('sheet').innerHTML=`<h3>${T(['Bolsa y cripto','Биржа и крипта','Stocks & crypto'])} <small>${T(['Mes {0}','Месяц {0}','Month {0}'],S.round)}${S.cfg.cur!=='USD'?' · 1 US$ = '+fmt(S.fx):''}</small></h3>
  <p class="note">${T(['Tocá una fila para ver el gráfico y comprar o vender (en tu turno). Los precios cambian cada mes. Arrancaron con valores reales del 3-dic-2026; los "aprox." son estimados.','Нажмите на строку, чтобы увидеть график и купить или продать (в свой ход). Цены меняются каждый месяц. Старт — реальные цены на 3 декабря 2026; «прибл.» — оценки.','Tap a row to see the chart and buy or sell (on your turn). Prices change every month. They started at real values from 3 Dec 2026; "approx." ones are estimates.'])}</p>
  <table class="mk"><tbody>${rows}</tbody></table>
  ${tip(T(['Las acciones y criptos solo suman a tu <b>ingreso por activos</b> si pagan dividendos o intereses. Las demás sirven para ganar efectivo comprando barato y vendiendo caro (ganancia de capital), y con ese efectivo comprar activos que den flujo.','Акции и крипта дают <b>пассивный доход</b>, только если платят дивиденды или проценты. Остальные — чтобы заработать наличные, купив дёшево и продав дорого (прирост капитала), а затем купить активы с потоком.','Stocks and crypto only add to your <b>passive income</b> if they pay dividends or interest. The rest are for earning cash by buying low and selling high (capital gain), then using it to buy cash-flowing assets.']))}`}
$('sheet').addEventListener('click',e=>{const r=e.target.closest('tr[data-s]');if(r&&tab==='mk')openTrade(r.dataset.s)});

/* =============== OPERAR EN BOLSA =============== */
function openTrade(s,ctx){const p=cur(),m=MK[s],own=p.port[s],can=isMine()&&(S.phase!=='act'||!!ctx);const pr=pL(s);
  const body=`${ctx?`<p>${esc(t(ctx))}</p>`:''}<p>${esc(t(m.w))}</p>${S.mk[s].h.length>1?spark(S.mk[s].h):`<p class="note">${T(['El gráfico se arma mes a mes durante la partida.','График строится месяц за месяцем по ходу игры.','The chart builds month by month during the game.'])}</p>`}
  <table><tr><td>${T(['Precio hoy','Цена сегодня','Price today'])}</td><td>${s==='USD'?fmt(pr)+T([' por dólar',' за доллар',' per dollar']):usd(S.mk[s].p)+(S.cfg.cur!=='USD'?' = '+fmt(pr):'')}</td></tr><tr><td>${T(['Último mes','Последний месяц','Last month'])}</td><td class="${chg(s,1)>=0?'pos':'neg'}">${pct(chg(s,1))}</td></tr>
  <tr><td>${T(['Últimos 3 meses','Последние 3 месяца','Last 3 months'])}</td><td class="${chg(s,3)>=0?'pos':'neg'}">${pct(chg(s,3))}</td></tr>${own?`<tr><td>${T(['Tenés ({0})','У вас ({0})','You hold ({0})'],esc(p.name))}</td><td>${fmt(own.q*pr)} <span class="${pr>=own.avg?'pos':'neg'}">${pct(pr/own.avg-1)}</span></td></tr>`:''}</table>
  ${can?`<div class="amt"><input type="number" id="amt" min="0" step="${M(100)}" value="${M(500)}" aria-label="${esc(T(['Monto a invertir','Сумма вложения','Amount to invest']))}"><button class="sec" data-q="${M(100)}">${fmt(M(100))}</button><button class="sec" data-q="${M(1000)}">${fmt(M(1000))}</button><button class="sec" data-q="all">${T(['Todo mi efectivo','Все мои наличные','All my cash'])}</button></div><div id="tv"></div>`:`<p class="note">${T(['Solo podés operar en tu turno.','Торговать можно только в свой ход.','You can only trade on your turn.'])}</p>`}`;
  const acts=[];if(can){acts.push({l:T(['Comprar','Купить','Buy']),cls:'gold',f:()=>buy(p,s,+$('amt').value||0,ctx)});if(own){acts.push({l:T(['Vender la mitad','Продать половину','Sell half']),cls:'sec',f:()=>sell(p,s,.5,ctx)},{l:T(['Vender todo','Продать всё','Sell all']),cls:'sec',f:()=>sell(p,s,1,ctx)})}}
  acts.push({l:ctx?T(['Paso','Пас','Pass']):T(['Cerrar','Закрыть','Close']),cls:'sec',f:ctx?done:()=>{closeCard();render()}});
  card({c:m.c==='C'?'#f4a32c':m.c==='A'?'#2f6fb8':'#13594e',kind:t(CATN[m.c])+' · '+s,title:t(m.n),body,acts});
  if(can){const upd=()=>{const a=+$('amt').value||0;const j=judgeTrade(p,s,a,'buy');$('tv').innerHTML=mbox(j.v,T(['Si comprás {0}:','Если купите на {0}:','If you buy {0}:'],fmt(a)),j.r)};$('amt').oninput=upd;
    $('cx').querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{$('amt').value=b.dataset.q==='all'?Math.max(0,Math.floor(p.cash)):b.dataset.q;upd()});upd()}}
function buy(p,s,amt,ctx){if(amt<=0)return;const j=judgeTrade(p,s,amt,'buy');pay(p,amt);const q=amt/pL(s);const h=p.port[s];
  if(h){h.avg=(h.avg*h.q+amt)/(h.q+q);h.q+=q}else p.port[s]={q,avg:pL(s)};decide(p,j.v);
  const price=usd(S.mk[s].p);log(()=>T(['{0} invirtió {1} en {2} a {3}.','{0} вложил(а) {1} в {2} по {3}.','{0} invested {1} in {2} at {3}.'],p.name,fmt(amt),t(MK[s].n),price));closeCard();
  const ch=[{t:t(MK[s].n)+' ('+fmt(amt)+')',a:amt,z:'A',w:T(['Algo que tenés y que podés vender: va en Activos.','То, что у вас есть и что можно продать: в Активы.','Something you own and can sell: goes in Assets.'])}];
  if(MK[s].d)ch.push({t:T(['Dividendos/intereses de {0} por mes','Дивиденды/проценты {0} в месяц','Dividends/interest from {0} per month'],t(MK[s].n)),a:amt*MK[s].d/12,z:'I',w:T(['Plata que te entra cada mes sin trabajar: Ingreso por activos.','Деньги, приходящие каждый месяц без работы: пассивный доход.','Money coming in every month without working: passive income.'])});
  teach(ch,ctx?done:after)}
function sell(p,s,fr,ctx){const h=p.port[s];const q=h.q*fr,val=q*pL(s),j=judgeTrade(p,s,val,'sell');const g=pct(pL(s)/h.avg-1);p.cash+=val;h.q-=q;if(h.q<1e-9)delete p.port[s];decide(p,j.v);
  log(()=>T(['{0} vendió {1} por {2} ({3}).','{0} продал(а) {1} за {2} ({3}).','{0} sold {1} for {2} ({3}).'],p.name,t(MK[s].n),fmt(val),g));closeCard();
  card({c:'#13594e',kind:T(['Venta','Продажа','Sale']),title:T(['Cobraste {0}','Вы получили {0}','You collected {0}'],fmt(val)),body:mbox(j.v,T(['Lo que dice el mentor:','Что говорит наставник:','What the mentor says:']),j.r),acts:[{l:T(['Seguir','Дальше','Continue']),cls:'gold',f:ctx?done:()=>{closeCard();after()}}]})}

/* =============== ORDENAR LA PLANILLA =============== */
function teach(chips,next){if(S.cfg.auto||!chips.length){next();return}const p=cur();let first=chips.map(()=>true),okc=chips.map(()=>false);
  const draw2=()=>{$('cx').querySelector('#chips').innerHTML=chips.map((c,i)=>`<div class="chip ${okc[i]?'ok':''}" id="ch${i}"><b>${esc(c.t)}${c.a?' · '+fmt(c.a):''}</b>
    ${okc[i]?`<div class="why">${T(['Va en <b>{0}</b>. {1}','Это <b>{0}</b>. {1}','Goes in <b>{0}</b>. {1}'],t(ZN[c.z]),esc(c.w))}</div>`:`<div class="opts">${['I','G','A','P','N'].map(z=>`<button class="${z}" data-c="${i}" data-z="${z}">${t(ZN[z])}</button>`).join('')}</div><div class="why" id="w${i}"></div>`}</div>`).join('');
    $('cx').querySelector('#okb').disabled=!okc.every(Boolean)};
  card({c:'#2f6fb8',kind:T(['Ordená tu planilla','Заполните таблицу','Sort your sheet']),title:T(['¿Dónde va cada cosa?','Куда что относится?','Where does each item go?']),body:`<p>${T(['Tocá el casillero correcto para cada línea. "No va" es para cosas que no ponen ni sacan {guita} de tu bolsillo cada mes.','Нажмите правильную графу для каждой строки. «Никуда» — для того, что не приносит и не забирает деньги каждый месяц.','Tap the right box for each line. "Nowhere" is for things that neither add nor take money from your pocket each month.'])}</p><div id="chips"></div>`,
    acts:[{l:T(['Listo','Готово','Done']),cls:'gold',f:()=>{const n=first.filter(Boolean).length;p.iq+=n;if(n)toast(T(['{0}: +{1} IQ financiero','{0}: +{1} финансового IQ','{0}: +{1} financial IQ'],p.name,n));closeCard();next()}}]});
  $('cx').querySelector('.acts button').id='okb';draw2();
  $('cx').querySelector('#chips').onclick=e=>{const b=e.target.closest('[data-z]');if(!b)return;const i=+b.dataset.c,c=chips[i];
    if(b.dataset.z===c.z){okc[i]=true;draw2()}else{first[i]=false;const el=$('ch'+i);el.classList.remove('ko');void el.offsetWidth;el.classList.add('ko');const z=b.dataset.z;
      const hint=z==='A'&&c.z==='N'?T(['un activo pone plata en tu bolsillo; esto no.','актив кладёт деньги в карман; это — нет.','an asset puts money in your pocket; this does not.']):z==='I'&&c.z==='A'?T(['lo que tenés es un activo; lo que te paga cada mes es el ingreso.','то, чем вы владеете, — актив; то, что он платит каждый месяц, — доход.','what you own is an asset; what it pays each month is income.']):z==='G'&&c.z==='P'?T(['el gasto es lo que pagás por mes; la deuda total es un pasivo.','расход — это ежемесячный платёж; весь долг — пассив.','the expense is what you pay per month; the total debt is a liability.']):z==='P'&&c.z==='G'?T(['el pasivo es la deuda total; la cuota mensual es un gasto.','пассив — это весь долг; ежемесячный платёж — расход.','the liability is the total debt; the monthly payment is an expense.']):T(['¿pone plata en tu bolsillo, la saca cada mes, es algo que tenés o algo que debés?','это приносит деньги, забирает их каждый месяц, это то, чем вы владеете, или то, что вы должны?','does it put money in your pocket, take it out monthly, is it something you own or something you owe?']);
      $('w'+i).innerHTML=`${T(['No va en {0}.','Не в «{0}».','Not in {0}.'],t(ZN[z]))} <b>${T(['Pista:','Подсказка:','Hint:'])}</b> ${hint}`}}}

/* =============== TURNO =============== */
function handoff(){const p=cur();if(S.online){render();if(isMine())toast(T(['¡Te toca, {0}!','Ваш ход, {0}!','Your turn, {0}!'],p.name));return}
  if(S.players.length<2){render();return}
  card({c:p.color,kind:T(['Mes {0}','Месяц {0}','Month {0}'],S.round),title:T(['Le toca a {0}','Ход: {0}',"{0}'s turn"],p.name),body:`<p>${T(['Pasale el dispositivo a <b>{0}</b>.','Передайте устройство: <b>{0}</b>.','Hand the device to <b>{0}</b>.'],esc(p.name))}</p>${p.fast?`<p>${T(['Está en <b>Vía Libre</b>: ya vive de sus activos.','На <b>Скоростной дорожке</b>: уже живёт за счёт активов.','On the <b>Fast Track</b>: already living off assets.'])}</p>`:''}`,acts:[{l:T(['Soy {0}, ¡vamos!','Я {0}, поехали!',"I'm {0}, let's go!"],p.name),cls:'gold',f:()=>{closeCard();sel=S.turn;view=p.fast?'fast':'rat';render()}}]})}
function roll(n){const p=cur();if(S.phase!=='roll'||!isMine())return;if(p.charity>0)p.charity--;
  const ds=[...Array(n)].map(d6);const steps=ds.reduce((a,b)=>a+b,0);const track=p.fast?FAST:RAT;let crossed=0;
  for(let i=0;i<steps;i++){p.pos=(p.pos+1)%track.length;if(track[p.pos]==='cobro'&&i<steps-1)crossed++}
  S.phase='act';ROLLING=true;view=p.fast?'fast':'rat';sel=S.turn;const target=p.pos;p.pos=(p.pos-steps+track.length*10)%track.length;S.lastDice=ds.map(d6);render();
  const box=$('dice');box.classList.add('rolling');clack(9);let k=0;
  const iv=setInterval(()=>{k++;if(k<9){const bx=$('dice');if(bx)bx.innerHTML=ds.map(()=>dieH(d6())).join('');return}clearInterval(iv);
    S.lastDice=ds;p.pos=target;ROLLING=false;render();const b2=$('dice');if(b2)b2.classList.add('landed');
    for(let i=0;i<crossed;i++)payday(p,true);save();setTimeout(()=>land(p,track[p.pos]),650)},80)}
function payday(p,passing){
  if(p.fast){p.cash+=p.fcf;log(()=>T(['{0} cobra su flujo de Vía Libre: {1}.','{0} получает поток Скоростной дорожки: {1}.','{0} collects Fast Track cash flow: {1}.'],p.name,fmt(p.fcf)));if(passing)toast(T(['{0} cobra {1}','{0} получает {1}','{0} gets {1}'],p.name,fmt(p.fcf)));return}
  p.pays++;let sal=p.sal;const nts=[];
  if(p.v){const r=d6();const x=[0.7,0.85,1,1,1.15,1.4][r-1];sal=Math.round(p.sal*x);
    const what=p.prof==='rieltor'?['las operaciones','сделки','deals']:p.prof==='mag'||p.prof==='com'?['la gorra','шляпа','tips']:['tts','ugc','ecom','moda','rev','str'].includes(p.prof)?['las ventas','продажи','sales']:['la clientela','клиенты','clients'];
    const kind=x<1?['flojo','слабый','slow']:x>1?['muy bueno','отличный','great']:['normal','обычный','normal'];
    nts.push(()=>T([' Dado de {0}: {1} → mes {2}.',' Кубик ({0}): {1} → месяц {2}.',' {0} die: {1} → {2} month.'],t(what),r,t(kind)))}
  const c=sal+passive(p)-expenses(p);
  const busy=p.assets.filter(a=>a.key==='neg'&&!a.sys).length;if(busy){addMet(p,{t:-1});nts.push(()=>T([' Tu negocio depende de vos: −1 tiempo libre.',' Ваш бизнес зависит от вас: −1 свободное время.',' Your business depends on you: −1 free time.']))}
  if(p.pend){const pd=p.pend;p.cash+=pd;nts.push(()=>T([' Cobra lo que esperó: +{0}.',' Получает то, чего ждал(а): +{0}.',' Collects what they waited for: +{0}.'],fmt(pd)));p.pend=0}
  if(S.cfg.cur==='ARS'&&p.pays%3===0){for(const k in p.e)p.e[k]=Math.round(p.e[k]*1.06);p.sal=Math.round(p.sal*1.03);p.assets.forEach(a=>{if(a.cf>0)a.cf=Math.round(a.cf*1.06)});
    nts.push(()=>T([' Inflación: gastos +6%, {0} +3%, rentas +6%.',' Инфляция: расходы +6%, зарплата +3%, аренда +6%.',' Inflation: expenses +6%, salary +3%, rents +6%.'],t(W.sueldo)));toast(T(['Inflación: los activos te protegen, el efectivo no','Инфляция: активы защищают, наличные — нет',"Inflation: assets protect you, cash doesn't"]))}
  p.cash+=c;if(p.cash<0)pay(p,0);log(()=>T(['{0} cobra: {1}.','{0} получает: {1}.','{0} gets paid: {1}.'],p.name,(c>=0?'+':'')+fmt(c))+nts.map(f=>f()).join(''));
  if(passing)toast(T(['{0} pasa por Cobro: {1}','{0} проходит Выплату: {1}','{0} passes Payday: {1}'],p.name,fmt(c)))}
const ok=()=>({l:T(['Seguir','Дальше','Continue']),cls:'gold',f:done});
function land(p,k){
  if(k==='cobro'){payday(p,false);return card({c:SQ.cobro[2],kind:t(SQ.cobro[1]),title:p.fast?T(['Cobrás tu flujo','Вы получаете поток','You collect your cash flow']):T(['Día de cobro','День выплаты','Payday']),body:`<p>${esc(L(S.log[0]))}</p>`+(p.fast?'':tip(flow(p)>0?T(['Tu flujo es <b>{0}</b>. Guardá una parte para invertir: si lo gastás todo, nunca salís de la Rueda.','Ваш поток: <b>{0}</b>. Откладывайте часть на инвестиции: если тратить всё, из Крысиных бегов не выйти.','Your cash flow is <b>{0}</b>. Save part to invest: if you spend it all, you never leave the Rat Race.'],fmt(flow(p))):T(['Tu flujo es negativo (<b>{0}</b>): gastás más de lo que entra. Bajá un gasto o cancelá la deuda más cara.','Поток отрицательный (<b>{0}</b>): тратите больше, чем получаете. Сократите расход или погасите самый дорогой долг.','Your cash flow is negative (<b>{0}</b>): you spend more than you earn. Cut an expense or pay off the most expensive debt.'],fmt(flow(p))))),acts:[ok()]})}
  if(k==='opp')return card({c:SQ.opp[2],kind:T(['Oportunidad','Возможность','Opportunity']),title:T(['¿Qué buscás?','Что ищете?','What are you looking for?']),body:`<p>${T(['Tenés <b>{0}</b>.','У вас <b>{0}</b>.','You have <b>{0}</b>.'],fmt(p.cash))}</p><table><tr><td><b>${T(['Flujo chico','Малая сделка','Small deal'])}</b></td><td>${T(['poca entrada, renta mensual','малый взнос, ежемесячный доход','small down payment, monthly income'])}</td></tr><tr><td><b>${T(['Flujo grande','Большая сделка','Big deal'])}</b></td><td>${T(['mucha entrada, mucha renta','большой взнос, большой доход','big down payment, big income'])}</td></tr><tr><td><b>${T(['Ganancia de capital','Прирост капитала','Capital gain'])}</b></td><td>${T(['comprar, esperar y vender más caro','купить, подождать и продать дороже','buy, wait and sell higher'])}</td></tr></table>`+tip(T(['Para salir de la Rueda necesitás <b>flujo</b>. La ganancia de capital sirve para juntar efectivo rápido… o perderlo.','Чтобы выйти из Крысиных бегов, нужен <b>денежный поток</b>. Прирост капитала помогает быстро собрать наличные… или потерять их.','To leave the Rat Race you need <b>cash flow</b>. Capital gains help you collect cash fast… or lose it.'])),
    acts:[{l:T(['Flujo chico','Малая сделка','Small deal']),cls:'gold',f:()=>opp(p,draw('ops',OPS))},{l:T(['Flujo grande','Большая сделка','Big deal']),f:()=>opp(p,draw('opg',OPG))},{l:T(['Ganancia de capital','Прирост капитала','Capital gain']),cls:'sec',f:()=>capg(p,draw('cap',CAP))}]});
  if(k==='gus'){const others=S.players.filter(x=>x.id!==p.id);
    if(others.length&&Math.random()<0.35){const o=others[Math.floor(Math.random()*others.length)];const isD=/dani/i.test(o.name);
      const pool=LOVE.filter(x=>!x.dani||isD);const g=pool[Math.floor(Math.random()*pool.length)];
      return gustito(p,{...g,n:g.n.map(s=>s.split('{0}').join(p.name).split('{1}').join(o.name)),love:o.name})}
    return gustito(p,draw('gus',GUS))}
  if(k==='libro')return libro(p);
  if(k==='vida')return vida(p,draw('vida',VIDA));
  if(k==='fut')return futuro(p,draw('fut',FUT));
  if(k==='merc')return mercado(p,draw('merc',MERC));
  if(k==='preg'){const q=draw('preg',PREG);log(()=>T(['Charla: {0}','Беседа: {0}','Table talk: {0}'],t(q)));save();
    return card({c:SQ.preg[2],kind:T(['Charla en la mesa','Беседа за столом','Table talk']),title:t(q),body:`<p>${T(['Todos responden, empezando por quien cayó acá. No hay respuestas incorrectas.','Отвечают все, начиная с того, кто сюда попал. Неправильных ответов нет.','Everyone answers, starting with whoever landed here. There are no wrong answers.'])}</p>${S.online?`<p class="note">${T(['Si juegan a distancia, respondan por videollamada o por chat.','Если играете на расстоянии, отвечайте по видеосвязи или в чате.','If you play remotely, answer by video call or chat.'])}</p>`:''}`,acts:[{l:T(['Ya respondimos todos','Все ответили','Everyone answered']),cls:'gold',f:()=>{S.players.forEach(x=>addMet(x,{r:has(x,'goleman')?2:1}));log(()=>T(['Charla en familia: todos suman relaciones.','Семейная беседа: все получают очки отношений.','Family chat: everyone gains relationship points.']));done()}}]})}
  if(k==='ayu'){const d=Math.round(income(p)*0.1);return card({c:SQ.ayu[2],kind:t(SQ.ayu[1]),title:T(['¿Donás el 10% de tus ingresos?','Пожертвуете 10% дохода?','Donate 10% of your income?']),body:`<p>${T(['Serían <b>{0}</b>. A cambio, durante 3 turnos podés tirar 1 o 2 dados.','Это <b>{0}</b>. Взамен 3 хода можно бросать 1 или 2 кубика.','That is <b>{0}</b>. In return, for 3 turns you can roll 1 or 2 dice.'],fmt(d))}</p>`+tip(T(['Dar también es parte de ser rico: genera vínculos y oportunidades.','Отдавать — тоже часть богатства: это создаёт связи и возможности.','Giving is also part of being rich: it builds bonds and opportunities.'])),
    acts:[{l:T(['Doy','Жертвую','I give']),cls:'gold',f:()=>{pay(p,d);p.charity=3;addMet(p,{r:1,b:1});log(()=>T(['{0} donó {1}.','{0} пожертвовал(а) {1}.','{0} donated {1}.'],p.name,fmt(d)));done()}},{l:T(['Esta vez no','В этот раз нет','Not this time']),cls:'sec',f:done}]})}
  if(k==='paro'){const e=expenses(p);return card({c:SQ.paro[2],kind:t(SQ.paro[1]),title:T(['Te quedás sin {laburo}','Вы потеряли работу','You lose your job']),body:`<p>${T(['Pagás un mes de gastos (<b>{0}</b>) y perdés 2 turnos{1}.','Вы платите месячные расходы (<b>{0}</b>) и пропускаете 2 хода{1}.','You pay one month of expenses (<b>{0}</b>) and lose 2 turns{1}.'],fmt(e),has(p,'housel')&&cush(p)>=3?T([' (con tu colchón, solo 1)',' (с подушкой — только 1)',' (with your cushion, only 1)']):'')}</p>`+tip(T(['Tus ingresos por activos ({0}) siguen entrando aunque pierdas el {laburo}. Por eso los activos te dan seguridad.','Пассивный доход ({0}) продолжает поступать, даже если вы потеряли работу. Поэтому активы дают безопасность.','Your passive income ({0}) keeps coming in even if you lose your job. That is why assets give you security.'],fmt(passive(p)))),
    acts:[{l:T(['Uf, pago','Эх, плачу','Ugh, I pay']),cls:'bad',f:()=>{const ok3=has(p,'housel')&&cush(p)>=3;pay(p,e);p.skip=ok3?1:2;if(ok3)log(()=>T(['{0} tenía colchón: pierde solo 1 turno.','У {0} была подушка: пропускает только 1 ход.','{0} had a cushion: loses only 1 turn.'],p.name));p.charity=0;addMet(p,{b:-1});log(()=>T(['{0} se quedó sin {laburo}.','{0} потерял(а) работу.','{0} lost their job.'],p.name));done()}}]})}
  if(k==='neg'){const b=draw('fb',FBIZ);const c=M(b.c),cf=M(b.cf);return card({c:SQ.neg[2],kind:T(['Negocio Vía Libre','Бизнес Скоростной дорожки','Fast Track business']),title:t(b.n),body:`<p>${T(['Cuesta <b>{0}</b> y suma <b>+{1}</b> a tu flujo de Vía Libre.','Стоит <b>{0}</b> и добавляет <b>+{1}</b> к потоку Скоростной дорожки.','Costs <b>{0}</b> and adds <b>+{1}</b> to your Fast Track cash flow.'],fmt(c),fmt(cf))}</p>`+mbox(c/cf<40?'good':'mid',T(['Recuperás la inversión en {0} cobros.','Вложения вернутся за {0} выплат.','You recover the investment in {0} paydays.'],Math.ceil(c/cf)),[]),
    acts:[{l:T(['Comprar','Купить','Buy']),cls:'gold',dis:p.cash<c,f:()=>{p.cash-=c;p.fcf+=cf;p.fbiz.push({n:b.n,cf});decide(p,'good');log(()=>T(['{0} compró {1}.','{0} купил(а) {1}.','{0} bought {1}.'],p.name,t(b.n)));done()}},{l:T(['Paso','Пас','Pass']),cls:'sec',f:done}]})}
  if(k==='sue')return sueno(p,S.fdreams[SUEPOS.indexOf(p.pos)]);
  if(k==='imp'){const x=draw('imp',IMP);return card({c:SQ.imp[2],kind:T(['Imprevisto','Неожиданность','Setback']),title:t(x.n),body:`<p>${t(x.t)}</p>`+tip(T(['En Vía Libre también hay golpes: por eso conviene tener el dinero repartido en activos y no todo en efectivo.','На Скоростной дорожке тоже бывают удары: поэтому деньги лучше распределять по активам, а не держать всё наличными.','The Fast Track has setbacks too: that is why it pays to spread money across assets, not all in cash.'])),acts:[{l:T(['Aceptar','Принять','Accept']),cls:'bad',f:()=>{
    if(x.half)p.cash=Math.round(p.cash*(has(p,'housel')&&cush(p)>=3?.75:.5));if(x.skip)p.skip=x.skip;addMet(p,x.m);
    if(x.lose&&p.fbiz.length){p.fbiz.sort((a,b)=>a.cf-b.cf);const l=p.fbiz.shift();p.fcf-=l.cf;log(()=>T(['{0} perdió {1}.','{0} потерял(а) {1}.','{0} lost {1}.'],p.name,t(l.n)))}log(()=>p.name+': '+t(x.n)+'.');done()}}]})}}
function libro(p){const left=BOOKS.filter(b=>!has(p,b.id));const c=M(25);
  if(!left.length)return card({c:SQ.libro[2],kind:t(SQ.libro[1]),title:T(['Ya leíste los tres','Вы прочли все три','You read all three']),body:tip(T(['Repasás tus notas y te acordás de lo aprendido. +1 IQ financiero.','Вы перечитываете заметки и вспоминаете выученное. +1 финансовый IQ.','You review your notes and remember what you learned. +1 financial IQ.'])),acts:[{l:T(['Seguir','Дальше','Continue']),cls:'gold',f:()=>{p.iq++;done()}}]});
  card({c:SQ.libro[2],kind:t(SQ.libro[1]),title:T(['¿Qué libro leés?','Какую книгу читаете?','Which book do you read?']),body:`<p>${T(['Cuesta {0} y 1 punto de tiempo libre. Cada libro te da un poder para el resto del juego.','Стоит {0} и 1 очко свободного времени. Каждая книга даёт способность до конца игры.','Costs {0} and 1 point of free time. Each book gives you a power for the rest of the game.'],fmt(c))}</p>`+left.map(b=>`<div class="bk" style="--c:${b.c}"><h4>${t(b.n)}</h4><div class="au">${t(b.a)}</div><p>${t(b.idea)}</p><div class="pw"><b>${T(['Poder:','Способность:','Power:'])}</b> ${t(b.pw)}</div></div>`).join('')+tip(T(['Invertir en vos es la primera inversión. Lo que aprendés no te lo puede quitar ninguna crisis.','Инвестиции в себя — первые инвестиции. Знания не отнимет никакой кризис.','Investing in yourself is the first investment. No crisis can take away what you learn.'])),
    acts:left.map(b=>({l:T(['Leer: {0}','Читать: {0}','Read: {0}'],t(b.n)),cls:'gold',f:()=>quiz(p,b)})).concat([{l:T(['Ahora no','Не сейчас','Not now']),cls:'sec',f:done}])})}
function quiz(p,b){pay(p,M(25));addMet(p,{t:-1});p.books.push(b.id);log(()=>T(['{0} leyó "{1}" ({2}).','{0} прочитал(а) «{1}» ({2}).','{0} read "{1}" ({2}).'],p.name,t(b.n),t(b.a).split(' · ')[0]));
  card({c:b.c,kind:T(['Pregunta del libro','Вопрос по книге','Book question']),title:t(b.q.t),body:`<p>${T(['Respondé para ganar +2 IQ financiero.','Ответьте и получите +2 финансового IQ.','Answer to earn +2 financial IQ.'])}</p>`,acts:b.q.o.map((o,i)=>({l:t(o),cls:'sec',f:()=>{const good=i===b.q.ok;if(good){p.iq+=2;toast(T(['{0}: +2 IQ financiero','{0}: +2 финансового IQ','{0}: +2 financial IQ'],p.name))}
    card({c:b.c,kind:good?T(['¡Correcto!','Верно!','Correct!']):T(['Casi','Почти','Almost']),title:good?T(['¡Bien!','Отлично!','Well done!']):T(['La respuesta era otra','Правильный ответ другой','The answer was different']),body:`<p><b>${t(b.q.o[b.q.ok])}</b></p><div class="pw" style="background:var(--soft);border-radius:10px;padding:8px 10px"><b>${T(['Tu nuevo poder:','Ваша новая способность:','Your new power:'])}</b> ${t(b.pw)}</div>`,acts:[ok()]})}}))})}

function opp(p,o){const cost=M(o.cost),down=M(o.down);let cf=Math.round(M(o.cf)*B());const bon=o.b&&o.b.p.includes(p.prof);if(bon)cf=Math.round(M(o.b.cf)*B());
  const j=judgeAsset(p,down,cf);
  const body=`<p>${esc(t(o.t))}</p><table><tr><td>${T(['Precio','Цена','Price'])}</td><td>${fmt(cost)}</td></tr><tr><td>${T(['Entrada (pagás hoy)','Взнос (платите сегодня)','Down payment (today)'])}</td><td>${fmt(down)}</td></tr>${cost>down?`<tr><td>${T(['Hipoteca o préstamo','Ипотека или кредит','Mortgage or loan'])}</td><td>${fmt(cost-down)}</td></tr>`:''}<tr><td>${T(['Renta neta por mes','Чистый доход в месяц','Net income per month'])}</td><td class="pos">+${fmt(cf)}</td></tr></table>`
    +(bon?`<p>${T(['<b>Bonus de oficio:</b> como {0} le sacás mucho más jugo.','<b>Бонус профессии:</b> как {0} вы выжимаете из этого гораздо больше.','<b>Trade bonus:</b> as a {0} you get much more out of it.'],esc(pn(p)))}</p>`:'')+(o.m?`<p class="note">${T(['Efecto en tu vida: {0}.','Влияние на жизнь: {0}.','Effect on your life: {0}.'],metTxt(o.m))}</p>`:'')+mbox(j.v,T(['El mentor analiza:','Наставник анализирует:','The mentor analyzes:']),j.r);
  card({c:SQ.opp[2],kind:T(['Oportunidad de flujo','Сделка с потоком','Cash flow deal']),title:t(o.n),body,acts:[{l:p.cash<down?T(['Comprar con préstamo','Купить в кредит','Buy with a loan']):T(['Comprar','Купить','Buy']),cls:'gold',f:()=>{pay(p,down);const a={n:o.n,key:o.key,cost,mort:Math.max(0,cost-down),cf};p.assets.push(a);addMet(p,o.m);decide(p,j.v);
    log(()=>T(['{0} compró {1} (+{2}/mes).','{0} купил(а) {1} (+{2}/мес).','{0} bought {1} (+{2}/mo).'],p.name,t(o.n),fmt(cf)));closeCard();
    teach([{t:t(o.n),a:cost,z:'A',w:T(['Es algo tuyo que pone plata en tu bolsillo: Activos.','Это ваше и приносит деньги: Активы.','It is yours and puts money in your pocket: Assets.'])}].concat(a.mort?[{t:T(['Hipoteca de {0}','Ипотека: {0}','Mortgage on {0}'],t(o.n)),a:a.mort,z:'P',w:T(['Es lo que le debés al banco por esta compra: Pasivos.','Это долг банку за покупку: Пассивы.','It is what you owe the bank for this purchase: Liabilities.'])}]:[],[{t:T(['Renta de {0} por mes','Доход от «{0}» в месяц','Income from {0} per month'],t(o.n)),a:cf,z:'I',w:T(['Te entra cada mes sin trabajar: Ingreso por activos.','Приходит каждый месяц без работы: пассивный доход.','Comes in every month without working: passive income.'])}]),done)}},
    {l:T(['Paso','Пас','Pass']),cls:'sec',f:()=>{if(j.v==='bad')decide(p,'good');done()}}]})}
function capg(p,o){
  if(o.k==='stock')return openTrade(o.s,o.t);
  const kind=T(['Ganancia de capital','Прирост капитала','Capital gain']);
  if(o.k==='flip'){const cost=M(o.cost),down=M(o.down),cf=M(o.cf);const j=judgeAsset(p,down,cf);
    return card({c:SQ.opp[2],kind,title:t(o.n),body:`<p>${esc(t(o.t))}</p><table><tr><td>${T(['Precio','Цена','Price'])}</td><td>${fmt(cost)}</td></tr><tr><td>${T(['Entrada','Взнос','Down payment'])}</td><td>${fmt(down)}</td></tr><tr><td>${T(['Mantenimiento por mes','Содержание в месяц','Upkeep per month'])}</td><td class="neg">${fmt(cf)}</td></tr></table>`+mbox(j.v,T(['El mentor analiza:','Наставник анализирует:','The mentor analyzes:']),j.r),
      acts:[{l:T(['Comprar','Купить','Buy']),cls:'gold',f:()=>{pay(p,down);p.assets.push({n:o.n,key:o.key,cost,mort:cost-down,cf});decide(p,j.v);log(()=>T(['{0} compró {1} para revender.','{0} купил(а) {1} для перепродажи.','{0} bought {1} to resell.'],p.name,t(o.n)));closeCard();
        teach([{t:t(o.n),a:cost,z:'A',w:T(['Es tuyo y lo podés vender: Activos (aunque hoy no dé renta).','Это ваше и можно продать: Активы (хоть сейчас и без дохода).','It is yours and you can sell it: Assets (even with no income today).'])},{t:T(['Hipoteca de {0}','Ипотека: {0}','Mortgage on {0}'],t(o.n)),a:cost-down,z:'P',w:T(['Lo que debés: Pasivos.','Что вы должны: Пассивы.','What you owe: Liabilities.'])},{t:T(['Mantenimiento por mes','Содержание в месяц','Upkeep per month']),a:-cf,z:'G',w:T(['Sale de tu bolsillo cada mes: Gastos.','Уходит из кармана каждый месяц: Расходы.','Leaves your pocket every month: Expenses.'])}],done)}},{l:T(['Paso','Пас','Pass']),cls:'sec',f:done}]})}
  const c=M(o.cost);const v=c>p.cash?'bad':'mid';
  const r=[T(['Es una apuesta: en 6 casos posibles, {0} pierden plata y {1} ganan.','Это ставка: из 6 вариантов в {0} вы теряете, в {1} выигрываете.','It is a bet: of 6 possible outcomes, {0} lose money and {1} win.'],o.out.filter(x=>x<1).length,o.out.filter(x=>x>1).length),c>p.cash?T(['No te alcanza: apostar con plata prestada es la forma más rápida de fundirse.','Не хватает: ставить заёмные деньги — самый быстрый путь к разорению.','Not enough: betting borrowed money is the fastest way to go broke.']):T(['Poné solo lo que estés dispuesto a perder.','Ставьте только то, что готовы потерять.','Only put in what you are willing to lose.'])];
  card({c:SQ.opp[2],kind,title:t(o.n),body:`<p>${esc(t(o.t))}</p><p>${T(['Ponés <b>{0}</b> y tirás un dado: {1}','Вы ставите <b>{0}</b> и бросаете кубик: {1}','You put in <b>{0}</b> and roll a die: {1}'],fmt(c),o.out.map((x,i)=>`${i+1}→${x===0?T(['perdés todo','всё теряете','lose it all']):'×'+String(x).replace('.',',')}`).join(' · '))}</p>`+mbox(v,T(['El mentor analiza:','Наставник анализирует:','The mentor analyzes:']),r),
    acts:[{l:T(['Me la juego','Рискую','I take the bet']),cls:'gold',f:()=>{pay(p,c);const r6=d6(),x=o.out[r6-1],w=Math.round(c*x);p.cash+=w;decide(p,v);log(()=>T(['{0} invirtió {1} en {2}: salió {3}, recibe {4}.','{0} вложил(а) {1} в «{2}»: выпало {3}, получает {4}.','{0} invested {1} in {2}: rolled {3}, gets {4}.'],p.name,fmt(c),t(o.n),r6,fmt(w)));
      card({c:x>=1?'#1f8a4c':'#c8382b',kind:T(['Resultado','Результат','Result']),title:T(['Salió {0}: {1}','Выпало {0}: {1}','Rolled {0}: {1}'],r6,x===0?T(['perdiste todo','вы потеряли всё','you lost it all']):x<1?T(['perdiste {0}','вы потеряли {0}','you lost {0}'],fmt(c-w)):T(['ganaste {0}','вы выиграли {0}','you won {0}'],fmt(w-c))),body:tip(x>=1?T(['Bien. Ahora la clave es usar esa ganancia para comprar activos que den flujo.','Отлично. Теперь главное — вложить выигрыш в активы с потоком.','Nice. Now the key is to use that gain to buy cash-flowing assets.']):T(['Así es el riesgo. Por eso nunca se apuesta lo que necesitás para vivir.','Таков риск. Поэтому никогда не ставят то, что нужно на жизнь.','That is risk. That is why you never bet what you need to live on.'])),acts:[ok()]})}},{l:T(['Paso','Пас','Pass']),cls:'sec',f:done}]})}
function gustito(p,g){const c=M(g.c||0);const kind=t(SQ.gus[1]);
  if(g.ex){return card({c:SQ.gus[2],kind,title:t(g.n),body:`<p>${T(['Se suman <b>{0}</b> por mes a tus gastos.','К расходам добавляется <b>{0}</b> в месяц.','<b>{0}</b> per month is added to your expenses.'],fmt(M(g.ex)))}</p>`+mbox('bad',T(['Los gastos chiquitos de cada mes son los que más te frenan.','Мелкие ежемесячные траты тормозят сильнее всего.','Small monthly expenses are what hold you back the most.']),[T(['Revisá tus suscripciones: si no las usás, cancelalas.','Проверьте подписки: если не пользуетесь — отмените.',"Check your subscriptions: if you don't use them, cancel them."])]),
    acts:[{l:T(['Las cancelo después','Отменю потом',"I'll cancel later"]),cls:'bad',f:()=>{p.extra.push({n:g.n,m:M(g.ex)});decide(p,'bad');log(()=>T(['{0} suma {1}.','{0} добавляет: {1}.','{0} adds {1}.'],p.name,t(g.n)));closeCard();teach([{t:T(['{0} por mes','{0} в месяц','{0} per month'],t(g.n)),a:M(g.ex),z:'G',w:T(['Sale cada mes: Gastos.','Уходит каждый месяц: Расходы.','Goes out every month: Expenses.'])}],done)}}]})}
  const acts=[{l:T(['Pago {0} al contado','Плачу {0} сразу','Pay {0} in cash'],fmt(c)),cls:'bad',f:()=>{pay(p,c);p.gus+=c;addMet(p,g.m);log(()=>T(['{0} gastó {1} en {2}.','{0} потратил(а) {1} на: {2}.','{0} spent {1} on {2}.'],p.name,fmt(c),t(g.n)));closeCard();teach([{t:t(g.n),a:c,z:'N',w:T(['No pone plata en tu bolsillo: no es un activo. Ya lo pagaste y listo.','Не приносит денег: это не актив. Заплатили — и всё.',"It doesn't put money in your pocket: not an asset. You paid and that's it."])}],done)}}];
  if(g.cu)acts.push({l:T(['En cuotas: +{0}/mes','В рассрочку: +{0}/мес','In installments: +{0}/mo'],fmt(M(g.cu.m))),cls:'sec',f:()=>{p.extra.push({n:g.n,m:M(g.cu.m),d:M(g.cu.d)});p.gus+=M(g.cu.d);addMet(p,g.m);decide(p,'bad');log(()=>T(['{0} compró {1} en cuotas.','{0} купил(а) {1} в рассрочку.','{0} bought {1} in installments.'],p.name,t(g.n)));closeCard();
    teach([{t:T(['Deuda por {0}','Долг за: {0}','Debt for {0}'],t(g.n)),a:M(g.cu.d),z:'P',w:T(['Lo que debés: Pasivos.','Что вы должны: Пассивы.','What you owe: Liabilities.'])},{t:T(['Cuota mensual de {0}','Ежемесячный платёж: {0}','Monthly payment for {0}'],t(g.n)),a:M(g.cu.m),z:'G',w:T(['Sale cada mes: Gastos.','Уходит каждый месяц: Расходы.','Goes out every month: Expenses.'])},{t:t(g.n),z:'N',w:T(['Aunque lo tengas, no te da plata: no es un activo. Kiyosaki lo llama un "capricho".','Хоть вещь и ваша, денег она не приносит: это не актив. Кийосаки называет это «прихотью».','Even if you own it, it gives you no money: not an asset. Kiyosaki calls it a "doodad".'])}],done)}});
  if(has(p,'goleman')&&!g.tried)acts.unshift({l:T(['Respiro y espero 24 h','Выдыхаю и жду 24 ч','I breathe and wait 24 h']),cls:'',f:()=>{const r=d6();if(r>=3){addMet(p,{b:1});p.iq++;decide(p,'good');log(()=>T(['{0} frenó el impulso de comprar {1}.','{0} сдержал(а) порыв купить: {1}.','{0} resisted the urge to buy {1}.'],p.name,t(g.n)));
    card({c:'#e0559c',kind:t(BK.goleman.n),title:T(['Dado {0}: ¡frenaste el impulso!','Кубик {0}: вы сдержали порыв!','Die {0}: you resisted the urge!'],r),body:tip(T(['Al día siguiente ya no lo querías tanto. Eso es controlar el impulso: el gasto que no hiciste es riqueza que no se ve (Housel).','На следующий день уже не так хотелось. Это и есть контроль порыва: несделанная трата — невидимое богатство (Хаузел).',"The next day you didn't want it as much. That is impulse control: the money you didn't spend is invisible wealth (Housel)."])),acts:[ok()]})}
    else{log(()=>T(['{0} intentó esperar, pero el impulso ganó.','{0} пытался(лась) подождать, но порыв победил.','{0} tried to wait, but the urge won.'],p.name));gustito(p,{...g,tried:1})}}});
  card({c:SQ.gus[2],kind,title:t(g.n),body:(g.love?`<div class="q">${T(['¡Qué amor sos con {0}! {0} te extraña mucho ❤️','Как мило с твоей стороны! {0} очень по тебе скучает ❤️','How sweet of you! {0} misses you a lot ❤️'],esc(g.love))}</div>`:'')+(g.tried?`<p>${T(['<b>Esperaste, pero el impulso ganó.</b>','<b>Вы подождали, но порыв победил.</b>','<b>You waited, but the urge won.</b>'])}</p>`:'')+`<p>${has(p,'goleman')&&!g.tried?T(['Te dan ganas de comprarlo. Podés pagarlo o respirar y esperar.','Хочется купить. Можно заплатить или выдохнуть и подождать.','You feel like buying it. You can pay or breathe and wait.']):T(['Es obligatorio: ya lo compraste.','Это обязательно: вы уже купили.','It is mandatory: you already bought it.'])} ${T(['Elegí cómo pagarlo{0}.','Выберите, как платить{0}.','Choose how to pay{0}.'],g.m?' ('+metTxt(g.m)+')':'')}</p>`+(g.cu?mbox('mid',T(['Contado vs cuotas','Сразу или в рассрочку','Cash vs installments']),[T(['Al contado: pagás {0} y se termina.','Сразу: платите {0} — и всё.','Cash: you pay {0} and it is done.'],fmt(c)),T(['En cuotas: no pagás hoy, pero sumás {0} a tus gastos de cada mes y una deuda de {1}. Eso te aleja de la libertad.','В рассрочку: сегодня не платите, но добавляете {0} к ежемесячным расходам и долг {1}. Это отдаляет свободу.','Installments: you pay nothing today, but add {0} to your monthly expenses and a debt of {1}. That pushes freedom away.'],fmt(M(g.cu.m)),fmt(M(g.cu.d)))]):tip(T(['Un gustito de vez en cuando está bien. El problema es cuando se vuelve costumbre.','Иногда побаловать себя — нормально. Проблема, когда это входит в привычку.','A treat now and then is fine. The problem is when it becomes a habit.']))),acts})}
function vida(p,v){for(let i=0;i<8&&v.only&&v.only!==p.prof;i++)v=draw('vida',VIDA);if(v.only&&v.only!==p.prof)v=VIDA[0];if(v.needKid&&!p.kids)v=VIDA[0];
  const apply=o=>{const ch=[];if(o.cash)o.cash<0?pay(p,M(-o.cash)):p.cash+=M(o.cash);if(o.half)p.cash=Math.round(p.cash/2);
    if(o.kid&&p.kids<4){p.kids++;ch.push({t:T(['Gastos del nuevo hijo por mes','Расходы на нового ребёнка в месяц','New child expenses per month']),a:p.kid,z:'G',w:T(['Sale cada mes: Gastos. (¡Pero suma muchísimo en relaciones!)','Уходит каждый месяц: Расходы. (Зато сильно добавляет отношений!)','Goes out every month: Expenses. (But adds a lot to relationships!)'])})}
    if(o.sal){p.sal=Math.round(p.sal*o.sal);ch.push({t:T(['Tu nuevo {sueldo}','Ваша новая зарплата','Your new salary']),a:p.sal,z:'I',w:T(['Te lo pagan por trabajar: Ingreso por trabajo (no por activos).','Платят за работу: Доход (не пассивный).','Paid for working: Income (not passive).'])})}
    if(o.salA)p.sal+=M(o.salA);if(o.pend)p.pend+=M(o.pend);if(o.salCash)p.cash+=Math.round(p.sal*o.salCash);
    if(o.exp)for(const k in p.e)p.e[k]=Math.round(p.e[k]*o.exp);if(o.expK)p.e[o.expK]=Math.round(p.e[o.expK]*(o.expX||1)+(o.expA?M(o.expA):0));
    if(o.skip)p.skip=o.skip;if(o.asset){p.assets.push({...o.asset,cost:M(o.asset.cost),cf:M(o.asset.cf),mort:0});ch.push({t:t(o.asset.n),a:M(o.asset.cost),z:'A',w:T(['Te da renta: Activos.','Приносит доход: Активы.','Gives you income: Assets.'])},{t:T(['Renta de {0} por mes','Доход от «{0}» в месяц','Income from {0} per month'],t(o.asset.n)),a:M(o.asset.cf),z:'I',w:T(['Ingreso por activos.','Пассивный доход.','Passive income.'])})}
    addMet(p,o.m);return ch};
  const fx=o=>[o.cash?(o.cash>0?'+':'−')+fmt(Math.abs(M(o.cash))):'',o.half?T(['mitad del efectivo','половина наличных','half your cash']):'',o.kid?T(['+1 hijo ({0}/mes)','+1 ребёнок ({0}/мес)','+1 child ({0}/mo)'],fmt(p.kid)):'',o.sal?T(['{sueldo} {0}','зарплата {0}','salary {0}'],pct(o.sal-1)):'',o.salA?T(['{sueldo} +{0}','зарплата +{0}','salary +{0}'],fmt(M(o.salA))):'',o.skip?T(['pierde {0} turno(s)','пропуск ходов: {0}','loses {0} turn(s)'],o.skip):'',metTxt(o.m)].filter(Boolean).join(' · ');
  const body=`<p>${t(v.t)}</p>${v.ch?v.ch.map(o=>`<p class="note"><b>${esc(t(o.l))}:</b> ${fx(o)||T(['sin cambios','без изменений','no change'])}</p>`).join(''):`<p class="note">${fx(v)}</p>`}<div class="q">${T(['Para charlar:','Для беседы:','To talk about:'])} ${esc(t(v.q))}</div>`;
  const acts=v.ch?v.ch.map(o=>({l:t(o.l),cls:'gold',f:()=>{const ch=apply(o);log(()=>p.name+': '+t(v.t)+' → '+t(o.l)+'.');closeCard();teach(ch,done)}})):[{l:T(['Seguir','Дальше','Continue']),cls:'gold',f:()=>{const ch=apply(v);log(()=>p.name+': '+t(v.t));closeCard();teach(ch,done)}}];
  card({c:SQ.vida[2],kind:t(SQ.vida[1]),title:T(['Pasa algo','Кое-что происходит','Something happens']),body,acts})}
function futuro(p,f){let body=`<p>${esc(t(f.t))}</p>`,acts=[];const cryptoV=CRYPTO.concat(['USDC']).reduce((a,s)=>a+(p.port[s]?p.port[s].q*pL(s):0),0);
  const fin=(msgF,fn)=>()=>{if(fn)fn();if(msgF)log(msgF);done()};
  const go=T(['Seguir','Дальше','Continue']);
  if(f.id==='ia'){if(p.ai===0){body+=`<p>${T(['Tu oficio ({0}) necesita manos, cuerpo y trato humano: es difícil de reemplazar. Usás IA para presupuestos, agenda y redes, y ganás tiempo.','Ваша профессия ({0}) требует рук, тела и живого общения: её трудно заменить. Вы используете ИИ для смет, расписания и соцсетей и экономите время.','Your trade ({0}) needs hands, body and human touch: it is hard to replace. You use AI for quotes, scheduling and social media, and gain time.'],esc(pn(p)))}</p>`+mbox('good',T(['La IA como ayudante te hace más productivo.','ИИ-помощник делает вас продуктивнее.','AI as an assistant makes you more productive.']),[T(['{0} +10%, +1 tiempo libre.','Зарплата +10%, +1 свободное время.','Salary +10%, +1 free time.'],cap(t(W.sueldo)))]);acts=[{l:T(['¡A usarla!','Пользуюсь!',"Let's use it!"]),cls:'gold',f:fin(()=>T(['{0} usa IA en su oficio.','{0} использует ИИ в работе.','{0} uses AI in their trade.'],p.name),()=>{p.sal=Math.round(p.sal*1.1);addMet(p,{t:1})})}]}
    else{const loss=p.ai===2?.3:.15;body+=`<p>${T(['Tu oficio ({0}) tiene riesgo {1} de automatización.','У вашей профессии ({0}) {1} риск автоматизации.','Your trade ({0}) has a {1} risk of automation.'],esc(pn(p)),p.ai===2?T(['alto','высокий','high']):T(['medio','средний','medium']))}</p>`+mbox('mid',T(['Reciclarse o quedarse quieto','Переучиться или стоять на месте','Reskill or stand still']),[T(['Si no hacés nada: {0} −{1}%.','Если ничего не делать: зарплата −{1}%.','If you do nothing: salary −{1}%.'],t(W.sueldo),loss*100),T(['Si hacés un curso de IA ({0}, −1 tiempo): {1} +10%.','Если пройдёте курс по ИИ ({0}, −1 время): зарплата +10%.','If you take an AI course ({0}, −1 time): salary +10%.'],fmt(M(1500)),t(W.sueldo))]);
      acts=[{l:T(['Me reciclo','Переучиваюсь','I reskill']),cls:'gold',f:fin(()=>T(['{0} se recicló con IA.','{0} переучился(лась) с ИИ.','{0} reskilled with AI.'],p.name),()=>{pay(p,M(1500));p.sal=Math.round(p.sal*1.1);addMet(p,{t:-1});p.iq++;decide(p,'good')})},{l:T(['No hago nada','Ничего не делаю','I do nothing']),cls:'sec',f:fin(()=>T(['{0} no se adaptó a la IA.','{0} не адаптировался(лась) к ИИ.','{0} did not adapt to AI.'],p.name),()=>{p.sal=Math.round(p.sal*(1-loss));decide(p,'bad')})}]}}
  else if(f.id==='robot'){const hit=['rep','cam'].includes(p.prof);body+=hit?mbox('bad',T(['Tu oficio es de los primeros en automatizarse.','Ваша профессия автоматизируется одной из первых.','Your trade is among the first to be automated.']),[T(['{0} −20% salvo que tengas otros ingresos.','Зарплата −20%, если нет других доходов.','Salary −20% unless you have other income.'],cap(t(W.sueldo)))]):tip(T(['Esta vez no te afecta directamente, pero pensá: ¿cuántos de tus ingresos dependen de tu tiempo?','В этот раз вас это не касается напрямую, но подумайте: сколько ваших доходов зависит от вашего времени?','This time it does not affect you directly, but think: how much of your income depends on your time?']));
    acts=[{l:go,cls:hit?'bad':'gold',f:fin(hit?()=>T(['{0} pierde parte del trabajo por los robots.','{0} теряет часть работы из-за роботов.','{0} loses part of their work to robots.'],p.name):null,()=>{if(hit)p.sal=Math.round(p.sal*.8)})}]}
  else if(f.id==='remoto'){const up=['pro','com','mag','cap','doc','adm','tts','ugc','ecom','free','cm','iaa','str','moda'].includes(p.prof)?M(400):M(150);body+=mbox('good',T(['Internet borra las fronteras.','Интернет стирает границы.','The internet erases borders.']),[T(['Sumás {0} por mes con clientes de afuera.','Вы добавляете {0} в месяц с зарубежными клиентами.','You add {0} per month with clients abroad.'],fmt(up)),T(['Cobrar en otra moneda también te protege si la tuya se devalúa.','Оплата в другой валюте защищает, если ваша обесценится.','Getting paid in another currency also protects you if yours loses value.'])]);
    acts=[{l:T(['¡Bien!','Отлично!','Great!']),cls:'gold',f:()=>{p.sal+=up;log(()=>T(['{0} suma clientes del exterior.','{0} находит зарубежных клиентов.','{0} gains clients abroad.'],p.name));closeCard();teach([{t:T(['Ingresos de clientes del exterior','Доход от зарубежных клиентов','Income from clients abroad']),a:up,z:'I',w:T(['Es plata por tu trabajo: Ingresos.','Это деньги за вашу работу: Доходы.','It is money for your work: Income.'])}],done)}}]}
  else if(f.id==='phish'){body+=tip(cryptoV?T(['Tenés {0} en cripto. Si das la frase secreta, te la roban toda y nadie te la devuelve.','У вас {0} в крипте. Если назовёте секретную фразу, всё украдут и никто не вернёт.','You have {0} in crypto. If you give the secret phrase, it all gets stolen and nobody returns it.'],fmt(cryptoV)):T(['No tenés cripto, pero el truco es el mismo con el banco: nadie de verdad te pide tus claves.','Крипты у вас нет, но с банком тот же трюк: настоящие сотрудники никогда не просят пароли.','You have no crypto, but the trick is the same with the bank: no one legitimate asks for your passwords.']));
    acts=[{l:T(['Escribo la frase','Ввожу фразу','I type the phrase']),cls:'bad',f:fin(()=>T(['{0} cayó en una estafa.','{0} попался(лась) на мошенников.','{0} fell for a scam.'],p.name),()=>{CRYPTO.concat(['USDC']).forEach(s=>delete p.port[s]);decide(p,'bad');addMet(p,{b:-1})})},{l:T(['Lo borro y aviso','Удаляю и сообщаю','I delete it and report it']),cls:'gold',f:fin(()=>T(['{0} detectó una estafa.','{0} распознал(а) мошенничество.','{0} spotted a scam.'],p.name),()=>{p.iq+=2;decide(p,'good');toast(T(['{0}: +2 IQ financiero','{0}: +2 финансового IQ','{0}: +2 financial IQ'],p.name))})}]}
  else if(f.id==='hack'){const lose=Math.round(p.cash*(has(p,'housel')?.1:.2));body+=mbox('mid',T(['Seguridad digital','Цифровая безопасность','Digital security']),[T(['Perdés {0} del efectivo.','Вы теряете {0} наличных.','You lose {0} of your cash.'],fmt(lose)),T(['Activá la verificación en dos pasos en el banco y el correo de toda la familia.','Включите двухэтапную проверку в банке и почте у всей семьи.','Turn on two-step verification for the bank and email of the whole family.'])]);acts=[{l:T(['Ufff','Уфф','Ugh']),cls:'bad',f:fin(()=>T(['{0} sufrió un hackeo.','{0} пострадал(а) от взлома.','{0} got hacked.'],p.name),()=>{p.cash-=lose})}]}
  else{if(f.sh)body+=`<p>${Object.keys(f.sh).map(k=>`${catName(k)}: <b class="${f.sh[k]>=0?'pos':'neg'}">${pct(f.sh[k])}</b>`).join(' · ')}</p>`;
    if(f.rsal)body+=`<p class="note">${T(['Para quien trabaja en inmobiliaria: {0} {1}.','Для тех, кто работает в недвижимости: зарплата {1}.','For those working in real estate: salary {1}.'],t(W.sueldo),pct(f.rsal-1))}</p>`;
    if(f.m)body+=`<p class="note">${metTxt(f.m)}</p>`;body+=tip(f.sh?T(['Las noticias mueven los precios. Quien tiene un plan a largo plazo no vende por pánico.','Новости двигают цены. У кого есть долгосрочный план, тот не продаёт в панике.','News moves prices. Whoever has a long-term plan does not panic-sell.']):f.id==='cbdc'?T(['El dinero está cambiando: efectivo, tarjeta, monedas digitales del Estado, criptos. Entender cada uno es parte de la inteligencia financiera.','Деньги меняются: наличные, карты, государственные цифровые валюты, крипта. Понимать каждое — часть финансовой грамотности.','Money is changing: cash, cards, state digital currencies, crypto. Understanding each is part of financial intelligence.']):T(['El futuro premia a quien aprende y se adapta.','Будущее вознаграждает тех, кто учится и адаптируется.','The future rewards those who learn and adapt.']));
    acts=[{l:go,cls:'gold',f:fin(null,()=>{if(f.sh){shock(f.sh);log(()=>t(f.t))}if(f.rsal)S.players.forEach(x=>{if(x.prof==='rieltor'){x.sal=Math.round(x.sal*f.rsal);log(()=>T(['{0}: {1} {2} por el mercado inmobiliario.','{0}: зарплата {2} из-за рынка недвижимости.','{0}: salary {2} due to the property market.'],x.name,t(W.sueldo),pct(f.rsal-1)))}});addMet(p,f.m)})}]}
  body+=`<div class="q">${T(['Para charlar:','Для беседы:','To talk about:'])} ${esc(t(f.q))}</div>`;card({c:SQ.fut[2],kind:t(SQ.fut[1]),title:T(['Lo que viene','Что нас ждёт','What is coming']),body,acts})}
function mercado(p,m){const kind=t(SQ.merc[1]);
  if(m.k==='boom')return card({c:SQ.merc[2],kind,title:T(['Boom inmobiliario','Бум недвижимости','Property boom']),body:`<p>${t(m.t)}</p>`,acts:[{l:T(['¡Bien!','Отлично!','Great!']),cls:'gold',f:()=>{S.players.forEach(x=>x.assets.forEach(a=>{if((a.key==='piso'||a.key==='estudio')&&a.cf>0)a.cf=Math.round(a.cf*1.1)}));log(()=>T(['Boom: suben las rentas.','Бум: аренда растёт.','Boom: rents go up.']));done()}}]});
  if(m.k==='news')return card({c:SQ.merc[2],kind:T(['Mercado · noticia','Рынок · новость','Market · news']),title:T(['Se mueve la bolsa','Биржа в движении','The market moves']),body:`<p>${t(m.t)}</p><p>${Object.keys(m.sh).map(k=>`${catName(k)}: <b class="${m.sh[k]>=0?'pos':'neg'}">${pct(m.sh[k])}</b>`).join(' · ')}</p>`+tip(T(['Después de la noticia podés comprar o vender en "Bolsa y cripto" mientras sea tu turno.','После новости можно купить или продать в разделе «Биржа и крипта», пока идёт ваш ход.','After the news you can buy or sell in "Stocks & crypto" while it is your turn.'])),acts:[{l:T(['Seguir','Дальше','Continue']),cls:'gold',f:()=>{shock(m.sh);log(()=>t(m.t));done()}}]});
  if(m.k==='pay'){const hasA=p.assets.some(a=>a.key===m.key);return card({c:SQ.merc[2],kind,title:hasA?T(['Gasto en tu propiedad','Расход на вашу собственность','Expense on your property']):T(['Te salvaste','Вам повезло','You got lucky']),body:`<p>${t(m.t)}</p>${hasA?'':`<p>${T(['No tenés ese activo: no pagás nada.','У вас нет этого актива: платить не нужно.','You do not own that asset: you pay nothing.'])}</p>`}`+(hasA?tip(T(['Los activos también tienen gastos. Guardá un fondo para imprevistos.','У активов тоже есть расходы. Держите резерв на непредвиденное.','Assets have costs too. Keep a fund for surprises.'])):''),acts:[{l:hasA?T(['Pagar {0}','Заплатить {0}','Pay {0}'],fmt(M(m.c))):T(['Seguir','Дальше','Continue']),cls:hasA?'bad':'gold',f:()=>{if(hasA){pay(p,M(m.c));log(()=>T(['{0} pagó un arreglo de {1}.','{0} заплатил(а) за ремонт {1}.','{0} paid for a repair of {1}.'],p.name,fmt(M(m.c))))}done()}}]})}
  const offers=[];S.players.forEach(x=>x.assets.forEach(a=>{if(a.key===m.key)offers.push([x,a])}));
  const acts=offers.map(([x,a])=>{const pr=Math.round(a.cost*m.x);return{l:T(['{0} vende {1}: cobra {2}','{0} продаёт {1}: получает {2}','{0} sells {1}: gets {2}'],x.name,t(a.n),fmt(pr-a.mort)),cls:'sec',f:()=>{x.cash+=pr-a.mort;x.assets.splice(x.assets.indexOf(a),1);if(['estudio','piso','local','edif','casa','reforma','terreno'].includes(a.key))S.players.forEach(r=>{if(r!==x&&r.prof==='rieltor'){const cm=Math.round(pr*.03);r.cash+=cm;log(()=>T(['{0} cobra {1} de comisión por la venta.','{0} получает комиссию {1} за продажу.','{0} earns a {1} commission on the sale.'],r.name,fmt(cm)))}});log(()=>T(['{0} vendió {1} y se llevó {2}.','{0} продал(а) {1} и получил(а) {2}.','{0} sold {1} and took home {2}.'],x.name,t(a.n),fmt(pr-a.mort)));
    if(x===p){closeCard();teach([{t:T(['Venta de {0}','Продажа: {0}','Sale of {0}'],t(a.n)),a:pr-a.mort,z:'N',w:T(['Es efectivo que entra una sola vez: no es ingreso mensual. Y se borran el activo, su hipoteca y su renta.','Это разовые наличные, а не ежемесячный доход. Актив, его ипотека и доход удаляются.','It is one-time cash, not monthly income. The asset, its mortgage and its income are removed.'])}].concat(a.cf>0?[{t:T(['Renta que perdés: {0}','Доход, который вы теряете: {0}','Income you lose: {0}'],t(a.n)),a:a.cf,z:'I',w:T(['Esa renta salía de Ingresos: al vender, la perdés.','Этот доход был в Доходах: продав, вы его теряете.','That income was in Income: by selling, you lose it.'])}]:[]),()=>mercado(p,m))}else{render();save();mercado(p,m)}}}});
  acts.push({l:offers.length?T(['Listo','Готово','Done']):T(['Seguir','Дальше','Continue']),cls:'gold',f:done});
  card({c:SQ.merc[2],kind,title:T(['Hay comprador','Есть покупатель','There is a buyer']),body:`<p>${T(['{0} Paga {1}% más de lo que costó.','{0} Платят на {1}% больше, чем стоило.','{0} Pays {1}% more than it cost.'],t(m.t),Math.round((m.x-1)*100))}</p>${offers.length?'':`<p>${T(['Nadie en la mesa tiene ese activo esta vez.','Ни у кого из игроков сейчас нет этого актива.','Nobody at the table owns that asset this time.'])}</p>`}`+tip(T(['Vender te da efectivo pero perdés la renta mensual. Vendé si con esa plata vas a comprar algo que rinda más.','Продажа даёт наличные, но вы теряете ежемесячный доход. Продавайте, если купите на эти деньги что-то доходнее.','Selling gives you cash but you lose the monthly income. Sell if you will use the money to buy something that yields more.'])),acts})}
function metOK(p,r){return Object.keys(r).every(k=>p.met[k]>=r[k])}
function sueno(p,d){const mine=d.owner===p.id,c=d.c*(1+d.bought),okM=metOK(p,d.r);const miss=Object.keys(d.r).filter(k=>p.met[k]<d.r[k]).map(k=>T(['{0} (tenés {1}, pide {2})','{0} (у вас {1}, нужно {2})','{0} (you have {1}, needs {2})'],t(METN[k]),p.met[k],d.r[k])).join(', ');
  if(mine)return card({c:SQ.sue[2],kind:T(['¡Tu sueño!','Ваша мечта!','Your dream!']),title:t(d.n),body:`<p>${T(['Cuesta <b>{0}</b>. Tenés <b>{1}</b>.','Стоит <b>{0}</b>. У вас <b>{1}</b>.','Costs <b>{0}</b>. You have <b>{1}</b>.'],fmt(c),fmt(p.cash))}</p>${okM?'':`<p>${T(['Te falta {0}. Un sueño no se disfruta si llegás sin tiempo, sin vínculos o sin salud.','Не хватает: {0}. Мечтой не насладиться без времени, близких или здоровья.','You lack {0}. A dream cannot be enjoyed without time, bonds or health.'],miss)}</p>`}`,
    acts:[{l:T(['¡Cumplirlo!','Осуществить!','Make it happen!']),cls:'gold',dis:p.cash<c||!okM,f:()=>{p.cash-=c;win(p,()=>T(['cumplió su sueño: {0}','осуществил(а) мечту: {0}','fulfilled their dream: {0}'],t(d.n)))}},{l:T(['Todavía no','Пока нет','Not yet']),cls:'sec',f:done}]});
  card({c:SQ.sue[2],kind:T(['Sueño de otro','Чужая мечта',"Someone else's dream"]),title:t(d.n),body:`<p>${T(['Podés vivirlo como experiencia: cuesta <b>{0}</b> y suma +1 a todo. Si lo hacés, para su dueño se encarece (como en el original).','Можно прожить это как опыт: стоит <b>{0}</b> и даёт +1 ко всему. Тогда для владельца мечта подорожает (как в оригинале).','You can live it as an experience: it costs <b>{0}</b> and adds +1 to everything. If you do, it gets pricier for its owner (as in the original).'],fmt(Math.round(c/2)))}</p>`,acts:[{l:T(['Lo vivo','Проживаю','I live it']),cls:'gold',dis:p.cash<c/2,f:()=>{p.cash-=Math.round(c/2);addMet(p,{t:1,r:1,b:1});if(d.owner>=0)d.bought++;log(()=>T(['{0} vivió: {1}.','{0} прожил(а): {1}.','{0} lived: {1}.'],p.name,t(d.n)));done()}},{l:T(['Paso','Пас','Pass']),cls:'sec',f:done}]})}

function after(){checkExit(cur());render();save()}
function done(){closeCard();if(S.over)return;S.phase='end';const p=cur();checkExit(p);if(p.fast&&!p.won&&p.fcf-p.fstart>=M(GOAL[S.cfg.len]))return win(p,()=>T(['llegó a la meta de flujo en Vía Libre','достиг(ла) цели по потоку на Скоростной дорожке','reached the Fast Track cash flow goal']));render();save()}
function checkExit(p){if(p.fast||passive(p)<=expenses(p))return;
  p.fast=true;p.pos=0;p.fcf=Math.max(passive(p)*100,M(10000));p.fstart=p.fcf;p.cash+=p.fcf;log(()=>T(['¡{0} salió de la Rueda! Sus ingresos por activos cubren sus gastos.','{0} вышел(ла) из Крысиных бегов! Пассивный доход покрывает расходы.','{0} left the Rat Race! Passive income covers expenses.'],p.name));
  setTimeout(()=>card({c:'#f4b52c',kind:T(['Libertad financiera','Финансовая свобода','Financial freedom']),title:T(['¡{0} salió de la Rueda!','{0} вышел(ла) из Крысиных бегов!','{0} left the Rat Race!'],p.name),body:`<p>${T(['Tus activos ya pagan todos tus gastos: no necesitás trabajar para vivir.','Активы уже оплачивают все расходы: работать ради жизни не нужно.','Your assets already pay all your expenses: you do not need to work to live.'])}</p><p>${T(['En Vía Libre cobrás <b>{0}</b> en cada casilla de cobro. Ganás si cumplís tu sueño (<b>{1}</b>) o sumás {2} de flujo nuevo.','На Скоростной дорожке вы получаете <b>{0}</b> на каждой клетке выплаты. Победа — исполнить мечту (<b>{1}</b>) или набрать {2} нового потока.','On the Fast Track you collect <b>{0}</b> on each payday square. You win by fulfilling your dream (<b>{1}</b>) or adding {2} of new cash flow.'],fmt(p.fcf),esc(t(p.dream.n)),fmt(M(GOAL[S.cfg.len])))}</p>`,
    acts:[{l:T(['¡A Vía Libre!','На Скоростную дорожку!','To the Fast Track!']),cls:'gold',f:()=>{closeCard();view='fast';if(S.cfg.mode==='coop'&&S.players.every(x=>x.fast))win(null,null);else render()}}]}),400)}
function win(p,whyF){S.over=true;if(p){p.won=true;log(()=>T(['{0} {1}. ¡Ganó!','{0} {1}. Победа!','{0} {1}. Wins!'],p.name,whyF()))}else log(()=>T(['¡Todos salieron de la Rueda juntos!','Все вместе вышли из Крысиных бегов!','Everyone left the Rat Race together!']));save();render();
  card({c:'#f4b52c',kind:T(['¡Fin del juego!','Конец игры!','Game over!']),title:p?T(['¡Ganó {0}!','Победил(а) {0}!','{0} wins!'],p.name):T(['¡Ganaron todos!','Победили все!','Everyone wins!']),body:p?`<p>${esc(p.name)} ${esc(whyF())}.</p>`:`<p>${T(['Toda la familia logró que sus activos paguen sus gastos. Eso es jugar en equipo.','Вся семья добилась того, что активы оплачивают расходы. Вот это командная игра.','The whole family got their assets to pay their expenses. That is teamwork.'])}</p>`,acts:[{l:T(['Ver resumen','Итоги','See summary']),cls:'gold',f:summary}]})}
function nextTurn(){if(S.phase!=='end'&&S.phase!=='roll')return;if(!isMine())return;S.turn=(S.turn+1)%S.players.length;
  if(S.turn===0){S.round++;monthTick();const r=S.round;log(()=>T(['Empieza el mes {0}. La bolsa se movió.','Начинается месяц {0}. Биржа сдвинулась.','Month {0} begins. The market moved.'],r))}S.phase='roll';S.lastDice=null;save(true);handoff();render();
  if(S.online){const mv=S.ver;setTimeout(()=>{if(!S||!S.online||S.ver!==mv)return;const ni=netInfo();if(ni&&ni.some(n=>!n.ok||n.ver==null||n.ver<mv))sendMove(true)},8000)}}

/* =============== RESUMEN =============== */
function summary(){
  const rows=S.players.map(p=>{const best=p.assets.slice().sort((a,b)=>b.cf-a.cf)[0];const gap=expenses(p)-passive(p);
    const tips=[];if(p.gus>M(1000))tips.push(T(['gastó {0} en gustitos','потратил(а) {0} на капризы','spent {0} on treats'],fmt(p.gus)));if(p.loan)tips.push(T(['debe {0} al banco','должен(на) банку {0}','owes the bank {0}'],fmt(p.loan*loanU())));if(p.met.r<4)tips.push(T(['descuidó sus relaciones','запустил(а) отношения','neglected relationships']));if(p.met.t<4)tips.push(T(['se quedó sin tiempo libre','остался(лась) без свободного времени','ran out of free time']));
    const cv=CRYPTO.reduce((a,s)=>a+(p.port[s]?p.port[s].q*pL(s):0),0);if(cv>Math.max(1,netW(p))*.4)tips.push(T(['tiene demasiado en cripto','слишком много в крипте','has too much in crypto']));
    return `<div class="pl" style="--c:${p.color}"><h3 style="font-size:22px">${esc(p.name)}${p.won?' · '+T(['ganó','победа','won']):''}</h3>
    <p>${T(['{0} · terminó como <b>{1}</b> · libertad {2}% · patrimonio {3}','{0} · итог: <b>{1}</b> · свобода {2}% · капитал {3}','{0} · ended as <b>{1}</b> · freedom {2}% · net worth {3}'],esc(pn(p)),t(QN[quad(p)]),freePct(p),fmt(netW(p)))}</p>
    <p>${T(['<b>IQ financiero {0}</b> · decisiones buenas {1} · malas {2} · libros: {3}','<b>Финансовый IQ {0}</b> · хороших решений {1} · плохих {2} · книги: {3}','<b>Financial IQ {0}</b> · good decisions {1} · bad {2} · books: {3}'],p.iq,p.dec.g,p.dec.b,p.books.length?p.books.map(id=>t(BK[id].n)).join(', '):T(['ninguno','нет','none']))}</p>
    ${best&&best.cf>0?`<p>${T(['Mejor activo: <b>{0}</b> (+{1}/mes).','Лучший актив: <b>{0}</b> (+{1}/мес).','Best asset: <b>{0}</b> (+{1}/mo).'],esc(t(best.n)),fmt(best.cf))}</p>`:`<p>${T(['No compró activos que den flujo.','Не купил(а) активов с потоком.','Bought no cash-flowing assets.'])}</p>`}
    ${tips.length?`<p>${T(['A mejorar: {0}.','Что улучшить: {0}.','To improve: {0}.'],tips.join(', '))}</p>`:''}
    ${p.real?`<div class="ment"><b>${T(['Tu vida real:','Ваша реальная жизнь:','Your real life:'])}</b> ${gap>0?T(['hoy te faltan <b>{0}</b> por mes de ingresos por activos para cubrir tus gastos. Pasos: 1) anotá todos tus gastos un mes; 2) cancelá primero la deuda más cara; 3) invertí una parte fija de cada cobro; 4) creá un ingreso con lo que ya sabés hacer.','сегодня вам не хватает <b>{0}</b> пассивного дохода в месяц, чтобы покрыть расходы. Шаги: 1) месяц записывайте все расходы; 2) сначала погасите самый дорогой долг; 3) инвестируйте фиксированную часть каждой выплаты; 4) создайте доход из того, что уже умеете.','today you are <b>{0}</b> per month short of passive income to cover your expenses. Steps: 1) write down all your expenses for a month; 2) pay off the most expensive debt first; 3) invest a fixed part of every paycheck; 4) create income from what you already know how to do.'],fmt(gap)):T(['tus ingresos por activos ya cubren tus gastos. ¡Ahora a por tu sueño!','пассивный доход уже покрывает расходы. Теперь — к мечте!','your passive income already covers your expenses. Now go for your dream!'])}</div>`:''}</div>`}).join('');
  card({c:'#13594e',kind:T(['Resumen','Итоги','Summary']),title:T(['Cómo le fue a cada uno','Как сыграл каждый','How everyone did']),body:rows+`<p class="note">${T(['Este juego enseña conceptos; no es asesoramiento financiero.','Игра учит понятиям; это не финансовая консультация.','This game teaches concepts; it is not financial advice.'])}</p>`,acts:[{l:T(['Nueva partida','Новая игра','New game']),cls:'gold',f:()=>{wipe(true);showSetup()}},{l:T(['Cerrar','Закрыть','Close']),cls:'sec',f:()=>{closeCard();render()}}]})}
$('bEnd').onclick=()=>{if(S)summary()};

/* =============== ENVIAR LA JUGADA POR WHATSAPP (si la conexión falla) =============== */
const b64u=u8=>{let s='';for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const unb64u=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
async function streamAll(u8,ts){const st=new Blob([u8]).stream().pipeThrough(ts);return new Uint8Array(await new Response(st).arrayBuffer())}
async function packState(){const raw=new TextEncoder().encode(JSON.stringify({ver:S.ver||0,lt:1,state:JSON.stringify({...S,log:S.log.slice(0,6)})}));
  if(typeof CompressionStream==='function'){try{return 'z'+b64u(await streamAll(raw,new CompressionStream('deflate-raw')))}catch(e){}}
  return 'p'+b64u(raw)}
async function unpackState(s){const k=s[0],u=unb64u(decodeURIComponent(s.slice(1)));
  const raw=k==='z'?await streamAll(u,new DecompressionStream('deflate-raw')):u;return JSON.parse(new TextDecoder().decode(raw))}
async function sendMove(auto){if(!S||!S.online)return;
  let url;try{url=location.href.split('#')[0]+'#'+S.code+'.'+await packState()}catch(e){return toast('Error: '+e.message)}
  const who=SEAT>=0&&S.players[SEAT]?S.players[SEAT].name:'';const other=S.players.filter(q=>q.id!==SEAT).map(q=>q.name).join(', ');
  const txt='🎲 '+url;
  if($('ov').classList.contains('on')&&auto)return;
  card({c:'#25d366',kind:'WhatsApp',title:auto?T(['A {0} no le llegó tu jugada','{0} не получил(а) твой ход','{0} did not get your move'],esc(other)):T(['Enviar mi jugada','Отправить мой ход','Send my move']),
    body:`<p>${T(['Tocá el botón verde: se abre WhatsApp, elegís a {0} y enviás. Cuando {0} abra el link, sigue la partida.','Нажми зелёную кнопку: откроется WhatsApp, выбери {0} и отправь. Когда {0} откроет ссылку, игра продолжится.','Tap the green button: WhatsApp opens, pick {0} and send. When {0} opens the link, the game continues.'],esc(other))}</p>`,
    acts:[{l:T(['📲 Enviar por WhatsApp','📲 Отправить в WhatsApp','📲 Send via WhatsApp']),cls:'gold',f:()=>{try{window.open('https://wa.me/?text='+encodeURIComponent(txt),'_blank')}catch(e){}closeCard()}},
      {l:T(['Copiar link','Скопировать ссылку','Copy link']),cls:'sec',f:()=>{try{navigator.clipboard.writeText(txt).then(()=>toast(T(['Copiado','Скопировано','Copied'])),()=>showTxt(txt))}catch(e){showTxt(txt)}}},
      {l:auto?T(['Ya le llegó','Уже дошло','It arrived']):T(['Cerrar','Закрыть','Close']),cls:'sec',f:closeCard}]})}
async function applyPacked(code,data){let body,ns;
  try{body=await unpackState(data);ns=JSON.parse(body.state)}catch(e){toast(T(['Ese link de jugada está incompleto. Pedí que te lo manden de nuevo.','Ссылка с ходом повреждена. Попросите прислать её снова.','That move link is incomplete. Ask for it again.']));if(!(S&&S.code===code))join(code);return}
  if(!ns||ns.code!==code||!Array.isArray(ns.players)||!ns.cfg||!CUR[ns.cfg.cur])return;
  const v=+body.ver||0,mine=S&&S.code===code?(S.ver||0):0;
  try{location.hash=code}catch(e){}
  if(!(S&&S.online&&S.code===code))join(code);
  if(v<=mine&&v<=lastVer){toast(T(['Ya tenías esta jugada (o una más nueva).','У вас уже есть этот ход (или новее).','You already had this move (or a newer one).']));return}
  if(body.lt&&S&&S.code===code&&Array.isArray(S.log)){const top=JSON.stringify(S.log[0]);let i=ns.log.findIndex(e=>JSON.stringify(e)===top);
    ns.log=(i>=0?ns.log.slice(0,i):ns.log).concat(S.log).slice(0,40)}
  closeCard();lastVer=v;remote(ns);
  try{DB.doc('games/'+code).set({ver:v,state:JSON.stringify(ns),at:Date.now()})}catch(e){}
  toast(T(['¡Listo! Partida al día.','Готово! Игра обновлена.','Done! Game is up to date.']))}
/* Indicador de conexión con los demás */
function netInfo(){if(!S||!S.online||!window.peerStatus)return null;const st=window.peerStatus.get(S.code),out=[];
  for(const q of S.players){if(q.id===SEAT)continue;const x=st[q.id];const age=x?Math.round((Date.now()-x._rx)/1000):null;
    out.push({name:q.name,ok:x&&age<15,age,ver:x?x.ver:null})}
  return out}
function netHtml(){const ni=netInfo();if(!ni||!ni.length)return '';const my=S.ver||0;
  return ni.map(n=>{if(!n.ok)return `<span class="net bad">🔴 ${T(['Sin conexión con {0}','Нет связи с {0}','No connection with {0}'],esc(n.name))}${n.age!=null?' ('+n.age+' s)':''} · <button class="sec mini" data-o="send">${T(['Enviar mi jugada','Отправить мой ход','Send my move'])}</button></span>`;
    if(n.ver>my)return `<span class="net warn">🟡 ${T(['{0} va más adelantado/a: pedile que toque «Enviar mi jugada»','{0} впереди: попроси нажать «Отправить мой ход»','{0} is ahead: ask them to tap «Send my move»'],esc(n.name))}</span>`;
    if(n.ver<my)return `<span class="net warn">🟡 ${T(['A {0} todavía no le llegó tu jugada','{0} ещё не получил(а) твой ход','{0} has not got your move yet'],esc(n.name))} · <button class="sec mini" data-o="send">${T(['Enviar mi jugada','Отправить мой ход','Send my move'])}</button></span>`;
    return `<span class="net good">🟢 ${T(['Conectado con {0}','Связь с {0} есть','Connected with {0}'],esc(n.name))}</span>`}).join('')}
setInterval(()=>{const el=$('netst');if(el&&S&&S.online){const h=netHtml();if(el.innerHTML!==h)el.innerHTML=h}},2000);
/* =============== PARA CLAUDE: copia lo que ve este teléfono =============== */
function myScreen(){const ov=$('ov').classList.contains('on'),cx=$('cx');
  return {seat:SEAT,name:SEAT>=0&&S.players[SEAT]?S.players[SEAT].name:'?',app:VERSION,lang:LANGS[LI],ver:S.ver||0,month:S.round,turn:cur().name,phase:S.phase,
    hub:[...document.querySelectorAll('#hubb button')].map(b=>b.textContent+(b.disabled?' (bloqueado)':'')).join(' | ')||'ninguno',
    hubTxt:($('hubb')?$('hubb').textContent:'').slice(0,160),
    card:ov?(cx.innerText||cx.textContent).replace(/\s+\n/g,'\n').trim().slice(0,500):'',cardBtns:ov?[...cx.querySelectorAll('.acts button')].map(b=>b.textContent).join(' | '):'',tab}}
setInterval(()=>{try{if(S&&S.online&&SEAT!=null&&SEAT>=0&&window.peerStatus)window.peerStatus.send(S.code,myScreen())}catch(e){}},3000);

function claudeReport(){
  const L0=x=>Array.isArray(x)?x[0]:x;const ov=$('ov').classList.contains('on');
  const r=['PASE LIBRE '+VERSION+' · idioma '+LANGS[LI]+' · '+new Date().toLocaleTimeString()];
  if(!S){r.push('Pantalla: inicio (armando la mesa), no hay partida abierta.');return r.join('\n')}
  r.push((S.online?'Partida online '+S.code+' · este teléfono es: '+(SEAT==null?'(sin elegir)':SEAT===-1?'espectador':S.players[SEAT].name)+' · versión de datos '+(S.ver||0):'Partida local en este teléfono'));
  r.push('Mes '+S.round+' · turno de '+cur().name+' · fase '+S.phase+(S.over?' · TERMINADA':'')+' · '+(isMine()?'le toca a este teléfono':'esperando a otro'));
  r.push('Botones del centro: '+([...document.querySelectorAll('#hubb button')].map(b=>b.textContent+(b.disabled?' (bloqueado)':'')).join(' | ')||'ninguno'));
  if(ov){const cx=$('cx');r.push('TARJETA ABIERTA: '+(cx.innerText||cx.textContent).replace(/\s+\n/g,'\n').trim().slice(0,900));
    r.push('Botones de la tarjeta: '+[...cx.querySelectorAll('.acts button')].map(b=>b.textContent+(b.disabled?' (bloqueado)':'')).join(' | '))}
  for(const p of S.players){const d=Object.entries(p.debts).filter(([k,v])=>v).map(([k,v])=>k+' '+fmt(v)).join(', ');
    r.push('— '+p.name+' ('+L0(p.pn)+')'+(p.fast?' en Vía Libre':'')+' · casilla '+p.pos+' · efectivo '+fmt(p.cash)+' · ingresos '+fmt(income(p))+' · gastos '+fmt(expenses(p))+' · flujo '+fmt(flow(p))+' · ingreso por activos '+fmt(passive(p))+' · libertad '+freePct(p)+'%'
      +' · activos: '+(p.assets.map(a=>L0(a.n)+' ('+fmt(a.cf)+'/mes)').join(', ')||'ninguno')+' · deudas: '+(d||'ninguna')+(p.loan?' · préstamo x'+p.loan:'')+(p.skip?' · pierde turnos '+p.skip:''))}
  r.push('Historial: '+S.log.slice(0,6).map(L0).join(' / '));
  if(S.online){const ni=netInfo()||[];r.push('Conexión: '+(ni.map(n=>n.name+(n.ok?' conectado':' SIN conexión'+(n.age!=null?' hace '+n.age+' s':''))+(n.ver!=null?' (datos '+n.ver+')':'')).join(', ')||'?')+' · este teléfono datos '+(S.ver||0))}
  if(S.online&&window.peerStatus){const st=window.peerStatus.get(S.code);
    for(const k in st){const x=st[k];if(+k===SEAT)continue;const age=Math.round((Date.now()-x._rx)/1000);
      r.push('PANTALLA DE '+x.name+' (hace '+age+' s, '+x.app+', '+x.lang+', versión de datos '+x.ver+(x.ver!==(S.ver||0)?' ⚠ distinta a la de este teléfono ('+(S.ver||0)+')':'')+'): mes '+x.month+' · turno de '+x.turn+' · fase '+x.phase+' · pestaña '+x.tab+' · centro: '+x.hubTxt+' · botones: '+x.hub+(x.card?' · TARJETA: '+x.card.replace(/\n/g,' / ')+' · botones de la tarjeta: '+x.cardBtns:' · sin tarjeta abierta'))}
    if(!Object.keys(st).some(k=>+k!==SEAT))r.push('Todavía no llegó la pantalla de los otros jugadores (puede tardar unos segundos o están desconectados).')}
  return r.join('\n')}
$('bClaude').onclick=()=>{const txt=claudeReport();
  const ok=()=>toast(T(['Copiado. Pegalo en el chat con Claude.','Скопировано. Вставьте в чат с Claude.','Copied. Paste it in the chat with Claude.']));
  try{navigator.clipboard.writeText(txt).then(ok,()=>showTxt(txt))}catch(e){showTxt(txt)}};
function showTxt(txt){card({c:'#13594e',kind:'Claude',title:T(['Copiá este texto','Скопируйте этот текст','Copy this text']),body:`<textarea style="width:100%;height:50vh;font-size:12px" readonly>${esc(txt)}</textarea>`,acts:[{l:T(['Cerrar','Закрыть','Close']),cls:'gold',f:closeCard}]});setTimeout(()=>{const t=document.querySelector('#cx textarea');if(t){t.focus();t.select()}},50)}


/* =============== CARTA (ventana) =============== */
function card(o){CA=o.acts||[];$('cx').style.setProperty('--c',o.c||'#13594e');
  $('cx').innerHTML=`<div class="in"><div class="kind">${esc(o.kind||'')}</div><h2>${esc(o.title)}</h2>${o.body||''}<div class="acts">${CA.map((a,i)=>`<button data-i="${i}" class="${a.cls||''}" ${a.dis?'disabled':''}>${esc(a.l)}</button>`).join('')}</div></div>`;
  $('ov').classList.add('on');$('cx').scrollTop=0}
function closeCard(){$('ov').classList.remove('on')}
$('cx').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b&&!b.disabled&&CA[+b.dataset.i])CA[+b.dataset.i].f()});

/* =============== ARRANQUE =============== */
renderHeader();showSetup();
(async()=>{try{DB=window.claude&&typeof window.claude.use==='function'?await window.claude.use('db'):null}catch(e){DB=null}
  if(!DB&&typeof window.makePeerDB==='function'){DB=window.makePeerDB();NET='p2p'}
  if(!S)renderSetup();
  if(!S)hashJoin()})();
/* Si el link nuevo se abre en una pestaña que ya tenía el juego (pasa en iPhone), solo cambia el #código: entrar a esa partida. */
function hashJoin(){const raw=(location.hash||'').slice(1),dot=raw.indexOf('.');
  const h=(dot<0?raw:raw.slice(0,dot)).toUpperCase(),data=dot<0?'':raw.slice(dot+1);
  if(!DB||!/^[A-Z0-9]{4,8}$/.test(h))return;
  if(data){applyPacked(h,data);return}
  if(!(S&&S.online&&S.code===h)){closeCard();join(h)}}
window.addEventListener('hashchange',hashJoin);window.addEventListener('pageshow',e=>{if(e.persisted)hashJoin()});
}
