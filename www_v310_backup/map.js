'use strict';
// Level map: Erol's art + node centers from map-config.js. Drag/fling to scroll, auto-scroll to current level.
(()=>{
const $=s=>document.querySelector(s);
const H=()=>window.__HK||{};
const C=window.HK_MAP,SH=1280,K=SH/C.artH,RW=Math.round(C.artW*K),PER=C.nodes.length;
const scr=$('#scrMap'),view=$('#mview'),track=$('#mtrack');
let s=1,x=0,minX=0,vx=0,raf=0,regions=0,curLv=1,onPlay=null;
const save=()=>H().save||{};
const unlocked=()=>Math.max(1,save().lv|0||1);
function nodePos(lv){const i=(lv-1)%PER,r=Math.floor((lv-1)/PER);const [nx,ny]=C.nodes[i];return [r*RW+nx*K,ny*K,r]}
function build(){curLv=unlocked();regions=Math.max(1,Math.ceil((curLv+6)/PER));
 let h='';
 for(let r=0;r<regions;r++){h+=`<div class="mreg${r?' r'+(r%3):''}" style="left:${r*RW}px;width:${RW+1}px;background-image:url(${C.bg})"></div>`;
  if(r)h+=`<div class="mregtag" style="left:${r*RW+40}px">${TL('Bölge ')}${r+1}</div>`}
 const total=regions*PER;
 for(let lv=1;lv<=total;lv++){const [px,py]=nodePos(lv);const st=lv<curLv?'done':lv===curLv?'cur':'lock';
  h+=`<button class="mnode ${st}" data-lv="${lv}" style="left:${px}px;top:${py}px">`+
   (st==='cur'?'<i class="mglow"></i>':'')+
   (st==='lock'?'<i class="mlock"><svg viewBox="0 0 40 46"><path d="M11 20v-6a9 9 0 0 1 18 0v6" fill="none" stroke="#3a2a14" stroke-width="7"/><path d="M11 20v-6a9 9 0 0 1 18 0v6" fill="none" stroke="#c9ccd2" stroke-width="3.5"/><rect x="5" y="19" width="30" height="24" rx="5" fill="#f2b51f" stroke="#3a2a14" stroke-width="3"/><circle cx="20" cy="29" r="3.6" fill="#3a2a14"/><rect x="18.5" y="30" width="3" height="7" rx="1.5" fill="#3a2a14"/></svg></i>':`<b>${lv}</b>`)+
   (st==='done'?'<i class="mcheck"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="#3fae22" stroke="#173f08" stroke-width="3.5"/><path d="M11 21l6 6 12-13" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg></i>':'')+
   `</button>`}
 const [cx,cy]=nodePos(curLv);
 h+=`<div class="mpin" style="left:${cx}px;top:${cy}px"><div class="mpin-in"><img class="mlion" src="media/map/lion_pin.webp" alt="" draggable="false"></div></div>`;
 track.innerHTML=h;track.style.width=regions*RW+'px';
 $('#mLv').textContent='Lv '+curLv;$('#mPlay').querySelector('span').textContent=TL('OYNA · Lv ')+curLv}
function layout(){const vw=innerWidth,vh=innerHeight;s=vh/SH;track.style.height=SH+'px';minX=Math.min(0,vw/s-regions*RW);clamp(true);apply()}
function clamp(hard){if(hard)x=Math.max(minX,Math.min(0,x))}
function apply(){track.style.transform=`scale(${s}) translateX(${x}px)`}
function centerOn(lv,anim){const vw=innerWidth/s;const [px]=nodePos(lv);const tx=Math.max(minX,Math.min(0,vw/2-px));
 if(!anim){x=tx;apply();return}
 const x0=x,t0=performance.now(),D=900;cancelAnimationFrame(raf);
 const step=t=>{const k=Math.min(1,(t-t0)/D),e=1-Math.pow(1-k,3);x=x0+(tx-x0)*e;apply();if(k<1)raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)}
// ---------- drag + momentum ----------
let drag=null;
view.addEventListener('pointerdown',e=>{cancelAnimationFrame(raf);drag={sx:e.clientX,x0:x,lx:e.clientX,lt:performance.now(),moved:false,id:e.pointerId};vx=0});
view.addEventListener('pointermove',e=>{if(!drag)return;const dx=(e.clientX-drag.sx)/s;if(Math.abs(e.clientX-drag.sx)>8)drag.moved=true;
 let nx=drag.x0+dx;if(nx>0)nx=nx*0.35;if(nx<minX)nx=minX+(nx-minX)*0.35;x=nx;
 const t=performance.now(),dt=Math.max(1,t-drag.lt);vx=0.8*vx+0.2*((e.clientX-drag.lx)/s)/dt*16.67;drag.lx=e.clientX;drag.lt=t;apply()});
function end(e){if(!drag)return;const d=drag;drag=null;
 if(!d.moved){const n=e.target.closest&&e.target.closest('.mnode');if(n)tapNode(+n.dataset.lv,n);vx=0}
 const fling=()=>{if(x>0){x+=(0-x)*0.18;if(Math.abs(x)<.5)x=0}else if(x<minX){x+=(minX-x)*0.18;if(Math.abs(x-minX)<.5)x=minX}else{x+=vx;vx*=0.94;if(x>0||x<minX)vx*=0.5}
  apply();if(Math.abs(vx)>0.2||x>0||x<minX)raf=requestAnimationFrame(fling)};raf=requestAnimationFrame(fling)}
view.addEventListener('pointerup',end);view.addEventListener('pointercancel',end);
view.addEventListener('wheel',e=>{x-=(e.deltaY+e.deltaX)/s;clamp(true);apply()},{passive:true});
const sfx=n=>{try{H().sfx[n]()}catch(e){}};
function tapNode(lv,el){
 if(lv>curLv){sfx('close');H().vib&&H().vib([20,30,20]);el.classList.remove('nope');void el.offsetWidth;el.classList.add('nope');H().toast&&H().toast(TL('Önce Lv {n} bölümünü geç 🔒',{n:curLv}));return}
 sfx('click');H().vib&&H().vib(18);el.classList.add('hit');setTimeout(()=>start(lv),180)}
function start(lv){if(window.HKGame){HKGame.start(lv)}else H().toast&&H().toast('Lv '+lv)}
$('#mBack').addEventListener('click',()=>{sfx('close');close()});
$('#mPlay').addEventListener('click',()=>{sfx('click');start(curLv)});
[$('#mBack'),$('#mPlay')].forEach(b=>HKScr.press(b));
addEventListener('resize',()=>{if(isOpen())layout()});
function open(o){build();try{window.HKGame&&HKGame.prefetch(curLv)}catch(e){}HKScr.show(scr);layout();const prev=(o&&o.from)||curLv;centerOn(Math.max(1,prev-(o&&o.from?0:0)),false);if(o&&o.from&&o.from!==curLv)setTimeout(()=>centerOn(curLv,true),350);else centerOn(curLv,false)}
function close(){HKScr.hide(scr);try{H().startMusic&&H().startMusic();H().refresh&&H().refresh()}catch(e){}}
const isOpen=()=>scr.classList.contains('on');
window.HKMap={open,close,isOpen,refresh(){if(isOpen()){build();layout();centerOn(curLv,true)}}};
})();
