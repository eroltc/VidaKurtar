'use strict';
// Sıralama (leaderboard) screen — art from the reference, every value live.
(()=>{
const $=s=>document.querySelector(s);
const scr=$('#scrRank'),st=$('#rstage');
const H=()=>window.__HK||{};
// ---------- layout: 1080px wide portrait stage scaled to the screen width; the list stretches with the screen height ----------
const TOP=541,FOOT=472;
function layout(){const vw=innerWidth,vh=innerHeight;let s=vw/1080,h=vh/s,ox=0;
 if(h<1500){h=1500;s=vh/h;ox=(vw-1080*s)/2}            // very wide screens: keep at least ~6 rows, centre
 st.style.height=h+'px';st.style.transform=`translate(${ox}px,0) scale(${s})`;
 const mid=h-TOP-FOOT,m=st.querySelector('.rk3bg.mid'),b=st.querySelector('.rk3bg.bot'),f=st.querySelector('.rk3foot'),L=$('#rkList');
 m.style.height=mid+'px';m.style.backgroundSize=mid>1398?`1080px ${2411*mid/1398}px`:'';m.style.backgroundPosition=mid>1398?`0 ${-541*mid/1398}px`:'';
 b.style.top=f.style.top=(h-FOOT)+'px';L.style.height=(mid-2)+'px'}
addEventListener('resize',()=>{if(scr.classList.contains('on'))layout()});
// ---------- player identity / progress ----------
function weekKey(d=new Date()){const t=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()));const day=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-day);
 const y0=new Date(Date.UTC(t.getUTCFullYear(),0,1));return t.getUTCFullYear()+'-W'+String(Math.ceil(((t-y0)/864e5+1)/7)).padStart(2,'0')}
function ensure(save){
 if(!save.uid)save.uid=Math.random().toString(36).slice(2,10);
 if(!save.autoName)save.autoName=TL('Oyuncu')+(parseInt(save.uid.slice(0,6),36)%9000+1000);
 if(typeof save.maxLv!=='number')save.maxLv=Math.max(1,save.level|0);
 if(typeof save.screws!=='number')save.screws=0;
 const wk=weekKey();if(save.wk!==wk){save.wk=wk;save.wscrews=0;save.wmaxLv=0;save.wendBest=0}
 if(typeof save.endBest!=='number')save.endBest=0;
 if(typeof save.wscrews!=='number')save.wscrews=0;
 return save}
const hash=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h};
// ---------- backend: lb/<uid>/hk = {lv,sc,wk,ws,wl}; name stays in lb/<uid>/name ----------
let db=null;
function getDb(){if(db)return db;try{if(window.firebase&&window.VK_FB){if(!firebase.apps.length)firebase.initializeApp(window.VK_FB);db=firebase.database()}}catch(e){}return db}
const myName=s=>s.name||s.autoName;
const clean=s=>String(s||'').replace(/[<>\n\r]/g,'').trim().slice(0,16)||'Oyuncu';
let lastSent='';
async function submit(){const hk=H(),save=hk.save;if(!save)return;ensure(save);hk.persist&&hk.persist();const d=getDb();if(!d)return;
 const data={lv:save.maxLv|0,sc:save.screws|0,wk:save.wk,ws:save.wscrews|0,wl:save.wmaxLv|0,eb:save.endBest|0,web:save.wendBest|0,es:save.endScore|0,el:save.endLv|0,t:Date.now()};
 const key=JSON.stringify([myName(save),data.lv,data.sc,data.wk,data.ws,data.eb,data.web,data.el]);if(key===lastSent)return;
 try{const r=d.ref('lb/'+save.uid);
  const cur=(await r.child('name').once('value')).val();
  if(cur!==clean(myName(save))){const ex=(await r.once('value')).val()||{};await r.update({name:clean(myName(save)),score:+ex.score||0,secs:+ex.secs||0,t:Date.now()})}
  await r.child('hk').set(data);lastSent=key}catch(e){console.warn('rank submit',e)}}
// ---------- rendering ----------
const fmt=n=>String(Math.max(0,n|0));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
let tab='all',cache=null,loading=null;
async function load(force){const d=getDb();if(!d)throw new Error('offline');
 if(cache&&!force&&Date.now()-cache.t<20000)return cache.list;
 if(!loading)loading=Promise.race([d.ref('lb').once('value'),new Promise((_,r)=>setTimeout(()=>r(new Error('timeout')),9000))]).finally(()=>{loading=null});
 const snap=await loading;const list=[];
 snap.forEach(c=>{const v=c.val();if(v&&v.hk&&v.name)list.push({uid:c.key,name:String(v.name),lv:+v.hk.lv||1,sc:+v.hk.sc||0,wk:String(v.hk.wk||''),ws:+v.hk.ws||0,wl:+v.hk.wl||0,eb:+v.hk.eb||0,el:+v.hk.el||0})});
 cache={t:Date.now(),list};return list}
function ranked(list){const save=ensure(H().save||{});const wk=weekKey();
 let L=list.filter(x=>x.uid!==save.uid);
 L.push({uid:save.uid,name:myName(save),lv:save.maxLv|0,sc:save.screws|0,wk:save.wk,ws:save.wscrews|0,wl:save.wmaxLv|0,eb:save.endBest|0,el:save.endLv|0,me:true});
 if(tab==='week')L=L.filter(x=>x.wk===wk&&(x.ws>0||x.me)).map(x=>Object.assign({},x,{score:x.ws}));
 else L=L.map(x=>Object.assign({},x,{score:x.sc}));
 L.sort((a,b)=>b.score-a.score||b.lv-a.lv||(a.me?-1:b.me?1:0));return L}
const AVW=[125,144,144,144,148];
function rowHTML(x,i){const n=i+1,av=i%5,hm=i%3;let h=`<div class="rk3row${i===0?' first':''}${x.me?' me':''}">`;
 if(i>0)h+=`<div class="rk3num${n>=1000?' xs':n>=100?' s':''}">${n}</div>`;
 h+=`<img class="rk3av" src="media/rank3/av${av}.webp" style="width:${AVW[av]}px" alt="">`;
 const nm=String(x.name),len=[...nm].length;
 h+=`<div class="rk3nm"><b class="${len>8?'s':len>5?'m':''}">${esc(nm)}</b>${x.el>0?`<small>${TL('Sonsuz Lv ')}${x.el|0}</small>`:''}</div>`;
 h+=`<img class="rk3hm" src="media/rank3/h${hm}.webp" alt="">`;
 h+=`<div class="rk3lv">Lv ${Math.max(1,x.lv|0)}</div>`;
 const sc=fmt(x.score);h+=`<div class="rk3sc${sc.length>7?' xs':sc.length>6?' s':''}">${sc}</div>`;
 return h+'</div>'}
const SHOW=100;
function render(L,msg){const box=$('#rkRows');
 box.innerHTML=L.slice(0,SHOW).map(rowHTML).join('')+(msg?`<div class="rk3msg">${msg}</div>`:'');
 const i=L.findIndex(x=>x.me),me=L[i]||{};const r=i+1;
 $('#rkMyRank').textContent='#'+r;$('#rkMyRank').className='rk3my'+(r>=1000?' xlong':r>=100?' long':'');
 $('#rkMyName').textContent=me.name||'';const ms=fmt(me.score);$('#rkMyScore').textContent=ms;$('#rkMyScore').className='rk3myscore'+(ms.length>6?' s':'')}
function tabs(){$('#rkTabAll').classList.toggle('on',tab==='all');$('#rkTabWeek').classList.toggle('on',tab==='week')}
async function refresh(force){tabs();const save=ensure(H().save||{});
 render(ranked(cache?cache.list:[]),cache?'':TL('Yükleniyor…'));
 try{const list=await load(force);const L=ranked(list);render(L,L.length<2?(tab==='week'?TL('Bu hafta henüz başka oyuncu yok'):TL('Henüz başka oyuncu yok')):'');$('#rkList').scrollTop=0}
 catch(e){render(ranked([]),TL('⚠ İnternet bağlantısı yok'))}}
function open(){ensure(H().save||{});H().persist&&H().persist();window.HKScr.show(scr);layout();refresh(false);submit().then(()=>{cache&&(cache.t=0)})}
function close(){window.HKScr.hide(scr)}
function sfx(){try{H().sfx&&H().sfx.click()}catch(e){}}
$('#rkTabAll').addEventListener('click',()=>{if(tab!=='all'){sfx();tab='all';$('#rkList').scrollTop=0;refresh(false)}});
$('#rkTabWeek').addEventListener('click',()=>{if(tab!=='week'){sfx();tab='week';$('#rkList').scrollTop=0;refresh(false)}});
$('#rkBack').addEventListener('click',()=>{try{H().sfx&&H().sfx.close()}catch(e){}close()});
$('#rkMyName').addEventListener('click',()=>{sfx();window.HKUser&&HKUser.open({onDone:()=>{lastSent='';submit().then(()=>{cache&&(cache.t=0);refresh(true)})}})});
async function taken(name){const save=ensure(H().save||{});const list=await load(false);const n=String(name).toLocaleLowerCase('tr');return list.some(x=>x.uid!==save.uid&&x.name.toLocaleLowerCase('tr')===n)}
async function names(){try{return (await load(false)).map(x=>x.name.toLocaleLowerCase('tr'))}catch(e){return []}}
window.HKRank={taken,names,open,close,submit,ensure,weekKey,isOpen:()=>scr.classList.contains('on'),layout};
})();
