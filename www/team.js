'use strict';
// Hayvanları Kurtar 3.4.0 — Takım Düellosu (2v2): pick a friend as teammate, find a rival team, 4-way split, 3 minutes, team total wins.
(()=>{
const $=s=>document.querySelector(s);const H=()=>window.__HK||{};const L=()=>window.HKLive||{};
const BASE=()=>(window.HK_LIVE&&HK_LIVE.base)||(L().base)||'https://165-232-124-20.sslip.io/api/hk';
const SYNC_MS=600,POLL_MS=3000,TOPF=.46;
Object.assign(HKI18N.D,{"TAKIM DÜELLOSU":"TEAM DUEL","2'ye 2 · bir arkadaşınla takım ol":"2 vs 2 · team up with a friend","OYNA":"PLAY","Takım arkadaşın":"Your teammate","Sen":"You","Arkadaş seç":"Pick a friend",
"Çevrimiçi arkadaşlar":"Online friends","DAVET ET":"INVITE","Çevrimiçi arkadaşın yok.<br>Önce Oyuncular listesinden arkadaş ekle!":"No friends online.<br>Add friends from the Players list first!",
"RAKİP TAKIM ARA":"FIND RIVAL TEAM","Rakip takım aranıyor…":"Looking for a rival team…","İPTAL":"CANCEL","TAKIMI BOZ":"LEAVE TEAM","Takım lideri rakip arayacak":"Your team leader will start the search",
"3 dakika · 4 oyuncu · aynı zor bölümler · güçlendirici yok":"3 minutes · 4 players · same hard levels · no boosters","Takımın vida çiftleri toplanır, en yüksek toplam kazanır":"Your team's screw pairs add up, the highest total wins",
"TAKIM DAVETİ!":"TEAM INVITE!","seni takım arkadaşı olmaya çağırıyor!":"wants you as a teammate!","REDDET":"DECLINE","KABUL ET":"ACCEPT","Davet gönderildi":"Invite sent","{n} takımına katıldı! 👥":"{n} joined your team! 👥",
"{n} takım davetini reddetti":"{n} declined the team invite","Takım arkadaşın çevrimdışı":"Your teammate is offline","Rakip bulundu! ⚔":"Rival team found! ⚔","{n} şu an meşgul":"{n} is busy right now",
"BİZ":"US","ONLAR":"THEM","Ayrıldı":"Left","TAKIMINIZ KAZANDI!":"YOUR TEAM WON!","TAKIMINIZ KAYBETTİ":"YOUR TEAM LOST","Rakip takım ayrıldı":"The rival team left","Tebrikler, harika takım işi!":"Great teamwork!","Az kaldı, tekrar deneyin!":"So close, try again!",
"Takım düellosundan çıkılsın mı?":"Leave the team duel?","Takım arkadaşın tek başına devam eder.":"Your teammate keeps playing alone.","ÇIK":"LEAVE","DEVAM":"STAY","Takım: {w}G · {l}M · {d}B":"Team: {w}W · {l}L · {d}D",
"Bağlantı yok — internetini kontrol et":"No connection — check your internet","Bölüm {n}":"Level {n}","BAŞLA!":"GO!","SÜRE DOLDU!":"TIME'S UP!","Bölüm bitti! Yenisi geliyor":"Level cleared! Next one coming","Tüp doldu! Yeni bölüm":"Tube full! New level",
"BERABERE":"DRAW","Takımlar aynı sayıda vida çifti topladı":"Both teams collected the same number of pairs","+{p} haftalık puan":"+{p} weekly points","Bu takımlarla bugünkü puan sınırı doldu":"Today's point limit for these teams is reached","MENÜ":"MENU","vida çifti":"screw pairs","takım toplamı":"team total","Oyuncu":"Player"});
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const hash=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h};
const save=()=>H().save||{};const myName=()=>{const s=save();return s.name||s.autoName||TL('Oyuncu')};const myAv=()=>hash(save().avU||L().uid||'')%5;
const avSrc=n=>'media/rank3/av'+((n|0)%5)+'.webp';
const sfx=k=>{try{H().sfx&&H().sfx[k]&&H().sfx[k]()}catch(e){}};const tone=(...a)=>{try{H().tone&&H().tone(...a)}catch(e){}};const vib=p=>{try{H().vib&&H().vib(p)}catch(e){}};const toast=m=>{try{H().toast&&H().toast(m)}catch(e){}};
async function api(path,body,ms){const l=L();if(!l.uid||!l.dk)return{ok:false,j:{}};const ctl=new AbortController();const to=setTimeout(()=>ctl.abort(),ms||6000);
 try{const r=await fetch(BASE()+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.assign({uid:l.uid,dk:l.dk},body||{})),signal:ctl.signal});return{ok:r.ok,j:await r.json().catch(()=>({}))}}catch(e){return{ok:false,j:{}}}finally{clearTimeout(to)}}
const show=el=>{el.classList.remove('hidden');void el.offsetWidth;el.classList.add('on')};
const hide=el=>{el.classList.remove('on');setTimeout(()=>{if(!el.classList.contains('on'))el.classList.add('hidden')},250)};
const press=el=>{el.addEventListener('pointerdown',()=>el.classList.add('down'));['pointerup','pointerleave','pointercancel'].forEach(e=>el.addEventListener(e,()=>setTimeout(()=>el.classList.remove('down'),90)))};
const fmt=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const pop=el=>{el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop')};
const dpl=(id,cls)=>`<div class="dpl ${cls||''}"><img id="${id}Av" class="dav" src="media/rank3/av0.webp" alt=""><div class="dnm"><b id="${id}Nm"></b><small id="${id}Lv">${TL('Bölüm {n}',{n:1})}</small></div><div id="${id}Sc" class="dsc">0</div></div>`;
document.body.insertAdjacentHTML('beforeend',`
<div id="tmLobby" class="ov dov hidden"><div class="board dcard"><div class="gribbon orange">${TL('TAKIM DÜELLOSU')}</div><button id="tmClose" class="dquit tmx" aria-label="✕">✕</button>
 <div class="tmslots"><div class="tmslot full"><img id="tmMeAv" src="media/rank3/av0.webp" alt=""><b id="tmMeNm"></b><small>${TL('Sen')}</small></div><div class="tmplus">+</div><div id="tmMate" class="tmslot"></div></div>
 <div id="tmBody" style="width:100%;display:flex;flex-direction:column;align-items:center;gap:1.2vh"></div>
 <p class="dcrule">${TL('3 dakika · 4 oyuncu · aynı zor bölümler · güçlendirici yok')}<br>${TL('Takımın vida çiftleri toplanır, en yüksek toplam kazanır')}</p><div id="tmStat" class="tmstat"></div></div></div>
<div id="tmInv" class="ov dov hidden"><div class="board dcard"><div class="gribbon orange">${TL('TAKIM DAVETİ!')}</div><img id="tiAv" class="dcav" src="media/rank3/av0.webp" alt=""><div id="tiNm" class="dcname"></div>
 <p class="dctext">${TL('seni takım arkadaşı olmaya çağırıyor!')}</p><div class="dbar"><i id="tiBar"></i><span id="tiSec">20</span></div><div class="dbtns"><button id="tiNo" class="dbtn red">${TL('REDDET')}</button><button id="tiYes" class="dbtn green">${TL('KABUL ET')}</button></div></div></div>
<div id="tmTop" class="hidden"><div class="tmopp"><div class="tmq4">${dpl('tO0')}<div class="tmgh"><canvas id="tcO0"></canvas><div id="tlO0" class="tmleft hidden">${TL('Ayrıldı')}</div></div></div><div class="tmq4">${dpl('tO1')}<div class="tmgh"><canvas id="tcO1"></canvas><div id="tlO1" class="tmleft hidden">${TL('Ayrıldı')}</div></div></div></div>
 <div class="tmbar"><div class="tmtot us">${TL('BİZ')} <span id="tUs" class="dsc">0</span></div><div id="tTime" class="dtime">3:00</div><div class="tmtot"><span id="tThem" class="dsc">0</span> ${TL('ONLAR')}</div><button id="tQuit" class="dquit" aria-label="✕">✕</button></div>
 <div class="tmme">${dpl('tMe','mine')}</div><div class="tmmate">${dpl('tMa')}<div class="tmgh"><canvas id="tcMa"></canvas><div id="tlMa" class="tmleft hidden">${TL('Ayrıldı')}</div></div></div>
 <div id="tCount" class="dcount"></div><div id="tFlash" class="dflash"></div></div>
<div id="tmQuit" class="ov dov hidden"><div class="board dcard"><div class="gribbon">${TL('ÇIK')}</div><p class="dctext big">${TL('Takım düellosundan çıkılsın mı?')}</p><p class="dcrule">${TL('Takım arkadaşın tek başına devam eder.')}</p><div class="dbtns"><button id="tqNo" class="dbtn green">${TL('DEVAM')}</button><button id="tqYes" class="dbtn red">${TL('ÇIK')}</button></div></div></div>
<div id="tmRes" class="ov dov hidden"><div class="board dcard res tmres"><div id="trRib" class="gribbon green"></div><p id="trSub" class="dctext"></p>
 <div class="drvs"><div id="trUs" class="drcol"></div><div class="drx">VS</div><div id="trThem" class="drcol"></div></div><div id="trPts" class="drpts"></div>
 <div class="dbtns"><button id="trMenu" class="dbtn blue">${TL('MENÜ')}</button></div></div></div>`);
// ---------- entry card in Online → Players ----------
const rows=$('#olRows');
function card(){if(!$('#olTab_pl').classList.contains('on')||rows.querySelector('.tmcard'))return;
 rows.insertAdjacentHTML('afterbegin',`<div class="tmcard" id="tmCard"><div class="tmic">👥</div><div class="tmtx"><b>${TL('TAKIM DÜELLOSU')}</b><small>${TL("2'ye 2 · bir arkadaşınla takım ol")}</small></div><div class="tmgo">${TL('OYNA')}</div></div>`);
 const c=$('#tmCard');press(c);c.addEventListener('click',()=>{sfx('open');openLobby()})}
new MutationObserver(card).observe(rows,{childList:true});
// ---------- lobby ----------
let S=null,pollT=0,seenIn=new Set(),curIn=null,friends=[],TM=null,lastMate=null;
const lob=$('#tmLobby');const lobOpen=()=>lob.classList.contains('on');
function openLobby(){$('#tmMeNm').textContent=myName();$('#tmMeAv').src=avSrc(myAv());show(lob);render();refresh()}
$('#tmClose').addEventListener('click',()=>{sfx('close');hide(lob)});press($('#tmClose'));
async function refresh(){const [r,f]=await Promise.all([api('/duel/team/state',{}),lobOpen()?api('/duel/friends',{}):Promise.resolve(null)]);if(f&&f.ok&&f.j&&f.j.ok)friends=f.j.friends||[];if(r.ok&&r.j&&r.j.ok)onState(r.j);else if(lobOpen()&&!S)$('#tmBody').innerHTML='<p class="dctext">'+TL('Bağlantı yok — internetini kontrol et')+'</p>'}
function onState(j){const prev=S;S=j;
 const mate=S.team&&S.team.m.find(x=>x.uid!==L().uid);if(mate&&(!lastMate||lastMate!==mate.uid)&&prev&&!(prev.team)){toast(TL('{n} takımına katıldı! 👥',{n:mate.name}));[660,880,1100].forEach((f,i)=>tone(f,.12,'triangle',.1,i*.08))}lastMate=mate&&mate.uid;
 (S.inv_out||[]).forEach(i=>{if(i.state==='declined'&&!seenIn.has('d'+i.id)){seenIn.add('d'+i.id);toast(TL('{n} takım davetini reddetti',{n:i.name}))}});
 if(S.match&&(!TM||(TM.done&&TM.mid!==S.match.mid))&&S.match.state==='live'){enter(S.match);return}
 const inc=(S.inv_in||[]).filter(i=>!seenIn.has(i.id)&&i.exp_in>1);if(inc.length&&!curIn&&!TM)incoming(inc[0]);
 if(lobOpen())render()}
function render(){const T=S&&S.team,me=L().uid;const mate=T&&T.m.find(x=>x.uid!==me);const ms=$('#tmMate');const st=(S&&S.st)||{w:0,l:0,d:0};$('#tmStat').textContent=TL('Takım: {w}G · {l}M · {d}B',st);
 ms.className='tmslot'+(mate?' full':'');ms.innerHTML=mate?`<img src="${avSrc(mate.av)}" alt=""><b>${esc(mate.name)}</b><small>${mate.on?TL('Takım arkadaşın'):TL('Takım arkadaşın çevrimdışı')}</small>`:`<div class="tmq">?</div><b>${TL('Arkadaş seç')}</b><small>&nbsp;</small>`;
 const B=$('#tmBody');let h='';
 if(!T){const on=friends.filter(f=>f.on);const pend=new Set(((S&&S.inv_out)||[]).filter(i=>i.state==='pending').map(i=>i.to));
  h=`<div class="tmhd">♥ ${TL('Çevrimiçi arkadaşlar')}</div><div class="tmfl">`+(on.length?on.map((f,i)=>`<div class="tmfr"><img src="${avSrc(f.av)}" alt=""><b>${esc(f.name)}</b><button class="dbtn${pend.has(f.uid)?' blue':''}" data-i="${i}"${pend.has(f.uid)?' disabled':''}>${pend.has(f.uid)?'…':TL('DAVET ET')}</button></div>`).join(''):`<p class="dctext" style="text-align:center">${TL('Çevrimiçi arkadaşın yok.<br>Önce Oyuncular listesinden arkadaş ekle!')}</p>`)+'</div>';
  B.innerHTML=h;B.querySelectorAll('.tmfr .dbtn').forEach(b=>{press(b);b.addEventListener('click',()=>inviteMate(on[+b.dataset.i]))});return}
 if(T.q)h=`<div class="tmsrch"><i></i>${TL('Rakip takım aranıyor…')}</div><div class="dbtns"><button id="tmCan" class="dbtn red">${TL('İPTAL')}</button></div>`;
 else if(T.lead)h=`<div class="dbtns"><button id="tmFind" class="dbtn green"${mate&&mate.on?'':' disabled'}>${TL('RAKİP TAKIM ARA')}</button></div>`;
 else h=`<p class="dctext">${TL('Takım lideri rakip arayacak')}</p>`;
 h+=`<button id="tmBreak" class="dbtn red" style="flex:0 0 auto;font-size:min(2.6vh,4.2vw);padding:1vh 2.4vh">${TL('TAKIMI BOZ')}</button>`;
 B.innerHTML=h;
 const f=$('#tmFind');if(f){press(f);f.addEventListener('click',async()=>{sfx('click');f.disabled=true;const r=await api('/duel/team/queue',{op:'join'});if(!r.ok||!r.j.ok)toast(r.j&&r.j.err==='mate_off'?TL('Takım arkadaşın çevrimdışı'):TL('Bağlantı yok — internetini kontrol et'));refresh()})}
 const c=$('#tmCan');if(c){press(c);c.addEventListener('click',async()=>{sfx('close');await api('/duel/team/queue',{op:'leave'});refresh()})}
 const k=$('#tmBreak');press(k);k.addEventListener('click',async()=>{sfx('close');await api('/duel/team/disband',{});refresh()})}
async function inviteMate(f){if(!f)return;sfx('click');vib(15);const r=await api('/duel/team/invite',{to:f.uid});
 if(!r.ok||!r.j){toast(TL('Bağlantı yok — internetini kontrol et'));return}if(!r.j.ok){toast(TL('{n} şu an meşgul',{n:f.name}));return}toast(TL('Davet gönderildi'));refresh()}
// ---------- incoming teammate invite ----------
let inT=0;
function incoming(i){curIn=Object.assign({},i,{until:performance.now()+i.exp_in*1000});seenIn.add(i.id);$('#tiAv').src=avSrc(i.av);$('#tiNm').textContent=i.name;show($('#tmInv'));
 [0,.12,.24].forEach((t,k)=>tone(660+k*220,.14,'triangle',.14,t));vib([30,50,30]);
 cancelAnimationFrame(inT);const tick=()=>{if(!curIn)return;const left=Math.max(0,curIn.until-performance.now());$('#tiBar').style.width=(left/20000*100)+'%';$('#tiSec').textContent=Math.ceil(left/1000);if(left<=0){closeIn();return}inT=requestAnimationFrame(tick)};tick()}
function closeIn(){cancelAnimationFrame(inT);curIn=null;hide($('#tmInv'))}
$('#tiNo').addEventListener('click',async()=>{const i=curIn;closeIn();sfx('close');if(i)await api('/duel/team/answer',{id:i.id,accept:0})});
$('#tiYes').addEventListener('click',async()=>{const i=curIn;if(!i)return;sfx('click');closeIn();const r=await api('/duel/team/answer',{id:i.id,accept:1});if(r.ok&&r.j&&r.j.ok){try{if(!(window.HKDuel&&HKDuel.isOnlineOpen()))HKDuel.openOnline('pl')}catch(e){}openLobby()}else toast(TL('Bağlantı yok — internetini kontrol et'))});
['#tiNo','#tiYes'].forEach(q=>press($(q)));
function schedule(){clearTimeout(pollT);pollT=setTimeout(async()=>{const solo=document.body.classList.contains('ingame')&&!TM;if(!document.hidden&&!(TM&&!TM.done)&&!(solo&&!(S&&S.team))){try{await refresh()}catch(e){}}schedule()},lobOpen()?1500:(S&&(S.team||(S.inv_out||[]).length))||(window.HKDuel&&HKDuel.isOnlineOpen())?POLL_MS:6000)}
// ---------- the 2v2 match ----------
const top=$('#tmTop');const CV={O0:$('#tcO0'),O1:$('#tcO1'),Ma:$('#tcMa')};const CX={};for(const k in CV)CX[k]=CV[k].getContext('2d');
let raf=0,syncT=0,inflight=false;
function enter(v){if(TM&&TM.mid===v.mid)return;hide(lob);closeIn();try{if(window.HKDuel&&HKDuel.isOnlineOpen())HKDuel.closeOnline()}catch(e){}try{H().closeAll&&H().closeAll()}catch(e){}
 const now=performance.now();TM={mid:v.mid,seed:v.seed,t0:now+v.t0_in*1000,end:now+v.end_in*1000,my:0,k:0,go:false,fin:false,done:false,cd:-1,tick:-1,G:{O0:{},O1:{},Ma:{}},v};
 const set=(id,p)=>{$('#'+id+'Av').src=avSrc(p.av);$('#'+id+'Nm').textContent=p.name;$('#'+id+'Sc').textContent=p.score|0;$('#'+id+'Lv').textContent=TL('Bölüm {n}',{n:(p.k|0)+1})};
 set('tMe',{name:myName(),av:myAv(),score:0,k:0});set('tMa',v.mate);set('tO0',v.opp[0]);set('tO1',v.opp[1]);$('#tUs').textContent='0';$('#tThem').textContent='0';['O0','O1','Ma'].forEach(k=>$('#tl'+k).classList.add('hidden'));
 document.documentElement.style.setProperty('--tmt',TOPF*100+'vh');
 HKGame.startDuel({seed:v.seed,topFrac:TOPF,quad:true,cb:{score:s=>{if(!TM)return;TM.my=s;$('#tMeSc').textContent=s;pop($('#tMeSc'))},
  level:(k,why)=>{if(!TM)return;TM.k=k;$('#tMeLv').textContent=TL('Bölüm {n}',{n:k+1});flash(why==='clear'?TL('Bölüm bitti! Yenisi geliyor'):TL('Tüp doldu! Yeni bölüm'),why==='clear'?'ok':'bad')}}});
 show(top);top.classList.remove('hidden');requestAnimationFrame(size);clearInterval(syncT);syncT=setInterval(sync,SYNC_MS);sync();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);sfx('open');[523,659,784].forEach((f,i)=>tone(f,.16,'triangle',.12,i*.09))}
function size(){const d=Math.min(devicePixelRatio||1,2);for(const k in CV){const r=CV[k].parentNode.getBoundingClientRect();CV[k].width=Math.max(1,Math.round(r.width*d));CV[k].height=Math.max(1,Math.round(r.height*d));CV[k].style.width=r.width+'px';CV[k].style.height=r.height+'px';if(TM)TM.G[k].dirty=true}}
addEventListener('resize',()=>{if(TM)size()});
let flT=0;function flash(t,k){const f=$('#tFlash');f.textContent=t;f.className='dflash '+(k||'');void f.offsetWidth;f.classList.add('on');clearTimeout(flT);flT=setTimeout(()=>f.classList.remove('on'),1300)}
function loop(){if(!TM)return;raf=requestAnimationFrame(loop);const now=performance.now(),c=TM.t0-now,cd=$('#tCount');
 if(!TM.go){const n=Math.ceil(c/1000);if(c<=0){TM.go=true;HKGame.duelGo();cd.textContent=TL('BAŞLA!');cd.className='dcount go on';tone(880,.22,'triangle',.16);tone(1320,.3,'triangle',.12,.08);vib(40);setTimeout(()=>cd.classList.remove('on'),700)}
  else if(n!==TM.cd&&n<=3){TM.cd=n;cd.textContent=n;cd.className='dcount';void cd.offsetWidth;cd.className='dcount on';tone(520,.12,'triangle',.14);vib(15)}}
 const left=TM.end-now;$('#tTime').textContent=fmt(TM.go?left:Math.min(left,180000));$('#tTime').classList.toggle('low',TM.go&&left<10500);
 if(TM.go&&left<10500&&left>0){const s=Math.ceil(left/1000);if(s!==TM.tick){TM.tick=s;tone(1000,.05,'square',.04)}}
 if(TM.go&&left<=0&&!TM.fin){TM.fin=true;HKGame.duelStop();flash(TL('SÜRE DOLDU!'),'end');tone(392,.3,'sawtooth',.08);setTimeout(sync,450)}
 for(const k in TM.G){const g=TM.G[k];const a=g.at?Math.min(1,(now-g.at)/SYNC_MS):1;if(g.snap&&(a<1||g.dirty)){g.dirty=false;try{HKGame.drawGhost(CX[k],CV[k].width,CV[k].height,g.snap,g.prev,a,TM.seed)}catch(e){}}}}
async function sync(){if(!TM||inflight||TM.done)return;inflight=true;const m=TM;let snap=null;try{snap=HKGame.duelSnap()}catch(e){}
 const r=await api('/duel/team/sync',{mid:m.mid,score:m.my,k:m.k,snap,fin:m.fin?1:0},5000);inflight=false;if(TM!==m||m.done)return;
 if(!r.ok||!r.j||!r.j.ok||!r.j.match)return;const v=r.j.match,now=performance.now();m.v=v;
 if(v.state==='live')m.end=now+v.end_in*1000;
 const upd=(id,k,p)=>{const e=$('#'+id+'Sc');if(+e.textContent!==p.score){e.textContent=p.score;pop(e)}$('#'+id+'Lv').textContent=TL('Bölüm {n}',{n:(p.k|0)+1});$('#tl'+k).classList.toggle('hidden',!p.left);
  const g=m.G[k];if(p.snap&&p.snap.p){g.prev=g.snap;g.snap=p.snap;g.at=now}};
 upd('tMa','Ma',v.mate);upd('tO0','O0',v.opp[0]);upd('tO1','O1',v.opp[1]);
 const us=v.us,th=v.them;if(+$('#tUs').textContent!==us){$('#tUs').textContent=us;pop($('#tUs'))}if(+$('#tThem').textContent!==th){$('#tThem').textContent=th;pop($('#tThem'))}
 if(v.state==='over'&&v.result)finish(v)}
function finish(v){if(!TM||TM.done)return;const m=TM;m.done=true;clearInterval(syncT);syncT=0;try{HKGame.duelStop()}catch(e){}const res=v.result,w=res.winner;
 const rb=$('#trRib');let t,cls,sub;
 if(w==='me'){t=TL('TAKIMINIZ KAZANDI!');cls='green';sub=res.reason==='left'?TL('Rakip takım ayrıldı'):TL('Tebrikler, harika takım işi!')}
 else if(w==='opp'){t=TL('TAKIMINIZ KAYBETTİ');cls='red';sub=TL('Az kaldı, tekrar deneyin!')}else{t=TL('BERABERE');cls='blue';sub=TL('Takımlar aynı sayıda vida çifti topladı')}
 rb.textContent=t;rb.className='gribbon '+cls;$('#trSub').textContent=sub;
 const me=Object.assign({},v.me,{name:myName(),av:myAv(),score:Math.max(v.me.score,m.my)});
 const col=(lab,P,tot)=>`<div class="tmlab">${lab}</div>`+P.map(p=>`<div class="tmmem"><img src="${avSrc(p.av)}" alt=""><span>${esc(p.name)}</span><em>${p.score|0}</em></div>`).join('')+`<div class="drsc">${tot}</div><small>${TL('takım toplamı')}</small>`;
 $('#trUs').innerHTML=col(TL('BİZ'),[me,v.mate],res.us);$('#trThem').innerHTML=col(TL('ONLAR'),v.opp,res.them);
 $('#trUs').classList.toggle('win',w==='me');$('#trThem').classList.toggle('win',w==='opp');
 $('#trPts').textContent=res.counted===false?TL('Bu takımlarla bugünkü puan sınırı doldu'):TL('+{p} haftalık puan',{p:res.pts|0});
 setTimeout(()=>{if(TM!==m)return;show($('#tmRes'));if(w==='me'){[523,659,784,1047,1319].forEach((f,i)=>{tone(f,.3,'triangle',.13,i*.11);tone(f*2,.2,'sine',.04,i*.11)});vib([30,40,60])}
  else if(w==='opp')[392,349,311,262].forEach((f,i)=>tone(f,.3,'sawtooth',.06,i*.16,f*.97));else tone(660,.25,'triangle',.12)},m.fin?900:300);
 try{window.HKDuel&&HKDuel.refreshLb()}catch(e){}}
function leave(){cancelAnimationFrame(raf);raf=0;clearInterval(syncT);syncT=0;hide(top);setTimeout(()=>top.classList.add('hidden'),260);TM=null;try{HKGame.endDuel()}catch(e){}schedule()}
$('#trMenu').addEventListener('click',()=>{sfx('click');hide($('#tmRes'));const mid=TM&&TM.mid;leave();if(mid)api('/duel/team/leave',{mid});setTimeout(()=>{try{HKDuel.openOnline('pl');openLobby()}catch(e){}},350)});
function back(){if(!TM)return false;if(TM.done){$('#trMenu').click();return true}const q=$('#tmQuit');if(q.classList.contains('hidden'))show(q);else hide(q);return true}
$('#tQuit').addEventListener('click',()=>{sfx('click');back()});$('#tqNo').addEventListener('click',()=>{sfx('close');hide($('#tmQuit'))});
$('#tqYes').addEventListener('click',async()=>{hide($('#tmQuit'));if(!TM||TM.done)return;const m=TM;const r=await api('/duel/team/leave',{mid:m.mid});
 if(r.ok&&r.j&&r.j.match&&r.j.match.result)finish(r.j.match);else{m.done=true;leave()}});
['#tQuit','#tqNo','#tqYes','#trMenu'].forEach(q=>press($(q)));
// Android back / game back: route to the team duel while it runs
(function hook(){if(!window.HKDuel)return setTimeout(hook,300);const ob=HKDuel.back;HKDuel.back=()=>TM?back():ob();
 if(window.__HK&&__HK.closeAll){}})();
document.addEventListener('visibilitychange',()=>{if(!document.hidden){schedule();if(TM)sync()}});
setTimeout(function wait(){if(L().dk){schedule();refresh()}else setTimeout(wait,1500)},1500);
window.HKTeam={openLobby,get match(){return TM},get state(){return S},refresh,back,isLobby:lobOpen};
})();
