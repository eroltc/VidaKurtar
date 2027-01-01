'use strict';
// Hayvanları Kurtar 3.1.0 — Online: who is online now, duel requests, 3-minute split-screen duels (hk-api /duel/*).
// Presence here is only what 3.1.0+ apps in the foreground report every few seconds, so old/test device records never show.
(()=>{
const $=s=>document.querySelector(s);
const H=()=>window.__HK||{};
const L=()=>window.HKLive||{};
const BASE=()=>(window.HK_LIVE&&HK_LIVE.base)||(L().base)||'https://165-232-124-20.sslip.io/api/hk';
const VER='3.1.0',SYNC_MS=600,POLL_MS=3000,POLL_FAST=1500,INV_S=20,TOP_FRAC=.36;
const hash=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const save=()=>H().save||{};
const myName=()=>{const s=save();return s.name||s.autoName||TL('Oyuncu')};
const myAv=()=>hash(L().uid||'')%5;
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
let pollT=0,lastN=0,M=null,outInv=null,seenIn=new Set(),curIn=null;
function fast(){return isOnlineOpen()||!!outInv}
async function poll(){if(document.hidden||(M&&!M.done))return;const r=await api('/duel/poll',{name:myName(),av:myAv(),ver:VER});if(!r.ok||!r.j||!r.j.ok)return;const j=r.j;
 lastN=j.n|0;setBadge();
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

// ================= Online screen =================
const oscr=$('#scrOnline'),ost=$('#ostage');let olT=0,list=[];
const TOP=541,FOOT=472;
function olayout(){const vw=innerWidth,vh=innerHeight;let s=vw/1080,h=vh/s,ox=0;if(h<1500){h=1500;s=vh/h;ox=(vw-1080*s)/2}
 ost.style.height=h+'px';ost.style.transform=`translate(${ox}px,0) scale(${s})`;
 const mid=h-TOP-FOOT,m=ost.querySelector('.rk3bg.mid'),b=ost.querySelector('.rk3bg.bot'),f=ost.querySelector('.rk3foot'),Ls=$('#olList');
 m.style.height=mid+'px';m.style.backgroundSize=mid>1398?`1080px ${2411*mid/1398}px`:'';m.style.backgroundPosition=mid>1398?`0 ${-541*mid/1398}px`:'';
 b.style.top=f.style.top=(h-FOOT)+'px';Ls.style.height=(mid-2)+'px'}
addEventListener('resize',()=>{if(isOnlineOpen())olayout();if(M)try{HKGame._dbg().layout()}catch(e){}});
function isOnlineOpen(){return oscr.classList.contains('on')}
function stats(){const s=save();return{w:s.duelW|0,l:s.duelL|0,d:s.duelD|0}}
function openOnline(){HKScr.show(oscr);olayout();$('#olMyName').textContent=myName();const st=stats();$('#olMyScore').textContent=st.w;
 $('#olMyHint').textContent=TL('{w}G · {l}M · {d}B',st);$('#olRows').innerHTML='<div class="rk3msg">'+TL('Çevrimiçi oyuncular yükleniyor…')+'</div>';loadOnline();clearInterval(olT);olT=setInterval(loadOnline,3000);schedule()}
function closeOnline(){clearInterval(olT);olT=0;HKScr.hide(oscr)}
async function loadOnline(){if(!isOnlineOpen())return;if(!L().dk){try{await L().hello()}catch(e){}}
 await poll();const r=await api('/duel/online',{});if(!isOnlineOpen())return;
 if(!r.ok||!r.j||!r.j.ok){$('#olRows').innerHTML='<div class="rk3msg">'+TL('Bağlantı yok — internetini kontrol et')+'</div>';$('#olCount').textContent=TL('Çevrimiçi: {n}',{n:'–'});return}
 list=r.j.online||[];lastN=list.length;setBadge();$('#olCount').textContent=TL('Çevrimiçi: {n}',{n:list.length});
 if(!list.length){$('#olRows').innerHTML='<div class="rk3msg">'+TL('Şu an çevrimiçi başka oyuncu yok.<br>Arkadaşına oyunu açmasını söyle!')+'</div>';return}
 $('#olRows').innerHTML=list.map((p,i)=>{const nm=esc(p.name),sz=p.name.length>11?' s':p.name.length>8?' m':'';
  return `<div class="rk3row olrow${p.busy?' busy':''}" data-i="${i}"><span class="oldot${p.busy?' b':''}"></span><img class="rk3av" src="${avSrc(p.av)}" alt=""><div class="rk3nm olnm"><b class="${sz.trim()}">${nm}</b><small>${p.busy?TL('Düelloda / meşgul'):TL('Müsait')}</small></div>`+
   `<button class="olbtn${p.busy?' off':''}" data-i="${i}" aria-label="${TL('Düello')}"><i>⚔</i><span>${p.busy?TL('MEŞGUL'):TL('DÜELLO')}</span></button></div>`}).join('');
 $('#olRows').querySelectorAll('.olbtn').forEach(b=>{press(b);b.addEventListener('click',e=>{e.stopPropagation();const p=list[+b.dataset.i];if(p)invite(p)})});
 $('#olRows').querySelectorAll('.olrow').forEach(rw=>rw.addEventListener('click',()=>{const p=list[+rw.dataset.i];if(p)invite(p)}))}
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
 M={mid:v.mid,seed:v.seed,opp:{uid:v.opp.uid,name:v.opp.name,av:v.opp.av},my:0,os:0,k:0,ok:0,t0:now+v.t0_in*1000,end:now+v.end_in*1000,snap:null,prev:null,snapAt:0,lastOk:now,fin:false,done:false,go:false,cd:-1,tick:-1};
 $('#dOppName').textContent=v.opp.name;$('#dOppAv').src=avSrc(v.opp.av);$('#dMyName').textContent=myName();$('#dMyAv').src=avSrc(myAv());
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
  const sn=v.opp.snap;if(sn&&sn.p){m.prev=m.snap;m.snap=sn;m.snapAt=now}$('#dOppWarn').classList.toggle('hidden',!(m.go&&v.opp.ago>4))}
 if(v.state==='over'&&v.result)finish(v.result)}
function finish(res){if(!M||M.done)return;const m=M;m.done=true;clearInterval(syncT);syncT=0;try{HKGame.duelStop()}catch(e){}
 const s=save();const w=res.winner;if(w==='me')s.duelW=(s.duelW|0)+1;else if(w==='opp')s.duelL=(s.duelL|0)+1;else if(w==='draw')s.duelD=(s.duelD|0)+1;try{H().persist&&H().persist()}catch(e){}
 const rb=$('#drRib');let t,cls,sub;
 if(w==='me'){t=TL('KAZANDIN!');cls='green';sub=res.reason==='left'?TL('{n} düellodan ayrıldı',{n:m.opp.name}):TL('Tebrikler, rakibini geçtin!')}
 else if(w==='opp'){t=TL('KAYBETTİN');cls='red';sub=res.reason==='left'?TL('Düellodan ayrıldın'):TL('Az kaldı, rövanş al!')}
 else if(w==='draw'){t=TL('BERABERE');cls='blue';sub=TL('İkiniz de aynı sayıda vida çifti topladınız')}
 else{t=TL('BAĞLANTI KOPTU');cls='red';sub=TL('Düello yarıda kaldı, sonuç sayılmadı')}
 rb.textContent=t;rb.className='gribbon '+cls;$('#drSub').textContent=sub;
 $('#drMyName').textContent=myName();$('#drOppName').textContent=m.opp.name;$('#drMyAv').src=avSrc(myAv());$('#drOppAv').src=avSrc(m.opp.av);
 $('#drMy').textContent=res.me!=null?res.me:m.my;$('#drOpp').textContent=res.opp!=null?res.opp:m.os;
 $('#drMyCol').classList.toggle('win',w==='me');$('#drOppCol').classList.toggle('win',w==='opp');
 $('#drRe').classList.toggle('hidden',res.reason==='left'&&w==='me'||!res);
 setTimeout(()=>{if(M!==m)return;show($('#duelRes'));
  if(w==='me'){[523,659,784,1047,1319].forEach((f,i)=>{tone(f,.3,'triangle',.13,i*.11);tone(f*2,.2,'sine',.04,i*.11)});vib([30,40,60])}
  else if(w==='opp'){[392,349,311,262].forEach((f,i)=>tone(f,.3,'sawtooth',.06,i*.16,f*.97))}else tone(660,.25,'triangle',.12)},m.fin?900:300)}
function leaveScreen(){cancelAnimationFrame(raf);raf=0;clearInterval(syncT);syncT=0;hide(dtop);M=null;try{HKGame.endDuel()}catch(e){}schedule()}
$('#drMenu').addEventListener('click',()=>{sfx('click');hide($('#duelRes'));if(outInv)cancelInvite(true);leaveScreen()});
$('#drRe').addEventListener('click',()=>{if(!M)return;sfx('click');invite({uid:M.opp.uid,name:M.opp.name,av:M.opp.av,busy:false},true)});
// leaving during a duel = the opponent wins
function back(){if(!M)return false;if(M.done){$('#drMenu').click();return true}const q=$('#duelQuit');if(q.classList.contains('hidden'))show(q);else hide(q);return true}
$('#dQuit').addEventListener('click',()=>{sfx('click');back()});
$('#dqNo').addEventListener('click',()=>{sfx('close');hide($('#duelQuit'))});
$('#dqYes').addEventListener('click',async()=>{hide($('#duelQuit'));if(!M||M.done)return;const m=M;sfx('click');const r=await api('/duel/leave',{mid:m.mid});
 finish(r.ok&&r.j&&r.j.match&&r.j.match.result?r.j.match.result:{winner:'opp',reason:'left',me:m.my,opp:m.os})});
['#dwCancel','#diYes','#diNo','#drRe','#drMenu','#dqYes','#dqNo','#dQuit'].forEach(q=>press($(q)));
// boot: start polling once the live client has its device key
setTimeout(function wait(){if(L().dk){schedule();poll()}else setTimeout(wait,1500)},1200);
window.HKDuel={openOnline,closeOnline,isOnlineOpen,back,get match(){return M},_poll:poll,get online(){return lastN}};
})();
