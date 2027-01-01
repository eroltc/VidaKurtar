'use strict';
// Hayvanları Kurtar 3.1.0 — Online: who is online now, duel requests, 3-minute split-screen duels (hk-api /duel/*).
// Presence here is only what 3.1.0+ apps in the foreground report every few seconds, so old/test device records never show.
(()=>{
const $=s=>document.querySelector(s);
const H=()=>window.__HK||{};
const L=()=>window.HKLive||{};
const BASE=()=>(window.HK_LIVE&&HK_LIVE.base)||(L().base)||'https://165-232-124-20.sslip.io/api/hk';
const VER='3.5.2',SYNC_MS=600,POLL_MS=3000,POLL_FAST=1500,INV_S=20,TOP_FRAC=.36;
const hash=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const save=()=>H().save||{};
const myName=()=>{const s=save();return s.name||s.autoName||TL('Oyuncu')};
const myAv=()=>hash(save().avU||L().uid||'')%5;
const avSrc=n=>'media/rank3/av'+((n|0)%5)+'.webp';
const sfx=k=>{try{H().sfx&&H().sfx[k]&&H().sfx[k]()}catch(e){}};
const tone=(...a)=>{try{H().tone&&H().tone(...a)}catch(e){}};
const vib=p=>{try{H().vib&&H().vib(p)}catch(e){}};
const toast=m=>{try{H().toast&&H().toast(m)}catch(e){}};
async function api(path,body,ms){const l=L();if(!l.uid||!l.dk)return{ok:false,status:0,j:{}};const ctl=new AbortController();const to=setTimeout(()=>ctl.abort(),ms||6000);
 try{const r=await fetch(BASE()+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.assign({uid:l.uid,dk:l.dk},body||{})),signal:ctl.signal});
  const j=await r.json().catch(()=>({}));return{ok:r.ok,status:r.status,j}}catch(e){return{ok:false,status:0,j:{}}}finally{clearTimeout(to)}}
const show=el=>{el.classList.remove('hidden');void el.offsetWidth;el.classList.add('on')};
const hide=(el,cb)=>{el.classList.remove('on');setTimeout(()=>{if(!el.classList.contains('on'))el.classList.add('hidden');cb&&cb()},250)};
const press=el=>{el.addEventListener('pointerdown',()=>el.classList.add('down'));['pointerup','pointerleave','pointercancel'].forEach(e=>el.addEventListener(e,()=>setTimeout(()=>el.classList.remove('down'),90)))};

// ================= presence poll + invites =================
let knownFon=null,lastTourSt=null,tourBrief=null;const bn=(...a)=>{try{window.HKProfile&&HKProfile.banner(...a)}catch(e){}};
async function friendOnline(u){if(M)return;let f=friends.find(x=>x.uid===u);if(!f){const r=await api('/duel/friends',{});if(r.ok&&r.j&&r.j.ok){friends=r.j.friends||[];f=friends.find(x=>x.uid===u)}}if(!f)return;
 bn(avSrc(f.av),TL('{n} çevrimiçi! ♥',{n:f.name}),TL('Arkadaşın şimdi oyunda'),{label:TL('DÜELLO'),fn:()=>invite({uid:f.uid,name:f.name,av:f.av,busy:false})});[880,1175].forEach((q,i)=>tone(q,.12,'triangle',.1,i*.1));vib([15,30,15])}
let pollT=0,lastN=0,M=null,outInv=null,seenIn=new Set(),curIn=null;
function fast(){return isOnlineOpen()||!!outInv}
async function poll(){if(document.hidden||(M&&!M.done))return;const r=await api('/duel/poll',{name:myName(),av:myAv(),ver:VER});if(!r.ok||!r.j||!r.j.ok)return;const j=r.j;
 lastN=j.n|0;setBadge();myBadge=!!j.badge;
 {const fon=new Set(j.fon||[]);if(knownFon===null)knownFon=fon;else{for(const u of fon)if(!knownFon.has(u))friendOnline(u);knownFon=fon}}
 if(j.tour){const ts=j.tour.state;if(lastTourSt&&lastTourSt!=='signup'&&ts==='signup'&&!M)bn('media/rank3/av3.webp',TL('Turnuva kayıtları açık! 🏆'),TL('Pazar 20:00 · 8 oyuncu'),{label:TL('KATIL'),fn:()=>openOnline('tr')});
  if(lastTourSt==='signup'&&ts==='live'&&j.tour.signed&&!j.tour.dropped&&!M)bn('media/rank3/av3.webp',TL('Turnuva başladı!'),TL('Maçın birazdan açılacak, uygulamada kal'));lastTourSt=ts;tourBrief=j.tour}
 if(j.match&&j.match.state==='live'&&(!M||(M.done&&M.mid!==j.match.mid))){enterMatch(j.match);return}
 if(outInv&&j.inv_out&&j.inv_out.id===outInv.id){const st=j.inv_out.state;
  if(st==='declined'){closeWait();toast(TL('{n} isteği reddetti',{n:outInv.name}));tone(330,.18,'triangle',.12,0,220);outInv=null}
  else if(st==='expired'){closeWait();toast(TL('{n} yanıt vermedi',{n:outInv.name}));outInv=null}
  else if(st==='cancelled'){closeWait();outInv=null}}
 const inc=(j.inv_in||[]).filter(i=>!seenIn.has(i.id)&&i.exp_in>1);
 if(inc.length&&!curIn)showIncoming(inc[0])}
function schedule(){clearTimeout(pollT);pollT=setTimeout(async()=>{try{await poll()}catch(e){}schedule()},fast()?POLL_FAST:POLL_MS)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){schedule();if(M)syncNow()}});
function setBadge(){const b=$('#galCount');if(!b)return;b.textContent=lastN>0?String(lastN):'';b.classList.toggle('hidden',!(lastN>0));b.classList.add('onl');try{H().tab&&H().tab.sync()}catch(e){}}

// ================= Online screen: players (friends first) · weekly leaderboard · Sunday tournament =================
const oscr=$('#scrOnline'),ost=$('#ostage');let olT=0,list=[],friends=[],otab='pl',myLb=null,myBadge=false,tourV=null;
const TOP=541,FOOT=472;
const badgeH=b=>b?'<i class="olbadge" title="🏆">🏆</i>':'';
function olayout(){const vw=innerWidth,vh=innerHeight;let s=vw/1080,h=vh/s,ox=0;if(h<1500){h=1500;s=vh/h;ox=(vw-1080*s)/2}
 ost.style.height=h+'px';ost.style.transform=`translate(${ox}px,0) scale(${s})`;
 const mid=h-TOP-FOOT,m=ost.querySelector('.rk3bg.mid'),b=ost.querySelector('.rk3bg.bot'),f=ost.querySelector('.rk3foot'),Ls=$('#olList');
 m.style.height=mid+'px';m.style.backgroundSize=mid>1398?`1080px ${2411*mid/1398}px`:'';m.style.backgroundPosition=mid>1398?`0 ${-541*mid/1398}px`:'';
 b.style.top=f.style.top=(h-FOOT)+'px';Ls.style.height=(mid-2)+'px'}
addEventListener('resize',()=>{if(isOnlineOpen())olayout();if(M)try{HKGame._dbg().layout()}catch(e){}});
function isOnlineOpen(){return oscr.classList.contains('on')}
function stats(){const s=save();return{w:s.duelW|0,l:s.duelL|0,d:s.duelD|0}}
function foot(){$('#olMyName').innerHTML=esc(myName())+badgeH(myBadge);const st=stats();$('#olMyScore').textContent=myLb?myLb.p:0;{const H=$('#olMyHint');H.classList.toggle('two',!!(myLb&&myLb.rank));H.innerHTML=myLb&&myLb.rank?esc(TL('Haftalık #{r}',{r:myLb.rank}))+'<br>'+esc(TL('{w}G · {l}M · {d}B',st)):esc(TL('{w}G · {l}M · {d}B',st))}}
function setTab(t){otab=t;['pl','lb','tr'].forEach(k=>$('#olTab_'+k).classList.toggle('on',k===t));$('#olList').scrollTop=0;$('#olRows').innerHTML='<div class="rk3msg">'+TL('Yükleniyor…')+'</div>';loadOnline()}
function openOnline(t){HKScr.show(oscr);olayout();foot();api('/duel/lb',{}).then(r=>{if(r.ok&&r.j&&r.j.ok){myLb=r.j.me;foot()}});setTab(t||otab||'pl');clearInterval(olT);olT=setInterval(loadOnline,3000);schedule()}
function closeOnline(){clearInterval(olT);olT=0;HKScr.hide(oscr)}
function netErr(){$('#olRows').innerHTML='<div class="rk3msg">'+TL('Bağlantı yok — internetini kontrol et')+'</div>'}
async function loadOnline(){if(!isOnlineOpen())return;if(!L().dk){try{await L().hello()}catch(e){}}
 await poll();const tab=otab;
 if(tab==='pl'){const [r,f,lv]=await Promise.all([api('/duel/online',{}),api('/duel/friends',{}),api('/duel/live',{})]);liveL=(lv.ok&&lv.j&&lv.j.live)||[];if(!isOnlineOpen()||otab!==tab)return;
  if(!r.ok||!r.j||!r.j.ok){netErr();return}list=r.j.online||[];friends=(f.ok&&f.j&&f.j.friends)||friends;lastN=list.length;setBadge();renderPlayers()}
 else if(tab==='lb'){const r=await api('/duel/lb',{});if(!isOnlineOpen()||otab!==tab)return;if(!r.ok||!r.j||!r.j.ok){netErr();return}myLb=r.j.me;foot();renderLb(r.j)}
 else{const [r,lv]=await Promise.all([api('/duel/tour',{}),api('/duel/live',{})]);liveL=((lv.ok&&lv.j&&lv.j.live)||[]).filter(m=>m.tour);if(!isOnlineOpen()||otab!==tab)return;if(!r.ok||!r.j||!r.j.ok){netErr();return}tourV=r.j.tour;renderTour(r.j.tour)}}
function prow(p,i,kind){const nm=esc(p.name),sz=p.name.length>11?'s':p.name.length>8?'m':'';const off=kind==='off';
 const st=off?TL('Çevrimdışı'):p.busy?TL('Düelloda / meşgul'):TL('Müsait');
 return `<div class="rk3row olrow${p.busy?' busy':''}${off?' off':''}" data-k="${kind}" data-i="${i}"><span class="oldot${p.busy?' b':''}${off?' o':''}"></span><img class="rk3av" src="${avSrc(p.av)}" alt="">`+
  `<div class="rk3nm olnm"><b class="${sz}">${nm}${badgeH(p.badge)}</b><small>${st}</small></div>`+
  `<button class="olfr${p.fr||kind!=='on'?' on':''}" data-k="${kind}" data-i="${i}" aria-label="${TL('Arkadaş')}">${p.fr||kind!=='on'?'♥':'♡'}</button>`+
  (off?'':`<button class="olbtn${p.busy?' off':''}" data-k="${kind}" data-i="${i}" aria-label="${TL('Düello')}"><i>⚔</i><span>${p.busy?TL('MEŞGUL'):TL('DÜELLO')}</span></button>`)+`</div>`}
function renderPlayers(){const fu=new Set(friends.map(f=>f.uid));const fon=friends.filter(f=>f.on),foff=friends.filter(f=>!f.on);const others=list.filter(p=>!fu.has(p.uid));
 const get=(k,i)=>k==='fr'?fon[i]:k==='off'?foff[i]:others[i];
 let h='';if(friends.length){h+=`<div class="olhead">♥ ${TL('Arkadaşlar')} <small>${fon.length}/${friends.length}</small></div>`+fon.map((p,i)=>prow(Object.assign({fr:1},p),i,'fr')).join('')+foff.map((p,i)=>prow(p,i,'off')).join('')}
 h+=`<div class="olhead">● ${TL('Çevrimiçi: {n}',{n:list.length})}</div>`;
 h+=others.length?others.map((p,i)=>prow(p,i,'on')).join(''):'<div class="rk3msg">'+(list.length?TL('Çevrimiçi herkes zaten arkadaşın!'):TL('Şu an çevrimiçi başka oyuncu yok.<br>Arkadaşına oyunu açmasını söyle!'))+'</div>';
 $('#olRows').innerHTML=liveHtml(liveL)+h;bindLive(liveL);
 $('#olRows').querySelectorAll('.olbtn:not(.lvbtn)').forEach(b=>{press(b);b.addEventListener('click',e=>{e.stopPropagation();const p=get(b.dataset.k,+b.dataset.i);if(p)invite(p)})});
 $('#olRows').querySelectorAll('.olfr').forEach(b=>{press(b);b.addEventListener('click',e=>{e.stopPropagation();const p=get(b.dataset.k,+b.dataset.i);if(p)toggleFriend(p)})});
 $('#olRows').querySelectorAll('.olrow:not(.lvrow)').forEach(rw=>rw.addEventListener('click',()=>{if(rw.dataset.k==='off')return;const p=get(rw.dataset.k,+rw.dataset.i);if(p)invite(p)}))}
async function toggleFriend(p,force){const isF=friends.some(f=>f.uid===p.uid);const op=isF&&!force?'del':'add';sfx('click');vib(12);
 const r=await api('/duel/friend',{to:p.uid,op});if(r.ok&&r.j&&r.j.ok){friends=r.j.friends||[];knownFon=new Set(friends.filter(f=>f.on).map(f=>f.uid));
  toast(op==='add'?TL('{n} arkadaşlarına eklendi ♥',{n:p.name}):TL('{n} arkadaşlarından çıkarıldı',{n:p.name}));if(op==='add')[660,880].forEach((f,i)=>tone(f,.12,'triangle',.1,i*.08));if(isOnlineOpen()&&otab==='pl')renderPlayers();return true}
 toast(r.j&&r.j.err==='full'?TL('Arkadaş listen dolu (50)'):TL('Bağlantı yok — internetini kontrol et'));return false}
const dhm=s=>{s=Math.max(0,s|0);const d=Math.floor(s/86400),h=Math.floor(s/3600)%24,m=Math.floor(s/60)%60;return d?TL('{d}g {h}sa',{d,h}):h?TL('{h}sa {m}dk',{h,m}):TL('{m}dk {s}sn',{m,s:s%60})};
function renderLb(v){const me=L().uid;let h=`<div class="olhead lbh">🏅 ${TL('Haftalık ilk 10')} <small>${TL('Sıfırlanma: {t}',{t:dhm(v.reset_in)})}</small></div>`+
  `<div class="olrule">${TL('Galibiyet +{w} · Beraberlik +{d} · Mağlubiyet 0',{w:v.rule.win,d:v.rule.draw})}<br><small>${TL('Aynı rakiple günde en çok {c} maç puan getirir',{c:v.rule.cap})}</small></div>`;
 const R=(x,me_)=>`<div class="rk3row lbrow${x.rank===1?' first':''}${me_?' me':''}"><div class="rk3num${x.rank>99?' s':''}">${x.rank}</div><img class="rk3av" src="${avSrc(x.av)}" alt=""><div class="rk3nm lbnm"><b class="${x.name.length>10?'m':''}">${esc(x.name)}${badgeH(x.badge)}</b><small>${TL('{w}G · {l}M · {d}B',x)}</small></div><div class="rk3sc lbsc">${x.p}<i>${TL('puan')}</i></div></div>`;
 h+=v.top.length?v.top.map(x=>R(x,x.uid===me)).join(''):'<div class="rk3msg">'+TL('Bu hafta henüz düello yapılmadı.<br>İlk galibiyeti sen al!')+'</div>';
 if(v.me&&v.me.rank>10)h+=`<div class="olsep">···</div>`+R(Object.assign({name:myName(),av:myAv(),badge:myBadge},v.me),true);
 $('#olRows').innerHTML=h}
const RN=(r,n)=>{const k=n-r;return k===1?TL('Final'):k===2?TL('Yarı final'):TL('Çeyrek final')};
function renderTour(t){let h='';const st=t.state;
 const head=(title,sub,btn)=>`<div class="trcard"><div class="trtitle">🏆 ${TL('PAZAR TURNUVASI')}</div><div class="trstate">${title}</div>${sub?`<div class="trsub">${sub}</div>`:''}${btn||''}</div>`;
 const rules=`<div class="olrule">${TL('Her pazar 20:00 · 8 oyunculu eleme · her maç 3 dk')}<br><small>${TL('Kayıt 19:00–20:00. 20:00’de uygulamada olan en fazla 8 kayıtlı oyuncu başlar (haftalık puana göre sıralanır). En az 4 oyuncu gerekir; eksik yerler “bay” olur ve üst sıradakiler tur atlar. Maçına gelmeyen hükmen kaybeder. Şampiyon bir hafta boyunca 🏆 rozeti taşır.')}<br>${TL('Eşitlikte daha çok bölüm bitiren, o da eşitse üst sıradaki tur atlar.')}</small></div>`;
 if(st==='soon')h+=head(TL('Kayıtlar pazar 19:00’da açılır'),TL('Açılmasına: {t}',{t:dhm(t.open_in)}));
 else if(st==='signup')h+=head(TL('Kayıtlar açık!'),TL('Başlamasına: {t}',{t:dhm(t.start_in)})+' · '+TL('Kayıtlı: {n}',{n:t.n_signed}),
   `<button id="trBtn" class="dbtn ${t.signed?'red':'green'} trbtn">${t.signed?TL('KAYDI SİL'):TL('KATIL')}</button>${t.signed?`<div class="trok">✓ ${TL('Kayıtlısın — 20:00’de uygulamada ol!')}</div>`:''}`);
 else if(st==='cancelled')h+=head(TL('Bu hafta iptal edildi'),TL('Yeterli oyuncu yoktu ({n}/4). Gelecek pazar görüşürüz!',{n:t.n|0}));
 else if(st==='live')h+=head(TL('Turnuva sürüyor!'),t.dropped?TL('20:00’de uygulamada olmadığın için katılamadın.'):RN(t.r,t.br.length));
 else if(st==='done')h+=head(t.champ?TL('Şampiyon: {n} 🏆',{n:t.champ.name}):TL('Turnuva bitti'),TL('Gelecek turnuva: pazar 20:00'));
 if(t.br){h+='<div class="trbr">'+t.br.map((R,ri)=>`<div class="trcol"><div class="trrn">${RN(ri,t.br.length)}</div>`+R.map(g=>{
   const P=(p,sc,win)=>p?`<div class="trp${win?' w':''}${g.w&&!win?' l':''}"><img src="${avSrc(p.av)}" alt=""><b>${esc(p.name)}${badgeH(p.badge)}</b><span>${g.st==='done'?sc:g.st==='wo'&&win?TL('H'):''}</span></div>`:`<div class="trp bye"><b>${g.st==='bye'?TL('BAY'):'—'}</b></div>`;
   return `<div class="trg${g.me?' me':''}${g.st==='live'?' live':''}">${P(g.a,g.sa,g.w&&g.a&&g.w===g.a.uid)}${P(g.b,g.sb,g.w&&g.b&&g.w===g.b.uid)}</div>`}).join('')+'</div>').join('')+'</div>'}
 else if(st==='signup'&&t.names&&t.names.length)h+=`<div class="olhead">${TL('Kayıtlı oyuncular')}</div><div class="trnames">${t.names.map(n=>`<span>${esc(n)}</span>`).join('')}</div>`;
 h=h.replace('</div><div class="trbr">','</div>'+liveHtml(liveL)+'<div class="trbr">');if(!t.br)h+=liveHtml(liveL);h+=rules;$('#olRows').innerHTML=h;bindLive(liveL);
 const b=$('#trBtn');if(b){press(b);b.addEventListener('click',async()=>{sfx('click');b.disabled=true;const r=await api('/duel/tour',{op:t.signed?'leave':'join'});b.disabled=false;
  if(r.ok&&r.j&&r.j.tour){tourV=r.j.tour;renderTour(r.j.tour);if(!t.signed){toast(TL('Turnuvaya kaydoldun! 🏆'));[523,784,1047].forEach((f,i)=>tone(f,.18,'triangle',.12,i*.1))}}else toast(TL('Kayıtlar kapalı'))})}}
['pl','lb','tr'].forEach(k=>{const b=$('#olTab_'+k);b.addEventListener('click',()=>{if(otab===k)return;sfx('click');setTab(k)})});
$('#olBack').addEventListener('click',()=>{sfx('close');closeOnline()});

// ================= sending a request =================
let waitT=0;
async function invite(p,re){sfx('click');vib(15);if(curIn&&curIn.from===p.uid){$('#diYes').click();return}if(p.busy){toast(TL('{n} şu an meşgul',{n:p.name}));tone(300,.12,'square',.05,0,240);return}
 if(outInv)await cancelInvite(true);
 const r=await api('/duel/invite',{to:p.uid,re:re?1:0});
 if(!r.ok||!r.j){toast(TL('Bağlantı yok — internetini kontrol et'));return}
 if(!r.j.ok){const e=r.j.err;toast(e==='busy'?TL('{n} şu an meşgul',{n:p.name}):e==='offline'?TL('{n} artık çevrimiçi değil',{n:p.name}):TL('İstek gönderilemedi'));loadOnline();return}
 outInv={id:r.j.id,uid:p.uid,name:p.name,av:p.av,until:performance.now()+(r.j.exp_in||INV_S)*1000,re:!!re};openWait();schedule()}
function openWait(){const w=$('#duelWait');$('#dwAv').src=avSrc(outInv.av);$('#dwName').textContent=outInv.name;$('#dwRib').textContent=outInv.re?TL('RÖVANŞ İSTEĞİ'):TL('İSTEK GÖNDERİLDİ');show(w);sfx('open');
 cancelAnimationFrame(waitT);const tick=()=>{if(!outInv)return;const left=Math.max(0,outInv.until-performance.now());$('#dwBar').style.width=(left/(INV_S*1000)*100)+'%';$('#dwSec').textContent=Math.ceil(left/1000);
  if(left<=0){closeWait();toast(TL('{n} yanıt vermedi',{n:outInv.name}));outInv=null;return}waitT=requestAnimationFrame(tick)};tick()}
function closeWait(){cancelAnimationFrame(waitT);const w=$('#duelWait');if(!w.classList.contains('hidden'))hide(w)}
async function cancelInvite(silent){const o=outInv;outInv=null;closeWait();if(o)await api('/duel/cancel',{id:o.id});if(!silent)sfx('close')}
$('#dwCancel').addEventListener('click',()=>cancelInvite(false));

// ================= incoming request =================
let inT=0;
function showIncoming(i){curIn=Object.assign({},i,{until:performance.now()+i.exp_in*1000});seenIn.add(i.id);
 $('#diAv').src=avSrc(i.av);$('#diName').textContent=i.name;$('#diRib').textContent=i.re?TL('RÖVANŞ!'):TL('DÜELLO!');
 $('#diText').textContent=i.re?TL('rövanş istiyor!'):TL('seni düelloya çağırıyor!');show($('#duelInv'));
 [0,.12,.24].forEach((t,k)=>tone(660+k*220,.14,'triangle',.14,t));vib([30,50,30]);
 cancelAnimationFrame(inT);const tick=()=>{if(!curIn)return;const left=Math.max(0,curIn.until-performance.now());$('#diBar').style.width=(left/(INV_S*1000)*100)+'%';$('#diSec').textContent=Math.ceil(left/1000);
  if(left<=0){closeIncoming();return}inT=requestAnimationFrame(tick)};tick()}
function closeIncoming(){cancelAnimationFrame(inT);curIn=null;const w=$('#duelInv');if(!w.classList.contains('hidden'))hide(w)}
$('#diNo').addEventListener('click',async()=>{const i=curIn;closeIncoming();sfx('close');if(i)await api('/duel/answer',{id:i.id,accept:0})});
$('#diYes').addEventListener('click',async()=>{const i=curIn;if(!i)return;sfx('click');vib(20);$('#diYes').disabled=true;
 const r=await api('/duel/answer',{id:i.id,accept:1});$('#diYes').disabled=false;closeIncoming();
 if(r.ok&&r.j&&r.j.ok&&r.j.match)enterMatch(r.j.match);else toast(TL('Bu istek artık geçerli değil'))});

// ================= the duel =================
let syncT=0,raf=0,inflight=false;
const dtop=$('#duelTop'),dcv=$('#dcv'),dctx=dcv.getContext('2d');
function enterMatch(v){if(M&&M.mid===v.mid)return;if(M){cancelAnimationFrame(raf);clearInterval(syncT);M=null}
 closeWait();outInv=null;closeIncoming();if(isOnlineOpen())closeOnline();['#duelRes','#duelQuit'].forEach(q=>{const e=$(q);if(!e.classList.contains('hidden'))hide(e)});
 try{if(window.HKMap&&HKMap.isOpen())HKMap.close()}catch(e){}try{if(window.HKRank&&HKRank.isOpen())HKRank.close()}catch(e){}try{H().closeAll&&H().closeAll()}catch(e){}
 const now=performance.now();
 M={tour:v.tour||null,fr:!!v.fr,emo:0,mid:v.mid,seed:v.seed,opp:{uid:v.opp.uid,name:v.opp.name,av:v.opp.av},my:0,os:0,k:0,ok:0,t0:now+v.t0_in*1000,end:now+v.end_in*1000,snap:null,prev:null,snapAt:0,lastOk:now,fin:false,done:false,go:false,cd:-1,tick:-1};
 $('#dOppName').innerHTML=esc(v.opp.name)+badgeH(v.opp.badge);$('#dTour').classList.toggle('hidden',!v.tour);if(v.tour)$('#dTour').textContent='🏆 '+RN(v.tour.r,v.tour.rounds);emoCd=0;$('#dEmoTray').classList.add('hidden');$('#dOppAv').src=avSrc(v.opp.av);$('#dMyName').textContent=myName();$('#dMyAv').src=avSrc(myAv());
 $('#dMyScore').textContent='0';$('#dOppScore').textContent='0';$('#dOppLv').textContent=TL('Bölüm {n}',{n:1});$('#dMyLv').textContent=TL('Bölüm {n}',{n:1});
 document.documentElement.style.setProperty('--dtop',TOP_FRAC*100+'vh');
 HKGame.startDuel({seed:v.seed,topFrac:TOP_FRAC,cb:{score:s=>{if(!M)return;M.my=s;$('#dMyScore').textContent=s;pop($('#dMyScore'))},
  level:(k,why)=>{if(!M)return;M.k=k;$('#dMyLv').textContent=TL('Bölüm {n}',{n:k+1});flash(why==='clear'?TL('Bölüm bitti! Yenisi geliyor'):TL('Tüp doldu! Yeni bölüm'),why==='clear'?'ok':'bad')}}});
 show(dtop);sizeGhost();clearInterval(syncT);syncT=setInterval(syncNow,SYNC_MS);syncNow();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);sfx('open')}
function sizeGhost(){const r=$('#dGhost').getBoundingClientRect();const d=Math.min(devicePixelRatio||1,2);dcv.width=Math.max(1,Math.round(r.width*d));dcv.height=Math.max(1,Math.round(r.height*d));dcv.style.width=r.width+'px';dcv.style.height=r.height+'px';if(M)M.ghostDirty=true}
addEventListener('resize',()=>{if(M)sizeGhost()});
const fmt=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function pop(el){el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop')}
let flT=0;function flash(t,k){const f=$('#dFlash');f.textContent=t;f.className='dflash '+(k||'');void f.offsetWidth;f.classList.add('on');clearTimeout(flT);flT=setTimeout(()=>f.classList.remove('on'),1300)}
function loop(t){if(!M)return;raf=requestAnimationFrame(loop);const now=performance.now();
 // countdown 3-2-1-BAŞLA
 const c=M.t0-now,cd=$('#dCount');
 if(!M.go){const n=Math.ceil(c/1000);if(c<=0){M.go=true;HKGame.duelGo();cd.textContent=TL('BAŞLA!');cd.className='dcount go on';tone(880,.22,'triangle',.16);tone(1320,.3,'triangle',.12,.08);vib(40);setTimeout(()=>cd.classList.remove('on'),700)}
  else if(n!==M.cd&&n<=3){M.cd=n;cd.textContent=n;cd.className='dcount';void cd.offsetWidth;cd.className='dcount on';tone(520,.12,'triangle',.14);vib(15)}}
 const left=M.end-now;$('#dTime').textContent=fmt(M.go?left:Math.min(left,180000));$('#dTime').classList.toggle('low',M.go&&left<10500);
 if(M.go&&left<10500&&left>0){const s=Math.ceil(left/1000);if(s!==M.tick){M.tick=s;tone(1000,.05,'square',.04)}}
 if(M.go&&left<=0&&!M.fin){M.fin=true;HKGame.duelStop();flash(TL('SÜRE DOLDU!'),'end');tone(392,.3,'sawtooth',.08);setTimeout(syncNow,450)}
 // opponent mirror (interpolated)
 const a=M.snapAt?Math.min(1,(now-M.snapAt)/SYNC_MS):1;if(a<1||M.ghostDirty){M.ghostDirty=false;try{HKGame.drawGhost(dctx,dcv.width,dcv.height,M.snap,M.prev,a,M.seed)}catch(e){}}}
async function syncNow(){if(!M||inflight||M.done)return;inflight=true;const m=M;
 let snap=null;try{snap=HKGame.duelSnap()}catch(e){}
 const r=await api('/duel/sync',{mid:m.mid,score:m.my,k:m.k,snap,fin:m.fin?1:0},5000);inflight=false;if(M!==m||m.done)return;
 const now=performance.now();
 if(!r.ok||!r.j||!r.j.ok||!r.j.match){if(r.ok&&r.j&&r.j.err==='nf'){finish({winner:null,reason:'net',me:m.my,opp:m.os});return}
  if(now-m.lastOk>12000)finish({winner:null,reason:'net',me:m.my,opp:m.os});return}
 const v=r.j.match;m.lastOk=now;
 const e=now+v.end_in*1000,t0=now+v.t0_in*1000;if(Math.abs(e-m.end)>350)m.end=e;if(!m.go&&Math.abs(t0-m.t0)>350)m.t0=t0;
 if(v.opp){if(v.opp.score!==m.os){m.os=v.opp.score|0;$('#dOppScore').textContent=m.os;pop($('#dOppScore'))}$('#dOppLv').textContent=TL('Bölüm {n}',{n:(v.opp.k|0)+1});
  if(v.opp.emo&&v.opp.emo[0]!==m.emo){if(m.emo!==0||m.snapAt)bubble('opp',v.opp.emo[1]);m.emo=v.opp.emo[0]}
  {const e=$('#dView');const n=v.viewers|0;e.textContent='👁 '+n;e.classList.toggle('hidden',!n)}
  const sn=v.opp.snap;if(sn&&sn.p){m.prev=m.snap;m.snap=sn;m.snapAt=now}$('#dOppWarn').classList.toggle('hidden',!(m.go&&v.opp.ago>4))}
 if(v.state==='over'&&v.result)finish(v.result)}
function finish(res){if(!M||M.done)return;const m=M;m.done=true;clearInterval(syncT);syncT=0;try{HKGame.duelStop()}catch(e){}
 const s=save();const w=res.winner;if(w==='me')s.duelW=(s.duelW|0)+1;else if(w==='opp')s.duelL=(s.duelL|0)+1;else if(w==='draw')s.duelD=(s.duelD|0)+1;try{H().persist&&H().persist()}catch(e){}
 const rb=$('#drRib');let t,cls,sub;
 if(w==='me'){t=TL('KAZANDIN!');cls='green';sub=res.reason==='left'?TL('{n} düellodan ayrıldı',{n:m.opp.name}):res.reason==='tb'?TL('Eşitlik bozuldu, tur atlayan sensin!'):TL('Tebrikler, rakibini geçtin!')}
 else if(w==='opp'){t=TL('KAYBETTİN');cls='red';sub=res.reason==='left'?TL('Düellodan ayrıldın'):res.reason==='tb'?TL('Eşitlik bozuldu, rakibin tur atladı'):TL('Az kaldı, rövanş al!')}
 else if(w==='draw'){t=TL('BERABERE');cls='blue';sub=TL('İkiniz de aynı sayıda vida çifti topladınız')}
 else{t=TL('BAĞLANTI KOPTU');cls='red';sub=TL('Düello yarıda kaldı, sonuç sayılmadı')}
 rb.textContent=t;rb.className='gribbon '+cls;$('#drSub').textContent=sub;
 $('#drMyName').textContent=myName();$('#drOppName').textContent=m.opp.name;$('#drMyAv').src=avSrc(myAv());$('#drOppAv').src=avSrc(m.opp.av);
 $('#drMy').textContent=res.me!=null?res.me:m.my;$('#drOpp').textContent=res.opp!=null?res.opp:m.os;
 $('#drMyCol').classList.toggle('win',w==='me');$('#drOppCol').classList.toggle('win',w==='opp');
 $('#drRe').classList.toggle('hidden',res.reason==='left'&&w==='me'||!res||!!m.tour);
 const pts=res.pts|0;$('#drPts').textContent=w==null?'':m.tour?(w==='me'?(m.tour.r+1>=m.tour.rounds?TL('TURNUVA ŞAMPİYONU! 🏆'):TL('Sonraki tura geçtin! 🏆')):TL('Turnuvaya veda ettin')):res.counted===false?TL('Bu rakiple bugünkü puan sınırı doldu'):TL('+{p} haftalık puan',{p:pts});
 $('#drFr').classList.toggle('hidden',!!m.fr||w==null);$('#drFr').textContent='♡ '+TL('ARKADAŞ EKLE');$('#drFr').disabled=false;
 setTimeout(()=>{if(M!==m)return;show($('#duelRes'));
  if(w==='me'){[523,659,784,1047,1319].forEach((f,i)=>{tone(f,.3,'triangle',.13,i*.11);tone(f*2,.2,'sine',.04,i*.11)});vib([30,40,60])}
  else if(w==='opp'){[392,349,311,262].forEach((f,i)=>tone(f,.3,'sawtooth',.06,i*.16,f*.97))}else tone(660,.25,'triangle',.12)},m.fin?900:300)}
function leaveScreen(){cancelAnimationFrame(raf);raf=0;clearInterval(syncT);syncT=0;hide(dtop);M=null;try{HKGame.endDuel()}catch(e){}schedule()}
$('#drMenu').addEventListener('click',()=>{sfx('click');hide($('#duelRes'));if(outInv)cancelInvite(true);const wasTour=M&&M.tour;leaveScreen();if(wasTour)setTimeout(()=>openOnline('tr'),350)});
$('#drFr').addEventListener('click',async()=>{if(!M)return;const b=$('#drFr');b.disabled=true;if(await toggleFriend({uid:M.opp.uid,name:M.opp.name,av:M.opp.av},true)){M.fr=true;b.textContent='♥ '+TL('ARKADAŞIN');setTimeout(()=>b.classList.add('hidden'),900)}else b.disabled=false});press($('#drFr'));
$('#drRe').addEventListener('click',()=>{if(!M)return;sfx('click');invite({uid:M.opp.uid,name:M.opp.name,av:M.opp.av,busy:false},true)});
// ---- in-duel emojis: 6 reactions, 3 s cooldown (server-enforced too) ----
const EMO=['😂','😡','👏','😱','😎','👍'];let emoCd=0,emoRaf=0;
function bubble(side,e){const host=side==='opp'?$('#dOppBub'):$('#dMyBub');const b=document.createElement('div');b.className='dbub '+side;b.textContent=EMO[e]||'👍';host.appendChild(b);
 requestAnimationFrame(()=>b.classList.add('on'));setTimeout(()=>{b.classList.add('out');setTimeout(()=>b.remove(),400)},2200);if(side==='opp'){tone(990,.08,'triangle',.08);tone(1320,.1,'triangle',.06,.07);vib(12)}}
$('#dEmoBtn').addEventListener('click',e=>{e.stopPropagation();if(!M||M.done)return;sfx('click');$('#dEmoTray').classList.toggle('hidden')});
$('#dEmoTray').innerHTML=EMO.map((e,i)=>`<button data-e="${i}" aria-label="emoji">${e}</button>`).join('');
$('#dEmoTray').querySelectorAll('button').forEach(b=>{press(b);b.addEventListener('click',async ev=>{ev.stopPropagation();if(!M||M.done)return;const now=performance.now();if(now<emoCd)return;
 const e=+b.dataset.e;emoCd=now+3000;$('#dEmoTray').classList.add('hidden');bubble('me',e);cdRing();await api('/duel/emo',{mid:M.mid,e})})});
function cdRing(){const r=$('#dEmoBtn');cancelAnimationFrame(emoRaf);const tick=()=>{const left=Math.max(0,emoCd-performance.now());r.style.setProperty('--cd',(left/3000*360)+'deg');r.classList.toggle('cd',left>0);if(left>0)emoRaf=requestAnimationFrame(tick)};tick()}
// leaving during a duel = the opponent wins
function back(){if(WM)return stopWatch();if(!M)return false;if(M.done){$('#drMenu').click();return true}const q=$('#duelQuit');if(q.classList.contains('hidden'))show(q);else hide(q);return true}
$('#dQuit').addEventListener('click',()=>{sfx('click');back()});
$('#dqNo').addEventListener('click',()=>{sfx('close');hide($('#duelQuit'))});
$('#dqYes').addEventListener('click',async()=>{hide($('#duelQuit'));if(!M||M.done)return;const m=M;sfx('click');const r=await api('/duel/leave',{mid:m.mid});
 finish(r.ok&&r.j&&r.j.match&&r.j.match.result?r.j.match.result:{winner:'opp',reason:'left',me:m.my,opp:m.os})});
['#dwCancel','#diYes','#diNo','#drRe','#drMenu','#dqYes','#dqNo','#dQuit'].forEach(q=>press($(q)));

// ================= 3.3.0 live spectating (read-only) =================
let liveL=[],WM=null,wT=0,wRaf=0;const wscr=$('#watch');
const wcv={a:$('#wcvA'),b:$('#wcvB')},wctx={a:wcv.a.getContext('2d'),b:wcv.b.getContext('2d')};
function liveRow(m,i){const tr=m.tour?(m.final?TL('FİNAL'):RN(m.tour.r,m.tour.rounds)):TL('Düello');
 const P=(p,cls)=>`<img class="lvav ${cls}" src="${avSrc(p.av)}" alt=""><b class="lvnm ${cls}">${esc(p.name)}${badgeH(p.badge)}</b><span class="lvsc ${cls}">${p.score}</span>`;
 return `<div class="rk3row lvrow${m.final?' final':''}" data-i="${i}"><div class="lvtag">${tr}</div><div class="lvic">${m.tour?'🏆':'⚔'}</div><div class="lvt">${fmt(Math.max(0,m.end_in*1000))}</div>${P(m.a,'a')}${P(m.b,'b')}`+
  `<div class="lvw">👁 ${m.viewers|0}</div><button class="olbtn lvbtn" data-i="${i}"><i>👁</i><span>${TL('İZLE')}</span></button></div>`}
function liveHtml(L){return L.length?`<div class="olhead lvh">🔴 ${TL('Canlı maçlar')} <small>${L.length}</small></div>`+L.map(liveRow).join(''):''}
function bindLive(L){$('#olRows').querySelectorAll('.lvrow').forEach(rw=>{press(rw);rw.addEventListener('click',()=>{const m=L[+rw.dataset.i];if(m)watch(m)})})}
function watch(m){if(M)return;sfx('open');WM={mid:m.mid,a:{snap:null,prev:null,at:0,score:m.a.score,emo:0},b:{snap:null,prev:null,at:0,score:m.b.score,emo:0},seed:0,end:performance.now()+m.end_in*1000,over:false};
 for(const k of ['a','b']){$('#wAv'+k.toUpperCase()).src=avSrc(m[k].av);$('#wName'+k.toUpperCase()).innerHTML=esc(m[k].name)+badgeH(m[k].badge);$('#wSc'+k.toUpperCase()).textContent=m[k].score}
 $('#wTag').textContent=m.tour?(m.final?'🏆 '+TL('FİNAL'):'🏆 '+RN(m.tour.r,m.tour.rounds)):TL('CANLI');$('#wTag').classList.toggle('final',!!m.final);$('#wEnd').classList.add('hidden');
 HKScr.show(wscr);requestAnimationFrame(()=>{wSize();wPull()});clearInterval(wT);wT=setInterval(wPull,700);cancelAnimationFrame(wRaf);wRaf=requestAnimationFrame(wLoop)}
function wSize(){const d=Math.min(devicePixelRatio||1,2);for(const k of ['a','b']){const r=wcv[k].parentNode.getBoundingClientRect();wcv[k].width=Math.max(1,Math.round(r.width*d));wcv[k].height=Math.max(1,Math.round(r.height*d))}if(WM){WM.a.dirty=WM.b.dirty=true}}
async function wPull(){if(!WM)return;const w=WM;const r=await api('/duel/watch',{mid:w.mid},4000);if(WM!==w)return;if(!r.ok||!r.j||!r.j.ok){if(r.j&&r.j.err==='nf')wOver(null);return}
 const v=r.j.match,now=performance.now();w.seed=v.seed||w.seed;$('#wView').textContent='👁 '+(v.viewers|0);
 for(const k of ['a','b']){const p=v[k],K=k.toUpperCase();if(p.score!==w[k].score){w[k].score=p.score;const e=$('#wSc'+K);e.textContent=p.score;pop(e)}$('#wLv'+K).textContent=TL('Bölüm {n}',{n:(p.k|0)+1});
  if(p.emo&&p.emo[0]!==w[k].emo){if(w[k].emo)wBub(k,p.emo[1]);w[k].emo=p.emo[0]}if(p.snap&&p.snap.p){w[k].prev=w[k].snap;w[k].snap=p.snap;w[k].at=now}}
 if(v.state==='live')w.end=now+v.end_in*1000;else wOver(v)}
function wBub(k,e){const host=$('#wBub'+k.toUpperCase());const b=document.createElement('div');b.className='dbub opp';b.textContent=EMO[e]||'';host.appendChild(b);setTimeout(()=>b.remove(),2200)}
function wOver(v){if(!WM||WM.over)return;WM.over=true;clearInterval(wT);wT=0;const e=$('#wEnd');
 const n=v&&v.winner?(v.winner==='draw'?TL('Berabere!'):TL('{n} kazandı!',{n:v[v.winner].name})):TL('Maç bitti');e.querySelector('b').textContent=n;e.classList.remove('hidden');tone(660,.2,'triangle',.12)}
function wLoop(){if(!WM)return;wRaf=requestAnimationFrame(wLoop);const now=performance.now(),w=WM;
 if(!w.over){const left=w.end-now;$('#wTime').textContent=fmt(Math.min(left,180000));$('#wTime').classList.toggle('low',left<10500)}
 for(const k of ['a','b']){const s=w[k];const a=s.at?Math.min(1,(now-s.at)/700):1;if(s.snap&&(a<1||s.dirty)){s.dirty=false;try{HKGame.drawGhost(wctx[k],wcv[k].width,wcv[k].height,s.snap,s.prev,a,w.seed)}catch(e){}}}}
function stopWatch(){if(!WM)return false;WM=null;clearInterval(wT);wT=0;cancelAnimationFrame(wRaf);sfx('close');HKScr.hide(wscr);if(isOnlineOpen())loadOnline();return true}
$('#wBack').addEventListener('click',stopWatch);press($('#wBack'));addEventListener('resize',()=>{if(WM)wSize()});
// boot: start polling once the live client has its device key
setTimeout(function wait(){if(L().dk){schedule();poll()}else setTimeout(wait,1500)},1200);
window.HKDuel={isWatching:()=>!!WM,stopWatch,_live:()=>liveL,get myLb(){return myLb},get badge(){return myBadge},refreshLb:async()=>{const r=await api('/duel/lb',{});if(r.ok&&r.j&&r.j.ok)myLb=r.j.me;return myLb},openOnline,closeOnline,isOnlineOpen,back,get match(){return M},_poll:poll,get online(){return lastN}};
})();
