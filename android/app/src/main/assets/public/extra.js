'use strict';
// Hayvanları Kurtar 3.2.0 — profile (stats + animal collection), carrots, daily challenge.
(()=>{
const $=s=>document.querySelector(s);
const H=()=>window.__HK||{};
const S=()=>H().save||{};
const persist=()=>{try{H().persist&&H().persist()}catch(e){}};
const sfx=k=>{try{H().sfx&&H().sfx[k]&&H().sfx[k]()}catch(e){}};
const tone=(...a)=>{try{H().tone&&H().tone(...a)}catch(e){}};
const vib=p=>{try{H().vib&&H().vib(p)}catch(e){}};
const toast=m=>{try{H().toast&&H().toast(m)}catch(e){}};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const hash=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h};
const myAv=()=>hash(S().avU||(window.HKLive&&HKLive.uid)||'')%5;
const show=el=>{el.classList.remove('hidden');void el.offsetWidth;el.classList.add('on')};
const hide=(el,cb)=>{el.classList.remove('on');setTimeout(()=>{if(!el.classList.contains('on'))el.classList.add('hidden');cb&&cb()},250)};
const press=el=>{el.addEventListener('pointerdown',()=>el.classList.add('down'));['pointerup','pointerleave','pointercancel'].forEach(e=>el.addEventListener(e,()=>setTimeout(()=>el.classList.remove('down'),90)))};
// Istanbul is UTC+3 all year
const IST=3*3600e3;
const istDay=(t=Date.now())=>new Date(t+IST).toISOString().slice(0,10);
const dayShift=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
const toMidnight=()=>{const t=Date.now()+IST;return 864e5-(t%864e5)};
const hms=ms=>{const s=Math.max(0,Math.floor(ms/1000));return String(Math.floor(s/3600)).padStart(2,'0')+':'+String(Math.floor(s/60)%60).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
const reward=streak=>20+10*Math.min(6,Math.max(0,streak-1));     // 20,30,...,80 (day 7+)

// ================= animal collection =================
// existing game art only; each card unlocks when that animal is rescued on the adventure path
const ANIMALS=[
 {id:'sq',name:'Sincap',img:'media/win/sq.webp',lv:1},
 {id:'gh',name:'Çekirge',img:'media/win/gh.webp',lv:4},
 {id:'gi',name:'Zürafa',img:'media/win/gi.webp',lv:8},
 {id:'li',name:'Aslan',img:'media/win/li.webp',lv:13},
 {id:'do',name:'Martı',img:'media/win/do.webp',lv:20},
 {id:'ch',name:'Bukalemun',img:'media/rank3/av1.webp',lv:30}];
const cleared=()=>Math.max(0,(S().lv|0)-1);
const unlocked=()=>ANIMALS.filter(a=>cleared()>=a.lv);
function checkNewCards(){const s=S();if(!Array.isArray(s.cards))s.cards=[];const nw=unlocked().filter(a=>!s.cards.includes(a.id));
 if(!nw.length)return;nw.forEach(a=>s.cards.push(a.id));s.cardsNew=(s.cardsNew||[]).concat(nw.map(a=>a.id));persist();
 const a=nw[nw.length-1];setTimeout(()=>{banner('media/'+a.img.slice(6),TL('Yeni kart: {n}!',{n:TL(a.name)}),TL('Profil → Koleksiyon'));[784,988,1175].forEach((f,i)=>tone(f,.16,'triangle',.12,i*.09))},600);updCorner()}

// ================= corner buttons on the menu =================
function updCorner(){const s=S();const cd=$('#calD');if(cd)cd.textContent=+istDay().slice(8);const c=$('#profCar');if(c)c.textContent=s.carrots|0;const av=$('#profAv');if(av)av.src='media/rank3/av'+myAv()+'.webp';
 const n=(s.cardsNew||[]).length;$('#profDot').classList.toggle('hidden',!n);
 const done=s.dLast===istDay();$('#dailyDot').classList.toggle('hidden',done);$('#bDaily').classList.toggle('done',done)}
// ================= banner (shared with duel.js) =================
let bnT=0;
function banner(img,title,sub,act){const b=$('#hkBanner');$('#bnImg').src=img;$('#bnTitle').textContent=title;$('#bnSub').textContent=sub||'';
 const a=$('#bnAct');a.classList.toggle('hidden',!act);if(act){a.textContent=act.label;a.onclick=e=>{e.stopPropagation();hideBanner();act.fn()}}
 b.classList.remove('hidden');void b.offsetWidth;b.classList.add('on');clearTimeout(bnT);bnT=setTimeout(hideBanner,act?6500:4200)}
function hideBanner(){const b=$('#hkBanner');b.classList.remove('on');setTimeout(()=>{if(!b.classList.contains('on'))b.classList.add('hidden')},300)}
$('#hkBanner').addEventListener('click',hideBanner);

// ================= profile screen =================
const pscr=$('#scrProfile'),pst=$('#pfstage');const TOP=541,FOOT=472;let tab='st';
function playout(){const vw=innerWidth,vh=innerHeight;let s=vw/1080,h=vh/s,ox=0;if(h<1500){h=1500;s=vh/h;ox=(vw-1080*s)/2}
 pst.style.height=h+'px';pst.style.transform=`translate(${ox}px,0) scale(${s})`;
 const mid=h-TOP-FOOT,m=pst.querySelector('.rk3bg.mid'),b=pst.querySelector('.rk3bg.bot'),f=pst.querySelector('.rk3foot');
 m.style.height=mid+'px';m.style.backgroundSize=mid>1398?`1080px ${2411*mid/1398}px`:'';m.style.backgroundPosition=mid>1398?`0 ${-541*mid/1398}px`:'';
 b.style.top=f.style.top=(h-FOOT)+'px';$('#pfList').style.height=(mid-2)+'px'}
addEventListener('resize',()=>{if(isOpen())playout()});
const isOpen=()=>pscr.classList.contains('on');
function row(icon,label,val,sub){return `<div class="rk3row pfrow"><div class="pfic">${icon}</div><div class="rk3nm pfnm"><b>${label}</b>${sub?`<small>${sub}</small>`:''}</div><div class="rk3sc pfval">${val}</div></div>`}
function render(){const s=S();$('#pfTabSt').classList.toggle('on',tab==='st');$('#pfTabCol').classList.toggle('on',tab==='col');
 const L=$('#pfRows');
 if(tab==='st'){const w=s.duelW|0,l=s.duelL|0,d=s.duelD|0,lb=window.HKDuel&&HKDuel.myLb;
  L.innerHTML='<div id="clHost">'+(window.HKCloud?HKCloud.cardHtml():'')+'</div>'+row('🥕',TL('Havuç'),s.carrots|0,TL('Günlük görevlerden kazanılır'))+
   row('🔥',TL('Günlük seri'),s.dStreak&&s.dLast&&s.dLast>=dayShift(istDay(),-1)?s.dStreak|0:0,TL('En iyi: {n} gün',{n:s.dBest|0}))+
   row('⚔',TL('Düello'),`<span class="pfwld">${TL('{w}G · {l}M · {d}B',{w,l,d})}</span>`,TL('Galibiyet · Mağlubiyet · Beraberlik'))+
   row('🏅',TL('Haftalık düello'),lb&&lb.rank?'#'+lb.rank:'–',lb?TL('{p} puan',{p:lb.p|0}):TL('Henüz düello yok'))+
   row('🏆',TL('Turnuva'),window.HKDuel&&HKDuel.badge?'🏆':'–',window.HKDuel&&HKDuel.badge?TL('Bu haftanın şampiyonu!'):TL('Pazar 20:00 turnuvasını kazan'))+
   row('🗺',TL('Macera'),'Lv '+Math.max(1,s.lv|0),TL('Kurtarılan kartlar: {n}/{t}',{n:unlocked().length,t:ANIMALS.length}))+
   row('∞',TL('Sonsuz rekor'),'Lv '+(s.endBest|0),'');if(window.HKCloud)HKCloud.bindCard()}
 else{const got=new Set(unlocked().map(a=>a.id)),nw=new Set(s.cardsNew||[]);
  L.innerHTML='<div class="pfgrid">'+ANIMALS.map(a=>{const ok=got.has(a.id);return `<div class="pfcard${ok?'':' lock'}${nw.has(a.id)?' new':''}"><div class="pfcin"><img src="${a.img}" alt=""></div>`+
   `<div class="pfcname">${ok?TL(a.name):'???'}</div>${ok?'':`<div class="pflock"><span>🔒</span><b>${TL('Lv {n} geç',{n:a.lv})}</b></div>`}${nw.has(a.id)?`<div class="pfnew">${TL('YENİ!')}</div>`:''}</div>`}).join('')+'</div>'+
   `<div class="rk3msg pfhint">${TL('Macera modunda hayvanları kurtardıkça kartları açılır.')}</div>`;
  if(nw.size){setTimeout(()=>{s.cardsNew=[];persist();updCorner()},1500)}}}
function open(t){tab=t||'st';HKScr.show(pscr);playout();$('#pfName').textContent=s_name();$('#pfAv').src='media/rank3/av'+myAv()+'.webp';$('#pfBadge').classList.toggle('hidden',!(window.HKDuel&&HKDuel.badge));
 $('#pfCar').textContent=S().carrots|0;render();sfx('open');if(window.HKDuel)HKDuel.refreshLb().then(()=>{if(isOpen()&&tab==='st')render()}).catch(()=>{})}
const s_name=()=>S().name||S().autoName||TL('Oyuncu');
function close(){HKScr.hide(pscr);updCorner()}
$('#pfTabSt').addEventListener('click',()=>{sfx('click');tab='st';render()});
$('#pfTabCol').addEventListener('click',()=>{sfx('click');tab='col';render()});
$('#pfBack').addEventListener('click',()=>{sfx('close');close()});
$('#bProf').addEventListener('click',()=>{vib(15);open((S().cardsNew||[]).length?'col':'st')});
$('#bDaily').addEventListener('click',()=>{vib(15);openDaily()});

// ================= daily challenge =================
const dp=$('#pDaily');let dT=0;
function streakNow(){const s=S(),t=istDay();if(s.dLast===t||s.dLast===dayShift(t,-1))return s.dStreak|0;return 0}
function openDaily(){sfx('open');const s=S(),t=istDay(),done=s.dLast===t,st=streakNow(),next=done?st:st+1;
 $('#dyDate').textContent=new Date(Date.now()+IST).toLocaleDateString(HKI18N.en?'en-GB':'tr-TR',{day:'numeric',month:'long',weekday:'long',timeZone:'UTC'});
 $('#dyRew').textContent='+'+reward(next);
 $('#dyDots').innerHTML=Array.from({length:7},(_,i)=>`<i class="${i<Math.min(st,7)?'on':''}${!done&&i===Math.min(st,6)?' next':''}"><b>${i+1}</b><small>+${reward(i+1)}</small></i>`).join('');
 $('#dyStreak').textContent=st?TL('Seri: {n} gün 🔥',{n:st}):TL('Seriye bugün başla!');
 $('#dyPlay').classList.toggle('hidden',done);$('#dyDone').classList.toggle('hidden',!done);
 clearInterval(dT);const tick=()=>{$('#dyLeft').textContent=TL('Yeni görev: {t}',{t:hms(toMidnight())})};tick();dT=setInterval(tick,1000);show(dp)}
function closeDaily(){clearInterval(dT);hide(dp)}
$('#dyClose').addEventListener('click',()=>{sfx('close');closeDaily()});
$('#dyPlay').addEventListener('click',()=>{sfx('click');const day=istDay();closeDaily();
 setTimeout(()=>{try{H().closeAll&&H().closeAll()}catch(e){}HKGame.startDaily({day,cb:{win:()=>dailyWin(day)}})},200)});
function dailyWin(day){const s=S();if(s.dLast===day){winCard(0,streakNow(),true);return}
 const st=(s.dLast===dayShift(day,-1)?(s.dStreak|0):0)+1,r=reward(st);s.dStreak=st;s.dBest=Math.max(s.dBest|0,st);s.dLast=day;s.carrots=(s.carrots|0)+r;persist();updCorner();winCard(r,st,false)}
function winCard(r,st,again){const w=$('#pDailyWin');$('#dwRew').textContent='+0';$('#dwStreak').textContent=TL('Seri: {n} gün 🔥',{n:st});$('#dwTomorrow').textContent=TL('Yarın: +{n} 🥕',{n:reward(st+1)});
 $('#dwTotal').textContent=TL('Toplam: {n} 🥕',{n:S().carrots|0});show(w);
 if(r){let k=0;const n=12;const it=setInterval(()=>{k++;$('#dwRew').textContent='+'+Math.round(r*k/n);tone(700+k*40,.06,'triangle',.08);if(k>=n)clearInterval(it)},70);
  [523,659,784,1047].forEach((f,i)=>tone(f,.25,'triangle',.12,1+i*.1));vib([20,30,40])}else $('#dwRew').textContent='✓'}
$('#dwMenu').addEventListener('click',()=>{sfx('click');hide($('#pDailyWin'));try{HKGame._dbg().paused=true}catch(e){}
 // leave the game screen back to the menu
 try{HKGame.back()}catch(e){}});
['#dyPlay','#dyClose','#dwMenu'].forEach(q=>press($(q)));
// refresh the corner when coming back to the menu
setInterval(()=>{const dw=$('#pDailyWin');if(!dw.classList.contains('hidden')&&!(window.HKGame&&HKGame.isOpen()))hide(dw);if(document.hidden)return;updCorner();if(!(window.HKGame&&HKGame.isOpen()))checkNewCards()},4000);
setTimeout(()=>{updCorner();checkNewCards()},1500);
window.HKProfile={open,close,isOpen,checkNewCards,updCorner,banner,ANIMALS};
window.HKDaily={open:openDaily,close:closeDaily,isOpen:()=>!dp.classList.contains('hidden'),istDay,reward};
})();
