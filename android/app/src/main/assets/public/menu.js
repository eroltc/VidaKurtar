'use strict';
(()=>{
const VERSION='3.2.0';
const $=s=>document.querySelector(s);
// ---------- save (shared with Vida Kurtar so records/settings carry over) ----------
const SKEY='vidakurtar_save_v3';
let save={};try{save=JSON.parse(localStorage.getItem(SKEY)||'{}')||{}}catch(e){save={}}
save.set=Object.assign({sound:true,music:true,vib:true,fx:true},save.set||{});
if(!Array.isArray(save.rescued))save.rescued=[];if(typeof save.best!=='number')save.best=0;
const persist=()=>{try{localStorage.setItem(SKEY,JSON.stringify(save))}catch(e){}};
const TOTAL_ANIMALS=40;
// ---------- layout (3.0 portrait): stage 1080x2411 (Erol's dikey_menu art), cover; title..Ayarlar always visible ----------
const CW=1080,CH=2411,MUST={x0:40,x1:1040,y0:150,y1:2236};
const stage=$('#stage');let LAY={s:1,ox:0,oy:0};
function layout(){const vw=window.innerWidth,vh=window.innerHeight;let s=Math.max(vw/CW,vh/CH);
 if((MUST.x1-MUST.x0)*s>vw||(MUST.y1-MUST.y0)*s>vh)s=Math.min(vw/(MUST.x1-MUST.x0),vh/(MUST.y1-MUST.y0));
 let ox=vw/2-CW/2*s,oy=vh/2-CH/2*s;if(MUST.y0*s+oy<0)oy=-MUST.y0*s;if(MUST.y1*s+oy>vh)oy=vh-MUST.y1*s;
 stage.style.transform=`translate(${ox}px,${oy}px) scale(${s})`;LAY={s,ox,oy,vw,vh}}
window.addEventListener('resize',layout);window.addEventListener('orientationchange',()=>setTimeout(layout,200));layout();
// ---------- (2.x had a video background; the 3.0 menu is Erol's still art) ----------
const vid={paused:true,pause(){},play(){return Promise.resolve()},addEventListener(){}};const playVid=()=>{};
// ---------- audio ----------
let AC=null;
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC}
// ---- music: two looping tracks (menu / game) with crossfades; one toggle (save.set.music) controls both
const TRACKS={menu:{url:(window.HK_ASSETS&&HK_ASSETS.menuMusic)||'audio/menu_music.m4a',vol:.8},game:{url:(window.HK_ASSETS&&HK_ASSETS.gameMusic)||'audio/game_music.m4a',vol:.48}};
let want='menu',cur=null,ducked=false;   // cur={name,src,gain}
function loadTrack(n){const t=TRACKS[n];if(t.p)return t.p;t.p=fetch(t.url).then(r=>r.arrayBuffer()).then(b=>new Promise((res,rej)=>ac().decodeAudioData(b,res,rej))).then(buf=>{t.buf=buf;return buf}).catch(e=>{t.p=null;console.warn('music',e)});return t.p}
function loopPts(b){if(b._lp)return b._lp;const d=b.getChannelData(0),n=d.length,sr=b.sampleRate;let i=0,j=n-1;const lim=Math.min(n,sr*.2|0);while(i<lim&&Math.abs(d[i])<1e-4)i++;while(j>n-lim&&Math.abs(d[j])<1e-4)j--;if(i>=lim)i=0;b._lp=[i/sr,(j+1)/sr];return b._lp}
function fadeOut(c,dur=.7){if(!c)return;try{const a=ac(),g=c.gain;g.gain.cancelScheduledValues(a.currentTime);g.gain.setValueAtTime(g.gain.value,a.currentTime);g.gain.linearRampToValueAtTime(0,a.currentTime+dur);setTimeout(()=>{try{c.src.stop()}catch(e){}try{g.disconnect()}catch(e){}},dur*1000+80)}catch(e){}}
const lvl=n=>TRACKS[n].vol*(ducked?.18:1);
async function playTrack(n){want=n;if(!save.set.music)return;if(cur&&cur.name===n)return;const a=ac();if(!a)return;
 const old=cur;cur={name:n,pending:true};fadeOut(old);
 const buf=await loadTrack(n);if(!buf||!cur||cur.name!==n||!cur.pending||!save.set.music)return;
 const g=a.createGain();g.gain.setValueAtTime(0,a.currentTime);g.gain.linearRampToValueAtTime(lvl(n),a.currentTime+1.0);g.connect(a.destination);
 const src=a.createBufferSource();src.buffer=buf;src.loop=true;const[ls,le]=loopPts(buf);src.loopStart=ls;src.loopEnd=le;src.connect(g);src.start();cur={name:n,src,gain:g}}
function stopTrack(){const c=cur;cur=null;if(c&&c.src)fadeOut(c)}
function duck(on){ducked=!!on;if(cur&&cur.gain){const a=ac();const g=cur.gain.gain;g.cancelScheduledValues(a.currentTime);g.setValueAtTime(g.value,a.currentTime);g.linearRampToValueAtTime(lvl(cur.name),a.currentTime+.35)}}
const startMusic=()=>{ducked=false;return playTrack('menu')};   // menu (also called when leaving the game)
const stopMusic=()=>stopTrack();
const gameMusic=()=>{ducked=false;return playTrack('game')};
function tone(f,d,type='sine',v=.18,t0=0,f2){const a=ac();if(!a||!save.set.sound)return;const t=a.currentTime+t0,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d+.02)}
const SFX={click(){tone(520,.08,'triangle',.2,0,880);tone(1040,.06,'sine',.08,.03)},open(){tone(392,.12,'triangle',.16);tone(587,.14,'triangle',.14,.07);tone(784,.18,'triangle',.12,.14)},close(){tone(600,.1,'triangle',.14,0,360)}};
const vib=p=>{if(!save.set.vib)return;try{const H=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.Haptics;if(H){const ms=Array.isArray(p)?(p[0]||20):(p||20);if(H.vibrate)H.vibrate({duration:Math.max(1,ms|0)});return}}catch(e){}try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
// autoplay music: WebView allows it without gesture; otherwise first touch starts it
startMusic();
const unlock=()=>{ac();playTrack(want)};
['pointerdown','touchstart','keydown'].forEach(ev=>window.addEventListener(ev,unlock,{passive:true}));
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(AC)AC.suspend();vid.pause()}else{if(AC)AC.resume();playVid()}});
// ---------- live values ----------
function refresh(){
 $('#rekor').textContent='Lv '+Math.max(1,(save.lv|0)||1);$('#endBest').textContent=TL('Rekor: Lv ')+(save.endLv|0);$('#endBest').classList.toggle('hidden',!(save.endLv>0));
 const n=Math.min(TOTAL_ANIMALS,save.rescued.length)+'/'+TOTAL_ANIMALS;$('#galBig').textContent=n;
}
refresh();
window.addEventListener('storage',()=>{try{save=Object.assign(save,JSON.parse(localStorage.getItem(SKEY)||'{}'))}catch(e){}refresh()});
// ---------- toast ----------
let tT=0;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tT);tT=setTimeout(()=>t.classList.remove('on'),1800)}
// ---------- panels ----------
const panels=['pPlay','pGal','pSet','pExit'];
function open(id){panels.forEach(p=>$('#'+p).classList.toggle('hidden',p!==id));SFX.open()}
function closeAll(){panels.forEach(p=>$('#'+p).classList.add('hidden'))}
document.querySelectorAll('.close').forEach(b=>b.addEventListener('click',()=>{SFX.close();closeAll()}));
document.querySelectorAll('.ov').forEach(o=>o.addEventListener('click',e=>{if(e.target===o&&o.id!=='upd'){SFX.close();closeAll()}}));
// hot zones with press glow
function hot(id,fn){const b=$(id);
 b.addEventListener('pointerdown',()=>{b.classList.add('press')});
 ['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>setTimeout(()=>b.classList.remove('press'),120)));
 b.addEventListener('click',()=>{ac();SFX.click();vib(18);if(b.classList.contains('mb3')){b.classList.remove('press','bounce');void b.offsetWidth;b.classList.add('bounce');setTimeout(fn,150)}else fn()})}
hot('#bPlay',()=>{closeAll();SFX.open();vid.pause();window.HKMap&&HKMap.open()});
(()=>{const A=window.HK_ASSETS||{};if(A.musicBtn)document.documentElement.style.setProperty('--musimg',`url(${A.musicBtn})`)})();
hot('#bEndless',()=>{closeAll();SFX.open();vid.pause();window.HKGame&&HKGame.startEndless()});
hot('#bRank',()=>{closeAll();SFX.open();window.HKRank&&HKRank.open()});
hot('#bGal',()=>{if(window.HKDuel)HKDuel.openOnline()});
hot('#bSet',()=>{$('#sMusic').checked=save.set.music;$('#sSound').checked=save.set.sound;$('#sVib').checked=save.set.vib;open('pSet')});
// settings
$('#verTxt').textContent=TL('Hayvanları Kurtar v')+VERSION+(save.name?' • '+save.name:'');
function setMusic(on){save.set.music=!!on;persist();$('#sMusic').checked=save.set.music;$('#bMusic').classList.toggle('off',!save.set.music);$('#bMusic').setAttribute('aria-pressed',save.set.music);if(save.set.music)playTrack(want);else stopTrack()}
$('#sMusic').addEventListener('change',e=>setMusic(e.target.checked));
$('#bMusic').classList.toggle('off',!save.set.music);
$('#bMusic').addEventListener('click',e=>{e.stopPropagation();SFX.click();vib(10);setMusic(!save.set.music);const mb=$('#bMusic');mb.classList.remove('bounce');void mb.offsetWidth;mb.classList.add('bounce');toast(save.set.music?TL('Müzik açık 🎵'):TL('Müzik kapalı'))});
$('#sSound').addEventListener('change',e=>{save.set.sound=e.target.checked;persist();SFX.click()});
$('#sVib').addEventListener('change',e=>{save.set.vib=e.target.checked;persist();vib(40)});
// 3.0.7 language switch (Türkçe / English) — saved, then the UI reloads in the chosen language
document.querySelectorAll('.s3lang .s3lb').forEach(b=>{b.classList.toggle('on',b.dataset.l===HKI18N.lang);b.setAttribute('aria-pressed',b.dataset.l===HKI18N.lang);
 b.addEventListener('click',()=>{if(b.dataset.l===HKI18N.lang)return;SFX.click();vib(15);document.querySelectorAll('.s3lang .s3lb').forEach(x=>x.classList.toggle('on',x===b));persist();setTimeout(()=>HKI18N.set(b.dataset.l),180)})});
// Android back button closes panels

try{const App=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.App;if(App)App.addListener('backButton',()=>{if(window.HKUpdate&&HKUpdate.isOpen())return HKUpdate.back();if(window.HKGame&&HKGame.isOpen())return HKGame.back();if(window.HKRank&&HKRank.isOpen())return HKRank.close();if(window.HKUser&&HKUser.isOpen())return HKUser.close();if(window.HKMap&&HKMap.isOpen())return HKMap.close();if(window.HKDaily&&HKDaily.isOpen())return HKDaily.close();if(window.HKProfile&&HKProfile.isOpen())return HKProfile.close();if(window.HKCloud&&HKCloud.isOpen())return HKCloud.close();if(window.HKDuel&&HKDuel.isWatching&&HKDuel.isWatching())return HKDuel.stopWatch();if(window.HKDuel&&HKDuel.isOnlineOpen())return HKDuel.closeOnline();const any=panels.some(p=>!$('#'+p).classList.contains('hidden'));if(any){SFX.close();closeAll()}else open('pExit')})}catch(e){}
$('#exitYes').addEventListener('click',()=>{SFX.click();try{const A=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.App;A&&A.exitApp()}catch(e){}closeAll()});
// ---- 3.0.6 TABLET menu: Erol's tablet art, only when the screen is wide (h/w<1.75) and the art file exists; phones untouched ----
const TABM=(()=>{const A=window.HK_ASSETS||{};const src=HKI18N.asset(A.menuTablet||'media/menu_tablet.webp');
 // tap zones as fractions of the art [x0,y0,x1,y1]; target = the phone button whose action it runs
 const Z=A.menuTabletZones||[['#bEndless',.335,.617,.720,.670,'#endBest'],['#bPlay',.330,.672,.726,.730,'#rekor'],['#bRank',.350,.735,.705,.785,null],['#bGal',.322,.796,.734,.854,'#galCount'],['#bSet',.338,.861,.720,.915,null]];
 const LION=A.menuTabletLion||[.735,.400,.980,.650];
 const isTab=()=>innerWidth>=500&&innerHeight/innerWidth<1.75;
 let ok=false,iw=0,ih=0,root=null,st=null,tried=false,on=false;const badges=[];
 function build(){root=document.createElement('div');root.id='tmenu';root.innerHTML='<div class="tblur"></div><div class="tstage"></div>';
  root.querySelector('.tblur').style.backgroundImage=`url(${src})`;st=root.querySelector('.tstage');st.style.width=iw+'px';st.style.height=ih+'px';st.style.backgroundImage=`url(${src})`;st.style.setProperty('--tbs',(iw/1080).toFixed(3));
  Z.forEach(([sel,x0,y0,x1,y1,bsel])=>{const b=document.createElement('button');b.className='tz';const tgt=$(sel);b.setAttribute('aria-label',tgt?tgt.getAttribute('aria-label')||'':'');
   const L=x0*iw,T=y0*ih,W=(x1-x0)*iw,H=(y1-y0)*ih;Object.assign(b.style,{left:L+'px',top:T+'px',width:W+'px',height:H+'px',backgroundImage:`url(${src})`,backgroundSize:`${iw}px ${ih}px`,backgroundPosition:`${-L}px ${-T}px`});
   if(bsel){const bb=document.createElement('span');bb.className='bbadge3 tbadge';b.appendChild(bb);badges.push([bb,bsel])}
   b.addEventListener('pointerdown',()=>b.classList.add('press'));['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>setTimeout(()=>b.classList.remove('press'),120)));
   b.addEventListener('click',()=>{b.classList.remove('press','bounce');void b.offsetWidth;b.classList.add('bounce');const t=$(sel);t&&t.click()});st.appendChild(b)});
  const l=document.createElement('button');l.className='tlion';l.setAttribute('aria-hidden','true');l.tabIndex=-1;
  Object.assign(l.style,{left:LION[0]*iw+'px',top:LION[1]*ih+'px',width:(LION[2]-LION[0])*iw+'px',height:(LION[3]-LION[1])*ih+'px'});
  l.addEventListener('click',()=>{const b=$('#bLion');b&&b.click()});st.appendChild(l);
  document.body.insertBefore(root,document.getElementById('bMusic'));sync()}
 function sync(){for(const[bb,sel]of badges){const o=$(sel);if(!o)continue;bb.textContent=o.textContent;bb.classList.toggle('hidden',o.classList.contains('hidden'))}}
 function fit(){if(!ok)return;const want=isTab();if(want!==on){on=want;document.body.classList.toggle('tabmenu',on)}if(!on)return;
  const vw=innerWidth,vh=innerHeight;const s=Math.min(vh/ih,vw/iw);const ox=(vw-iw*s)/2,oy=(vh-ih*s)/2;st.style.transform=`translate(${ox}px,${oy}px) scale(${s})`;
  document.documentElement.style.setProperty('--tabgap',Math.max(0,ox)+'px')}
 function load(){if(tried||!isTab())return Promise.resolve();tried=true;
  return new Promise(res=>{const im=new Image();im.onload=()=>{iw=im.naturalWidth;ih=im.naturalHeight;if(iw&&ih){ok=true;try{build();fit()}catch(e){console.warn('tabmenu',e)}}res()};im.onerror=()=>res();im.src=src})}
 addEventListener('resize',()=>{if(!tried&&isTab())load();else fit()});
 return{load,fit,sync,get on(){return on}}})();
{const _r=refresh;refresh=function(){_r();try{TABM.sync()}catch(e){}}}
// ---- 3.0.5 boot cover: reveal menu only when layout + fonts + critical art are ready (kills the 'ha' flash / jump) ----
(function(){const boot=document.getElementById('boot');if(!boot)return;
 const imgs=['media/menu3_bg.webp','media/mb_sonsuz.webp','media/mb_macera.webp','media/mb_sirala.webp','media/mb_online.webp','media/mb_ayar.webp'].map(HKI18N.asset);
 const load=src=>new Promise(res=>{const im=new Image();im.onload=im.onerror=()=>res();im.src=src;if(im.complete)res()});
 const fonts=(document.fonts&&document.fonts.ready)?document.fonts.ready:Promise.resolve();
 let done=false;const reveal=()=>{if(done)return;done=true;try{layout()}catch(e){}
  requestAnimationFrame(()=>requestAnimationFrame(()=>{boot.classList.add('gone');setTimeout(()=>{boot.parentNode&&boot.parentNode.removeChild(boot)},700)}))};
 Promise.all([fonts,Promise.all(imgs.map(load)),TABM.load()]).then(reveal);
 setTimeout(reveal,4000);})();
window.__HK={get save(){return save},persist,refresh:()=>refresh(),tab:TABM,layout,open,closeAll,toast,sfx:SFX,tone,vib,ac,startMusic,stopMusic,gameMusic,duck,setMusic:on=>setMusic(on),get musicOn(){return !!save.set.music},get track(){return want}};
})();
// 3.5.2: freeze the menu's decorative animations whenever the menu is covered or the app is in the background (no work behind other screens)
(()=>{const B=document.body;let q=0;const upd=()=>{q=0;const hid=document.hidden||B.classList.contains('ingame')||!!document.querySelector('.scr.on,.ov.on:not(.dov)');B.classList.toggle('mpause',hid)};
 const later=()=>{if(!q)q=setTimeout(upd,40)};const S=window.HKScr;if(S){const sh=S.show,hd=S.hide;S.show=function(){const r=sh.apply(this,arguments);later();return r};S.hide=function(el,cb){return hd.call(this,el,()=>{upd();cb&&cb()})}}
 document.addEventListener('visibilitychange',upd);new MutationObserver(later).observe(B,{attributes:true,attributeFilter:['class']});upd()})();
