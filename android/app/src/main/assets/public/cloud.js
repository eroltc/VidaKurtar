'use strict';
// Hayvanları Kurtar 3.3.0 — cloud save: progress is mirrored to hk-api (/duel/cloud/*) under a private 8-char transfer code.
// A new phone restores with the code; the code then belongs to that phone and the old one stops syncing (no overwrites).
(()=>{
const $=s=>document.querySelector(s);const H=()=>window.__HK||{};const L=()=>window.HKLive||{};
const BASE=()=>(window.HK_LIVE&&HK_LIVE.base)||(L().base)||'https://165-232-124-20.sslip.io/api/hk';
const S=()=>H().save||{};const persist=()=>{try{H().persist&&H().persist()}catch(e){}};
const sfx=k=>{try{H().sfx&&H().sfx[k]&&H().sfx[k]()}catch(e){}};const toast=m=>{try{H().toast&&H().toast(m)}catch(e){}};
const show=el=>{el.classList.remove('hidden');void el.offsetWidth;el.classList.add('on')};
const hide=el=>{el.classList.remove('on');setTimeout(()=>{if(!el.classList.contains('on'))el.classList.add('hidden')},250)};
const MIN_GAP=45000;let code=null,lastJ='',lastT=0,busy=false,shown=false,peekV=null;
async function api(p,b,ms){const l=L();if(!l.uid||!l.dk)return{ok:false,j:{}};const c=new AbortController();const to=setTimeout(()=>c.abort(),ms||8000);
 try{const r=await fetch(BASE()+p,{method:'POST',body:JSON.stringify(Object.assign({uid:l.uid,dk:l.dk},b||{})),signal:c.signal});let j={};try{j=await r.json()}catch(e){}return{ok:r.ok,status:r.status,j}}catch(e){return{ok:false,status:0,j:{}}}finally{clearTimeout(to)}}
function payload(){const s=S();const o={};for(const k in s)if(k!=='set'&&k!=='cloudMoved'&&k!=='uid')o[k]=s[k];if(!o.avU&&L().uid){s.avU=L().uid;o.avU=s.avU;persist()}return o}
async function push(force){const s=S();if(busy||s.cloudMoved||!L().dk)return;const o=payload(),j=JSON.stringify(o);if(j===lastJ)return;if(!force&&Date.now()-lastT<MIN_GAP)return;
 busy=true;lastT=Date.now();const r=await api('/duel/cloud/push',{save:o},10000);busy=false;
 if(r.j&&r.j.ok){lastJ=j;code=r.j.code;s.cloudT=Date.now();try{localStorage.setItem('hk_cloud_t',String(s.cloudT))}catch(e){}}
 else if(r.j&&r.j.err==='moved'){s.cloudMoved=true;persist();code=null;refreshCard()}}
async function getCode(regen){const r=await api('/duel/cloud/code',regen?{regen:1}:{});if(r.j&&r.j.ok){code=r.j.code;S().cloudMoved=false;persist();lastJ='';push(true)}return code}
// ---- profile card ----
function cardHtml(){const s=S();const t=+localStorage.getItem('hk_cloud_t')||0;
 const st=s.cloudMoved?`<small class="cl warn">${TL('Bu kayıt başka telefona taşındı — senkron durdu')}</small>`:`<small class="cl">${t?TL('Son yedek: {t}',{t:new Date(t).toLocaleString(document.documentElement.lang==='en'?'en-GB':'tr-TR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}):TL('Otomatik yedekleniyor…')}</small>`;
 return `<div class="rk3row pfrow clrow"><div class="pfic">☁</div><div class="rk3nm pfnm"><b>${TL('Bulut kayıt')}</b>${st}</div></div>`+
 `<div class="clbox"><div class="cllab">${TL('Aktarım kodun (gizli tut)')}</div><button id="clCode" class="clcode${shown?' on':''}">${shown&&code?code.slice(0,4)+' '+code.slice(4):'•••• ••••'}<i>${shown?'':TL('Göstermek için dokun')}</i></button>`+
 `<div class="clbtns"><button id="clCopy" class="dbtn blue">${TL('KOPYALA')}</button><button id="clRegen" class="dbtn red">${TL('YENİLE')}</button></div>`+
 `<button id="clRestore" class="dbtn green clrest">${TL('KAYDI GERİ YÜKLE')}</button></div>`}
function bindCard(){const P=(id,f)=>{const b=$(id);if(!b)return;try{HKScr.press(b)}catch(e){}b.addEventListener('click',f)};
 P('#clCode',async()=>{sfx('click');if(!code)await getCode();shown=!shown;refreshCard()});
 P('#clCopy',async()=>{sfx('click');if(!code)await getCode();if(!code){toast(TL('Bağlantı yok — internetini kontrol et'));return}
  try{await navigator.clipboard.writeText(code);toast(TL('Kod kopyalandı'))}catch(e){shown=true;refreshCard();toast(TL('Kodu not al: {c}',{c:code}))}});
 P('#clRegen',()=>{sfx('click');show($('#clRegenOv'))});
 P('#clRestore',()=>{sfx('open');openRestore()})}
function refreshCard(){const h=$('#clHost');if(h){h.innerHTML=cardHtml();bindCard()}}
// ---- restore flow ----
function openRestore(){const o=$('#clOv');$('#clIn').value='';$('#clErr').textContent='';$('#clSum').classList.add('hidden');$('#clStep1').classList.remove('hidden');show(o);setTimeout(()=>$('#clIn').focus(),200)}
const ERR={bad:'Kod bulunamadı',self:'Bu kod zaten bu telefonun',locked:'Çok fazla yanlış deneme — 10 dakika sonra tekrar dene'};
async function peek(){const c=$('#clIn').value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length!==8){$('#clErr').textContent=TL('Kod 8 karakter olmalı');return}
 $('#clGo').disabled=true;const r=await api('/duel/cloud/peek',{code:c});$('#clGo').disabled=false;
 if(!r.j||!r.j.ok){$('#clErr').textContent=TL(ERR[r.j&&r.j.err]||'Bağlantı yok — internetini kontrol et');sfx('close');return}
 peekV={code:c,sum:r.j.sum};const m=r.j.sum||{};$('#clSumTxt').innerHTML=`<b>${String(m.name||TL('Oyuncu')).replace(/[<>&]/g,'')}</b><br>Lv ${m.lv|0} · 🥕 ${m.carrots|0}`;
 $('#clStep1').classList.add('hidden');$('#clSum').classList.remove('hidden');sfx('open')}
async function restore(){if(!peekV)return;$('#clYes').disabled=true;const r=await api('/duel/cloud/restore',{code:peekV.code});$('#clYes').disabled=false;
 if(!r.j||!r.j.ok){$('#clErr').textContent=TL(ERR[r.j&&r.j.err]||'Bağlantı yok — internetini kontrol et');$('#clSum').classList.add('hidden');$('#clStep1').classList.remove('hidden');return}
 const s=S(),keep=s.set,myUid=s.uid;for(const k of Object.keys(s))delete s[k];Object.assign(s,r.j.save,{set:keep,cloudMoved:false});if(myUid)s.uid=myUid;else delete s.uid;persist();
 try{localStorage.setItem('hk_cloud_t',String(Date.now()))}catch(e){}code=r.j.code;lastJ=JSON.stringify(payload());
 hide($('#clOv'));toast(TL('Kayıt geri yüklendi! ✓'));setTimeout(()=>location.reload(),1300)}
function init(){$('#clGo').addEventListener('click',peek);$('#clNo').addEventListener('click',()=>{sfx('close');hide($('#clOv'))});
 $('#clBack').addEventListener('click',()=>{$('#clSum').classList.add('hidden');$('#clStep1').classList.remove('hidden')});$('#clYes').addEventListener('click',restore);
 $('#clIn').addEventListener('keydown',e=>{if(e.key==='Enter')peek()});
 $('#crNo').addEventListener('click',()=>{sfx('close');hide($('#clRegenOv'))});$('#crYes').addEventListener('click',async()=>{hide($('#clRegenOv'));await getCode(true);shown=true;refreshCard();toast(TL('Yeni kod oluşturuldu, eski kod artık geçersiz'))});
 ['#clGo','#clNo','#clBack','#clYes','#crNo','#crYes'].forEach(q=>{try{HKScr.press($(q))}catch(e){}});
 // first launch of 3.3.0 uploads right away, then on change (throttled) and whenever the app goes to background
 setTimeout(function w(){if(L().dk)push(true);else setTimeout(w,1500)},2500);
 setInterval(()=>push(false),20000);document.addEventListener('visibilitychange',()=>{if(document.hidden)push(Date.now()-lastT>8000)})}
init();
window.HKCloud={cardHtml,bindCard,push,isOpen:()=>!$('#clOv').classList.contains('hidden')||!$('#clRegenOv').classList.contains('hidden'),close:()=>{hide($('#clOv'));hide($('#clRegenOv'))},get code(){return code}};
})();
