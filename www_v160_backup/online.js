// Vida Kurtar online: Firebase RTDB leaderboard, presence, live spectate, messaging, admin
(function(){
const I=window.__VKI;
const $=s=>document.querySelector(s);const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
let db=null;try{firebase.initializeApp(window.VK_FB);db=firebase.database()}catch(e){console.warn('fb',e)}
const TS=firebase&&firebase.database?firebase.database.ServerValue.TIMESTAMP:Date.now();
const uid=()=>I.save.uid,T0=Date.now();
const clean=n=>String(n||'').slice(0,16);
const VKO=window.VKO={db,
 async top(){const s=await db.ref('lb').orderByChild('score').limitToLast(500).once('value');const o=[];s.forEach(c=>{const v=c.val();if(v&&v.name)o.push({name:String(v.name),score:+v.score||0,uid:c.key})});return o.sort((a,b)=>b.score-a.score)},
 async submit(name,score,secs){await db.ref('lb/'+uid()).transaction(c=>{if(c&&c.score>=score&&c.name===name)return;return {name:clean(name),score:Math.max(score,c&&c.score||0),secs:Math.round(secs)||0,t:Date.now()}})}};
if(!db)return;
// ---- avatar thumb ----
let thumb='';function mkThumb(){if(!I.save.avatar){thumb='';return}const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=48;c.getContext('2d').drawImage(im,0,0,48,48);thumb=c.toDataURL('image/jpeg',.6)};im.src=I.save.avatar}
mkThumb();let lastAv=I.save.avatar;
// ---- presence ----
const pref=db.ref('presence/'+uid());let connected=false,lastP='';
db.ref('.info/connected').on('value',s=>{connected=!!s.val();if(connected){pref.onDisconnect().remove();lastP='';pushPresence()}});
function curState(){return (I.state==='play'&&I.G&&!I.G.over)?'playing':(I.G?'paused':'menu')}
function pushPresence(){if(!connected)return;if(I.save.avatar!==lastAv){lastAv=I.save.avatar;mkThumb()}
 const d={name:clean(I.save.name||'Misafir'),av:thumb,score:I.G?I.G.score|0:0,best:I.save.best|0,st:curState()};const k=JSON.stringify(d);
 if(k===lastP)return pref.child('ls').set(TS);lastP=k;d.ls=TS;pref.set(d)}
setInterval(pushPresence,4000);document.addEventListener('visibilitychange',()=>{if(document.hidden){pref.remove();lastP=''}else pushPresence()});
// ---- live spectate (publish only while an admin watches) ----
let watchT=0;db.ref('watch/'+uid()).on('value',s=>{watchT=+s.val()||0});
const sc=document.createElement('canvas');sc.width=210;sc.height=430;const sx=sc.getContext('2d');
setInterval(()=>{if(!connected||document.hidden||Date.now()-watchT>25000)return;try{const cv=$('#c');sx.fillStyle='#000';sx.fillRect(0,0,210,430);if(I.G&&cv)sx.drawImage(cv,0,0,210,430);
 db.ref('live/'+uid()).set({img:I.G?sc.toDataURL('image/jpeg',.5):'',score:I.G?I.G.score|0:0,st:curState(),t:TS})}catch(e){}},280);
// ---- player messaging ----
let replyTo='';function popup(from,text){$('#pmFrom').textContent=from;$('#pmText').textContent=text;$('#pmIn').value='';$('#pmsg').classList.remove('hidden');try{I.SFX.joker();I.vib([20,40,20])}catch(e){}}
db.ref('msgs/'+uid()).limitToLast(1).on('child_added',s=>{const m=s.val();if(m&&m.from==='admin'&&m.t>T0-5000)popup('Yönetici',m.text)});
db.ref('broadcast').limitToLast(1).on('child_added',s=>{const m=s.val();if(m&&m.t>T0-5000)popup('📢 Duyuru',m.text)});
function sendPlayer(){const v=$('#pmIn').value.trim().slice(0,200);if(!v)return;const m={from:'player',name:clean(I.save.name),text:v,t:TS};db.ref('msgs/'+uid()).push(m);db.ref('inbox').push(Object.assign({uid:uid()},m));$('#pmIn').value='';$('#pmsg').classList.add('hidden');I.toast('Cevap gönderildi')}
$('#pmSend').onclick=sendPlayer;$('#pmIn').addEventListener('keydown',e=>{if(e.key==='Enter')sendPlayer()});$('#pmClose').onclick=()=>$('#pmsg').classList.add('hidden');
// ---- admin ----
const isAdminName=()=>String(I.save.name||'').toLowerCase()===VK_ADMIN.name;let admin=false;
setInterval(()=>{const b=$('#mAdmin');b.classList.toggle('hidden',!isAdminName());b.classList.toggle('on',admin)},1000);
async function sha(s){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
const scr=id=>{['apw','admin','awatch','achat'].forEach(k=>$('#'+k).classList.toggle('hidden',k!==id))};
$('#mAdmin').onclick=()=>{if(!isAdminName())return;if(admin){openPanel();return}$('#apwIn').value='';$('#apwErr').textContent='';scr('apw');setTimeout(()=>$('#apwIn').focus(),50)};
async function tryPw(){if((await sha($('#apwIn').value))===VK_ADMIN.hash){admin=true;openPanel()}else{$('#apwErr').textContent='Şifre yanlış';try{I.vib([30,30,30])}catch(e){}}}
$('#apwOk').onclick=tryPw;$('#apwIn').addEventListener('keydown',e=>{if(e.key==='Enter')tryPw()});$('#apwNo').onclick=()=>scr(null);
let pres={},presOn=false;
function openPanel(){scr('admin');if(!presOn){presOn=true;db.ref('presence').on('value',s=>{pres=s.val()||{};renderList()});
 db.ref('inbox').limitToLast(1).on('child_added',s=>{const m=s.val();if(m&&m.t>Date.now()-60000&&admin){I.toast('💬 '+m.name+': '+m.text);if(chatUid===m.uid)renderChat()}})}renderList()}
const stTxt={playing:'🎮 Oynuyor',menu:'🏠 Menüde',paused:'⏸ Duraklatıldı'};
function renderList(){const ks=Object.keys(pres).sort((a,b)=>(pres[b].st==='playing')-(pres[a].st==='playing')||(pres[b].score|0)-(pres[a].score|0));
 $('#aCount').textContent=ks.length+' çevrimiçi oyuncu';
 $('#aList').innerHTML=ks.map(k=>{const p=pres[k];return `<div class="arow">${p.av?`<img src="${esc(p.av)}">`:'<span class="aav">🙂</span>'}<div class="an"><b>${esc(p.name)}</b><i class="${p.st==='playing'?'pl':''}">${stTxt[p.st]||p.st} · ${(p.score|0).toLocaleString('tr-TR')} · Rekor ${(p.best|0).toLocaleString('tr-TR')}</i></div><button data-w="${esc(k)}">İzle</button><button data-m="${esc(k)}">Mesaj</button></div>`}).join('')||'<p class="sub">Şu an kimse yok</p>';
 $('#aList').querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>watch(b.dataset.w));$('#aList').querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>chat(b.dataset.m))}
$('#aBack').onclick=()=>scr(null);
$('#aBc').onclick=()=>chat('*');
let wUid='',wTimer=0,wRef=null;
function watch(k){wUid=k;scr('awatch');$('#awName').textContent='İzle: '+((pres[k]||{}).name||k);$('#awInfo').textContent='Bağlanıyor…';$('#awImg').removeAttribute('src');
 const ping=()=>db.ref('watch/'+k).set(Date.now());ping();clearInterval(wTimer);wTimer=setInterval(ping,10000);
 wRef&&wRef.off();wRef=db.ref('live/'+k);wRef.on('value',s=>{const v=s.val();if(!v)return;if(v.img)$('#awImg').src=v.img;$('#awInfo').textContent=(stTxt[v.st]||v.st)+' · Skor '+(v.score|0).toLocaleString('tr-TR')})}
function stopWatch(){clearInterval(wTimer);wRef&&wRef.off();wRef=null;if(wUid)db.ref('watch/'+wUid).remove();wUid=''}
$('#awBack').onclick=()=>{stopWatch();openPanel()};$('#awMsg').onclick=()=>{const k=wUid;stopWatch();chat(k)};
let chatUid='',cRef=null,cMsgs=[];
function chat(k){chatUid=k;scr('achat');$('#acName').textContent=k==='*'?'📢 Herkese':'💬 '+((pres[k]||{}).name||k);cMsgs=[];cRef&&cRef.off();
 cRef=db.ref(k==='*'?'broadcast':'msgs/'+k).limitToLast(50);cRef.on('value',s=>{cMsgs=[];s.forEach(c=>{cMsgs.push(c.val())});renderChat()})}
function renderChat(){const L=$('#acList');L.innerHTML=cMsgs.map(m=>`<div class="bub ${m.from==='player'?'p':'a'}">${esc(m.text)}<small>${m.from==='player'?esc(m.name||''):'Sen'} · ${new Date(m.t).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'})}</small></div>`).join('')||'<p class="sub">Henüz mesaj yok</p>';L.scrollTop=1e9}
function sendAdmin(){const v=$('#acIn').value.trim().slice(0,200);if(!v||!chatUid)return;db.ref(chatUid==='*'?'broadcast':'msgs/'+chatUid).push({from:'admin',text:v,t:TS});$('#acIn').value=''}
$('#acSend').onclick=sendAdmin;$('#acIn').addEventListener('keydown',e=>{if(e.key==='Enter')sendAdmin()});
$('#acBack').onclick=()=>{cRef&&cRef.off();cRef=null;chatUid='';openPanel()};
})();
