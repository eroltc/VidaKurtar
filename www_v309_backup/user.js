'use strict';
// First-launch "Kullanıcı Adı Seç" screen — art from the reference (copyrighted text replaced), all values live.
(()=>{
const $=s=>document.querySelector(s);
const H=()=>window.__HK||{};
const scr=$('#scrUser'),st=$('#ustage'),inp=$('#unInput'),stat=$('#unStatus'),chips=[...document.querySelectorAll('.un-chip')];
const CW=2208,CH=952;let frozen=false;
function layout(){if(frozen)return;HKScr.fit(st,CW,CH,1104,476,{x0:640,x1:1530,y0:30,y1:910})}
addEventListener('resize',layout);
// ---------- name suggestions from Turkish animal names ----------
const ANIM=HKI18N.en?['Lion','Giraffe','Squirrel','Pigeon','Cricket','Tiger','Fox','Panda','Eagle','Owl','Penguin','Elephant','Gazelle','Beaver','Hedgehog','Bear','Wolf','Stork','Dolphin','Parrot','Koala','Zebra','Deer','Sparrow','Dove','Gull','Hawk','Jaguar','Kangaroo','Flamingo']:['Aslan','Zürafa','Sincap','Güvercin','Çekirge','Kaplan','Tilki','Panda','Kartal','Baykuş','Penguen','Fil','Ceylan','Kunduz','Kirpi','Ayı','Kurt','Leylek','Yunus','Papağan','Koala','Zebra','Geyik','Serçe','Kumru','Martı','Şahin','Jaguar','Kanguru','Flamingo'];
const SUF=[()=>'_'+String(Math.floor(Math.random()*99)+1).padStart(2,'0'),()=>String(Math.floor(Math.random()*90)+10),()=>'_Gold',()=>HKI18N.en?'_King':'_Kral',()=>'_Star',()=>'_Pro',()=>'_'+(Math.floor(Math.random()*900)+100),()=>HKI18N.en?'Joy':'Can',()=>HKI18N.en?'_Pal':'_Dost'];
const pick=a=>a[Math.floor(Math.random()*a.length)];
let takenSet=new Set();
function suggest(n=1,avoid=[]){const out=[],used=new Set();let guard=0;
 while(out.length<n&&guard++<300){const an=pick(ANIM);if(used.has(an)&&guard<250)continue;const s=(an+pick(SUF)()).slice(0,16);if(s.length>12)continue;const l=s.toLocaleLowerCase('tr');
  if(!takenSet.has(l)&&!out.some(x=>x.toLocaleLowerCase('tr')===l)&&!avoid.includes(s)){out.push(s);used.add(an)}}return out}
// ---------- validation + live availability ----------
const RX=/^[A-Za-z0-9_ÇĞİÖŞÜçğıöşü]+$/;
function local(v){if(!v)return['idle',''];if(v.length<3)return['bad',TL('EN AZ 3 KARAKTER')];if(v.length>16)return['bad',TL('EN FAZLA 16 KARAKTER')];if(!RX.test(v))return['bad',TL('SADECE HARF, RAKAM VE _')];return['ok','']}
const RESV=['eroltc','admin','yonetici'];
function normName(v){v=(v||'').toLowerCase();v=v.replace(/ı/g,'i').replace(/İ/g,'i');
 try{v=v.normalize('NFKD').replace(/[\u0300-\u036f]/g,'')}catch(e){}
 v=v.replace(/0/g,'o').replace(/1/g,'i').replace(/3/g,'e').replace(/4/g,'a').replace(/5/g,'s').replace(/7/g,'t').replace(/\|/g,'l');
 return v.replace(/[^a-z]/g,'')}
function reserved(v){return RESV.includes(normName(v))}
let seq=0,state='idle';
function setStatus(kind,text){state=kind;stat.className='un-status '+kind;stat.querySelector('span').textContent=text;stat.classList.remove('pop');void stat.offsetWidth;stat.classList.add('pop')}
async function check(){const v=inp.value.trim(),my=++seq;const [k,msg]=local(v);
 if(k!=='ok'){setStatus(k==='idle'?'idle':'bad',k==='idle'?TL('BİR AD YAZ VEYA SEÇ'):msg);return}
 if(reserved(v)&&!(window.HKLive&&HKLive.isAdmin())){setStatus('bad',TL('BU AD KULLANILAMAZ'));return}
 setStatus('wait',TL('KONTROL EDİLİYOR…'));
 try{const t=await Promise.race([HKRank.taken(v),new Promise((_,r)=>setTimeout(()=>r(new Error('to')),8000))]);if(my!==seq)return;
  if(t){setStatus('bad',TL('BU AD ALINMIŞ'));takenSet.add(v.toLocaleLowerCase('tr'))}else setStatus('ok',TL('BU AD KULLANILABİLİR!'))}
 catch(e){if(my!==seq)return;setStatus('ok',TL('BU AD KULLANILABİLİR!'));state='offline'}}
let dT=0;inp.addEventListener('input',()=>{inp.value=inp.value.replace(/\s/g,'').slice(0,16);clearTimeout(dT);dT=setTimeout(check,320)});
inp.addEventListener('focus',()=>{frozen=true});inp.addEventListener('blur',()=>{frozen=false;setTimeout(layout,250)});
inp.addEventListener('keydown',e=>{if(e.key==='Enter'){inp.blur();choose()}});
function fillChips(){const s=suggest(3);chips.forEach((c,i)=>{const sp=c.querySelector('span');sp.textContent=s[i]||'';sp.style.fontSize='44px';const w=parseFloat(c.style.width)-30;if(sp.scrollWidth>w)sp.style.fontSize=Math.floor(44*w/sp.scrollWidth)+'px';c.classList.remove('in');void c.offsetWidth;c.classList.add('in')})}
function setName(v){inp.value=v;clearTimeout(dT);check()}
const sfx=n=>{try{H().sfx[n]()}catch(e){}};
chips.forEach(c=>{HKScr.press(c);c.addEventListener('click',()=>{sfx('click');H().vib&&H().vib(15);setName(c.querySelector('span').textContent)})});
const ref=$('#unRefresh');HKScr.press(ref);
ref.addEventListener('click',()=>{sfx('click');H().vib&&H().vib(15);ref.classList.remove('spin');void ref.offsetWidth;ref.classList.add('spin');setName(suggest(1)[0]);fillChips()});
const bSec=$('#unGo'),bCancel=$('#unCancel');HKScr.press(bSec);HKScr.press(bCancel);
let opts={};
async function choose(){const v=inp.value.trim();
 if(state!=='ok'&&state!=='offline'){if(state==='wait')return;if(!v){setName(suggest(1)[0]);return}inp.classList.remove('shake');void inp.offsetWidth;inp.classList.add('shake');H().vib&&H().vib([30,40,30]);sfx('close');return}
 const hk=H();const save=hk.save;save.name=v;hk.persist&&hk.persist();sfx('open');hk.vib&&hk.vib(25);
 try{hk.refresh&&hk.refresh();const vt=$('#verTxt');if(vt)vt.textContent=vt.textContent.split(' · ')[0]+' · '+v}catch(e){}
 try{HKRank.submit()}catch(e){}
 close();const cb=opts.onDone;opts={};cb&&cb()}
bSec.addEventListener('click',choose);
bCancel.addEventListener('click',()=>{sfx('close');opts={};close()});
function open(o){opts=o||{};const save=H().save||{};inp.value=save.name||'';HKScr.show(scr);layout();setStatus('idle',TL('BİR AD YAZ VEYA SEÇ'));fillChips();
 HKRank.names().then(n=>{takenSet=new Set(n);fillChips();if(inp.value)check()});if(inp.value)check()}
function close(){inp.blur();HKScr.hide(scr)}
window.HKUser={open,close,isOpen:()=>scr.classList.contains('on')};
// first launch: only when no name saved (old Vida Kurtar players keep theirs)
if(!(H().save||{}).name)setTimeout(()=>open(),60);
})();
