'use strict';
// Hayvanları Kurtar — live service client (presence heartbeat, admin messages, scrolling announcements, admin panel).
// Talks to a small private server (not the public leaderboard), so older clients are unaffected. No admin secret ships here:
// the admin is a device key the server bound to Erol's leaderboard account id. The lion in the menu opens the panel only
// when the server says this device is that admin.
(()=>{
const BASE=(window.HK_LIVE&&HK_LIVE.base)||'https://165-232-124-20.sslip.io/api/hk';
const $=s=>document.querySelector(s);
const H=()=>window.__HK||{};
const save=()=>H().save||{};
const DKK='hk_dk';
let dk=null;try{dk=localStorage.getItem(DKK)||null}catch(e){}
let uid=null,admin=false,ann=null,beatT=0,seenMsg=new Set(),helloDone=false;
function ensureUid(){const s=save();if(s&&s.uid){uid=String(s.uid).toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,24)}
 if(!uid||uid.length<4){uid=(Math.random().toString(36)+Math.random().toString(36)).replace(/[^a-z0-9]/g,'').slice(0,12)}
 return uid}
function hash(s){let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h}
async function api(path,body,ms){const ctl=new AbortController();const to=setTimeout(()=>ctl.abort(),ms||7000);
 try{const r=await fetch(BASE+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body||{}),signal:ctl.signal,keepalive:path==='/bye'});
  const j=await r.json().catch(()=>({}));return{ok:r.ok,status:r.status,j}}catch(e){return{ok:false,status:0,j:{}}}finally{clearTimeout(to)}}
function where(){try{if(window.HKGame&&HKGame.isOpen())return{scr:'oyun',mode:HKGame.mode==='duel'?'düello':HKGame.mode==='daily'?'günlük':HKGame.mode==='endless'?'sonsuz':'macera',lv:(HKGame._dbg&&HKGame._dbg().lvl&&(HKGame._dbg().lvl.endless||(HKGame._dbg().lvl.D|0)))||0};
 if(window.HKRank&&HKRank.isOpen())return{scr:'sıralama'};if(window.HKUser&&HKUser.isOpen())return{scr:'isim'};
 if(window.HKMap&&HKMap.isOpen())return{scr:'harita'};if(window.HKUpdate&&HKUpdate.isOpen())return{scr:'güncelleme'};if(window.HKDuel&&HKDuel.isOnlineOpen())return{scr:'online'}}catch(e){}return{scr:'menü'}}
function applyAnn(a){ann=a||null;renderMarquee()}
async function hello(){ensureUid();const s=save();
 const r=await api('/hello',{uid,dk,name:s.name||s.autoName||'',ver:'3.0.4'});helloDone=true;
 if(r.status===403){/* someone else holds this uid's device key; stay a normal client */admin=false;return}
 if(r.j&&r.j.dk){dk=r.j.dk;try{localStorage.setItem(DKK,dk)}catch(e){}}
 admin=!!(r.j&&r.j.admin);applyAnn(r.j&&r.j.ann);if(window.__adminLionReady)window.__adminLionReady(admin)}
async function beat(){if(document.hidden){return}const s=save();const w=where();
 if(!dk&&!helloDone){await hello();if(!dk)return}
 const r=await api('/beat',{uid,dk,name:s.name||s.autoName||'',scr:w.scr,mode:w.mode||'',lv:w.lv||0,av:hash(uid)%5,ver:'3.0.4'});
 if(r.status===403){dk=null;try{localStorage.removeItem(DKK)}catch(e){}helloDone=false;return}
 if(r.j){applyAnn(r.j.ann);(r.j.msgs||[]).forEach(showMsg)}}
function startBeat(){stopBeat();beat();beatT=setInterval(beat,25000)}
function stopBeat(){if(beatT){clearInterval(beatT);beatT=0}}
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopBeat();navigator.sendBeacon&&dk&&navigator.sendBeacon(BASE+'/bye',new Blob([JSON.stringify({uid,dk})],{type:'application/json'}))}else{startBeat()}});
// ---------- incoming admin message: a game-styled popup ----------
function showMsg(m){if(!m||seenMsg.has(m.id))return;seenMsg.add(m.id);
 const w=$('#hkMsg');$('#hkMsgText').textContent=m.text;$('#hkMsgFrom').textContent=(m.from||'Admin');
 w.classList.remove('hidden');void w.offsetWidth;w.classList.add('on');try{H().sfx&&H().sfx.open()}catch(e){}try{H().vib&&H().vib([20,40,20])}catch(e){}}
$('#hkMsgOk')&&$('#hkMsgOk').addEventListener('click',()=>{const w=$('#hkMsg');w.classList.remove('on');setTimeout(()=>w.classList.add('hidden'),220);try{H().sfx&&H().sfx.click()}catch(e){}});
// ---------- scrolling announcement (marquee) over the top of everything ----------
function renderMarquee(){let bar=$('#hkMarquee');
 if(!ann||!ann.text){if(bar)bar.classList.remove('on');return}
 if(!bar){bar=document.createElement('div');bar.id='hkMarquee';bar.innerHTML='<div class="hk-mq-ic">📢</div><div class="hk-mq-vp"><div class="hk-mq-tx"></div></div>';document.body.appendChild(bar)}
 const tx=bar.querySelector('.hk-mq-tx');if(tx.dataset.id!==ann.id){tx.textContent=ann.text;tx.dataset.id=ann.id;
  const dur=Math.max(8,Math.min(40,(ann.text.length+20)/6));tx.style.animationDuration=dur+'s'}
 bar.classList.add('on')}
// ---------- admin panel ----------
let onlineTimer=0,curList=[],msgTarget=null;
function openPanel(){if(!admin){try{H().sfx&&H().sfx.close()}catch(e){}return}
 $('#hkAdmin').classList.remove('hidden');void $('#hkAdmin').offsetWidth;$('#hkAdmin').classList.add('on');
 try{H().sfx&&H().sfx.open()}catch(e){}loadOnline();clearInterval(onlineTimer);onlineTimer=setInterval(loadOnline,10000);
 const a=ann;$('#hkAnnText').value=(a&&a.text)||'';refreshAnnState()}
function closePanel(){$('#hkAdmin').classList.remove('on');setTimeout(()=>$('#hkAdmin').classList.add('hidden'),220);clearInterval(onlineTimer);onlineTimer=0;try{H().sfx&&H().sfx.close()}catch(e){}}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])}
async function loadOnline(){const r=await api('/admin/online',{uid,dk});if(!r.ok){if(r.status===403)$('#hkOnline').innerHTML='<div class="hk-empty">Yetki yok</div>';return}
 curList=(r.j.online||[]);applyAnn(r.j.ann);
 const me=uid;const rows=curList.map(s=>{const mine=s.uid===me;
  return `<div class="hk-row${mine?' me':''}"><img class="hk-av" src="media/rank3/av${(s.av|0)%5}.webp" alt="">`+
   `<div class="hk-col"><b>${esc(s.name||'Oyuncu')}</b><small>${esc(s.scr||'')}${s.mode?' · '+esc(s.mode):''}${s.lv?' · Lv '+(s.lv|0):''} · ${s.ago|0}sn önce</small></div>`+
   (mine?'<span class="hk-tag">sen</span>':`<button class="hk-mini" data-uid="${esc(s.uid)}" data-name="${esc(s.name||'')}">Mesaj</button>`)+`</div>`}).join('');
 $('#hkOnline').innerHTML=rows||'<div class="hk-empty">Şu an çevrimiçi oyuncu yok</div>';
 $('#hkOnline').querySelectorAll('.hk-mini').forEach(b=>b.addEventListener('click',()=>pickTarget(b.dataset.uid,b.dataset.name)));
 $('#hkCount').textContent=curList.length}
function pickTarget(u,n){msgTarget={uid:u,name:n};$('#hkMsgTo').textContent='Alıcı: '+(n||u);$('#hkMsgBox').classList.remove('hidden');$('#hkMsgInput').focus()}
$('#hkMsgSend')&&$('#hkMsgSend').addEventListener('click',async()=>{const t=$('#hkMsgInput').value.trim();if(!t||!msgTarget)return;
 $('#hkMsgSend').disabled=true;const r=await api('/admin/msg',{uid,dk,to:msgTarget.uid,text:t});$('#hkMsgSend').disabled=false;
 if(r.ok){$('#hkMsgInput').value='';$('#hkMsgBox').classList.add('hidden');H().toast&&H().toast('Mesaj gönderildi')}else H().toast&&H().toast('Gönderilemedi')});
$('#hkMsgCancel')&&$('#hkMsgCancel').addEventListener('click',()=>$('#hkMsgBox').classList.add('hidden'));
function refreshAnnState(){const live=ann&&ann.text;$('#hkAnnState').textContent=live?('Yayında — '+ann.text):'Yayında duyuru yok'}
$('#hkAnnPost')&&$('#hkAnnPost').addEventListener('click',async()=>{const t=$('#hkAnnText').value.trim();const m=parseInt($('#hkAnnMin').value||'15',10);if(!t)return;
 $('#hkAnnPost').disabled=true;const r=await api('/admin/ann',{uid,dk,text:t,minutes:m});$('#hkAnnPost').disabled=false;
 if(r.ok){applyAnn(r.j.ann);refreshAnnState();H().toast&&H().toast('Duyuru yayında')}else H().toast&&H().toast('Olmadı')});
$('#hkAnnClear')&&$('#hkAnnClear').addEventListener('click',async()=>{const r=await api('/admin/ann/clear',{uid,dk});if(r.ok){applyAnn(null);refreshAnnState();H().toast&&H().toast('Duyuru temizlendi')}});
$('#hkAdminClose')&&$('#hkAdminClose').addEventListener('click',closePanel);
$('#hkAdmin')&&$('#hkAdmin').addEventListener('click',e=>{if(e.target.id==='hkAdmin')closePanel()});
// ---------- lion hotspot ----------
window.__adminLionReady=(isA)=>{const l=$('#bLion');if(l)l.classList.toggle('isadmin',!!isA)};
function lionTap(){const l=$('#bLion');if(l){l.classList.remove('bounce');void l.offsetWidth;l.classList.add('bounce')}
 try{H().sfx&&H().sfx.click()}catch(e){}try{H().vib&&H().vib(12)}catch(e){}
 if(admin)openPanel()}      // non-admins only get the harmless bounce
const lion=$('#bLion');if(lion)lion.addEventListener('click',lionTap);
// ---------- name reservation helper (best effort; the real admin gate is the device key, not the name) ----------
async function nameAllowed(name){const r=await api('/name',{uid,dk,name});return !(r.ok&&r.j&&r.j.ok===false)}
// ---------- boot ----------
function boot(){ensureUid();hello().then(()=>{startBeat()})}
if(document.readyState==='complete'||document.readyState==='interactive')setTimeout(boot,300);else window.addEventListener('DOMContentLoaded',()=>setTimeout(boot,300));
window.HKLive={boot,isAdmin:()=>admin,openPanel,beat,nameAllowed,get uid(){return uid},get dk(){return dk},get base(){return BASE},hello,_where:where};
})();
