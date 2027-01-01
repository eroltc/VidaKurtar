'use strict';
// Hayvanları Kurtar — in-game screen: plates + screws + tube, pendulum physics, juicy FX. Stage = 2272x1280 (ref 1920x1080 at +176,+160)
(()=>{
if(!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r){r=Math.min(r,w/2,h/2);this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath()};
const $=s=>document.querySelector(s);const H=()=>window.__HK||{};const LV=window.HKLevel;
const CW=2272,CH=1280,SR=LV.SR,TR=30,G=2400;
const scr=$('#scrGame'),st=$('#gstage'),ui=$('#gui'),cv=$('#gcv'),cvS=$('#gcvS'),cvD=$('#gcvD'),cvA=$('#gcvA'),dctx=cv.getContext('2d'),sctx=cvS.getContext('2d'),mctx=cvD.getContext('2d'),actx=cvA.getContext('2d'),cvT=$('#gcvT'),tctx=cvT.getContext('2d');let ctx=dctx;const TBW=304,TBH=326;const TB={x0:1000,y0:880,x1:1304,y1:1206};
const TUBE={x:1152,bot:1178,top:932};const slotY=i=>TUBE.bot-5-TR-i*(2*TR+1);
const PIPE_L={x0:700,x1:1012,top:916},PIPE_R={x0:1292,x1:1612,top:928};
// per-mode stage geometry (level board vs. endless 'big board' layout from Erol's sonsuz_ref)
const GEO={level:{tb:[1000,880],pl:[700,1012,916],pr:[1292,1612,928],fit:[1136,690,{x0:640,x1:1630,y0:150,y1:1206}]},
 endless:{tb:[1005,720],pl:[690,1017,782],pr:[1297,1600,790],fit:[1136,512,{x0:430,x1:1845,y0:0,y1:1040}]}};
let geoMode='';function applyGeo(m){if(geoMode===m)return;geoMode=m;const G0=GEO[m];
 TB.x0=G0.tb[0];TB.y0=G0.tb[1];TB.x1=TB.x0+TBW;TB.y1=TB.y0+TBH;TUBE.x=TB.x0+152;TUBE.top=TB.y0+52;TUBE.bot=TB.y0+298;
 PIPE_L.x0=G0.pl[0];PIPE_L.x1=G0.pl[1];PIPE_L.top=G0.pl[2];PIPE_R.x0=G0.pr[0];PIPE_R.x1=G0.pr[1];PIPE_R.top=G0.pr[2];
 st.style.backgroundImage=m==='endless'?'url(media/game/endless_bg.jpg)':'url(media/game/game_bg.jpg)';TS.c=null;if(isOpen())layout();tDirty=true}
// 8 maximally distinct screw colours (no teal/cyan; white gets a dark outline)
const COLORS={red:'#E64037',blue:'#1E63E9',green:'#44D488',yellow:'#FFD21F',brown:'#6B3A1A',pink:'#FF70BC',white:'#F2F2F2',black:'#1A1A1E',candy:'#E64037',hazard:'#FFD21F',polka:'#1E63E9',checker:'#44D488'};
// two-tone patterned heads: every one has a white badge with its own dark symbol, so it can never be mistaken for the solid colour
const PATTERN={candy:{b:'#FFFFFF',k:'stripe'},hazard:{b:'#16161A',k:'stripe'},polka:{b:'#FFFFFF',k:'dots'},checker:{b:'#16161A',k:'check'}};
// each colour also carries its own head symbol so colours can never be confused
const ENDLESS_TYPES=['red','blue','green','yellow','brown','pink','white','black','candy','hazard','polka','checker'];
const SYMBOL={red:'cross',blue:'circle',green:'tri',yellow:'star',brown:'square',pink:'heart',white:'dot',black:'diamond',candy:'arrow',hazard:'bolt',polka:'clover',checker:'hex'};
const img=src=>{const i=new Image();i.src=src;return i};
const IM={};
// ---- cartoon tube (hand-drawn look: thick black outlines, bold colours, wobbly lines) pre-rendered once per res
const TS={c:null,gl:null,r:0,k:''};
function wobPath(g,pts,close,seed){let s=seed||1;const rn=()=>{s=(s*16807)%2147483647;return (s/2147483647-.5)*2.2};g.beginPath();pts.forEach(([x,y],i)=>{const X=x+rn(),Y=y+rn();i?g.lineTo(X,Y):g.moveTo(X,Y)});if(close)g.closePath()}
function rr(x,y,w,h,r){const p=[];const seg=6;const arc=(cx,cy,a0)=>{for(let i=0;i<=seg;i++){const a=a0+i/seg*Math.PI/2;p.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r])}};
 arc(x+w-r,y+r,-Math.PI/2);arc(x+w-r,y+h-r,0);arc(x+r,y+h-r,Math.PI/2);arc(x+r,y+r,Math.PI);return p}
function bolt(g,x,y,r){g.fillStyle='#2a2a2e';g.beginPath();g.arc(x+1.5,y+2.5,r+1,0,7);g.fill();g.fillStyle='#cfd5de';g.beginPath();g.arc(x,y,r,0,7);g.fill();g.lineWidth=3.5;g.strokeStyle='#111';g.stroke();
 g.fillStyle='#8f97a3';g.beginPath();g.arc(x+r*.18,y+r*.22,r*.62,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.ellipse(x-r*.35,y-r*.38,r*.32,r*.2,-.6,0,7);g.fill();
 g.strokeStyle='#222';g.lineWidth=3;g.beginPath();g.moveTo(x-r*.55,y+r*.2);g.lineTo(x+r*.55,y-r*.2);g.stroke()}
function tubeSprites(){const key=geoMode+'|'+res;if(TS.c&&TS.k===key)return TS;TS.k=key;const R=Math.max(1,res);
 const mk=f=>{const c=document.createElement('canvas');c.width=Math.ceil(TBW*R);c.height=Math.ceil(TBH*R);const g=c.getContext('2d');g.scale(R,R);g.lineJoin='round';g.lineCap='round';f(g);return c};
 const py=PIPE_L.top-TB.y0;   // where the pipes meet the tube (local y)
 TS.c=mk(g=>{const K='#141014',OL=6;
  // pipe collars (connect pipes cleanly)
  for(const x of[2,250]){wobPath(g,rr(x,py-8,52,92,14),true,x+7);g.fillStyle='#7d8794';g.fill();g.lineWidth=OL;g.strokeStyle=K;g.stroke();
   g.fillStyle='rgba(255,255,255,.45)';g.fillRect(x+8,py,36,8);bolt(g,x+26,py+16,7);bolt(g,x+26,py+66,7)}
  // glass interior (dark so every colour pops)
  const gx=104,gw=96,gy=46,gh=256;const gr=g.createLinearGradient(gx,0,gx+gw,0);gr.addColorStop(0,'#123047');gr.addColorStop(.5,'#2b5f80');gr.addColorStop(1,'#10283c');
  wobPath(g,rr(gx,gy,gw,gh,20),true,11);g.fillStyle=gr;g.fill();
  // wooden posts
  for(const [x,sd] of[[30,3],[200,5]]){wobPath(g,rr(x,40,74,262,16),true,sd);const wg=g.createLinearGradient(x,0,x+74,0);wg.addColorStop(0,'#E89a3c');wg.addColorStop(.55,'#D2782A');wg.addColorStop(1,'#A95A1D');g.fillStyle=wg;g.fill();
   g.strokeStyle='rgba(110,52,14,.75)';g.lineWidth=3;for(let i=0;i<4;i++){g.beginPath();const xx=x+14+i*15;g.moveTo(xx,52);g.bezierCurveTo(xx+6,120,xx-6,200,xx+3,292);g.stroke()}
   g.fillStyle='rgba(255,230,170,.5)';g.fillRect(x+9,52,7,236);
   wobPath(g,rr(x,40,74,262,16),true,sd);g.lineWidth=OL;g.strokeStyle=K;g.stroke();
   // golden bands + big bolts
   for(const by of[70,170,262]){wobPath(g,rr(x-4,by-14,82,28,8),true,by+x);g.fillStyle='#F6C22E';g.fill();g.lineWidth=4.5;g.strokeStyle=K;g.stroke();g.fillStyle='rgba(255,255,255,.55)';g.fillRect(x+2,by-10,70,5);bolt(g,x+37,by,10)}}
  wobPath(g,rr(gx,gy,gw,gh,20),true,11);g.lineWidth=OL;g.strokeStyle=K;g.stroke();
  // funnel
  const fp=[[14,4],[290,4],[290,20],[206,54],[98,54],[14,20]];wobPath(g,fp,true,21);const fg=g.createLinearGradient(0,0,0,56);fg.addColorStop(0,'#FF5A3C');fg.addColorStop(1,'#C7261A');g.fillStyle=fg;g.fill();g.lineWidth=OL;g.strokeStyle=K;g.stroke();
  wobPath(g,rr(8,-2,288,22,10),true,23);g.fillStyle='#FFD23A';g.fill();g.lineWidth=5;g.strokeStyle=K;g.stroke();g.fillStyle='rgba(255,255,255,.7)';g.fillRect(22,2,150,5);
  g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.moveTo(40,24);g.lineTo(120,24);g.lineTo(112,34);g.lineTo(58,34);g.fill();
  // base cap
  wobPath(g,rr(14,292,276,32,13),true,31);const bg=g.createLinearGradient(0,292,0,324);bg.addColorStop(0,'#FFD23A');bg.addColorStop(1,'#D99A12');g.fillStyle=bg;g.fill();g.lineWidth=OL;g.strokeStyle=K;g.stroke();
  g.fillStyle='rgba(255,255,255,.6)';g.fillRect(26,297,250,5);for(const bx of[40,108,196,264])bolt(g,bx,309,7)});
 // glass gloss drawn over the screws
 TS.gl=mk(g=>{g.globalAlpha=.55;g.fillStyle='#fff';g.beginPath();g.moveTo(114,64);g.quadraticCurveTo(108,170,116,288);g.lineTo(126,288);g.quadraticCurveTo(118,170,126,64);g.closePath();g.fill();
  g.globalAlpha=.8;g.beginPath();g.ellipse(124,60,7,4,0,0,7);g.fill();g.globalAlpha=.25;g.fillRect(184,70,6,200);g.globalAlpha=1});
 return TS}
// ---------------- state ----------------
let mode='level',E=null,L=null,lvNo=1,plates=[],screws=[],tube=[],vt=[],flights=[],parts=[],alive=new Set(),busy=false,over=false,won=false,paused=true,
 boosters={clear:5,shuf:5},pending=[],tapSeq=0,landSeq=0,removed=0,progShown=0,hintT=0,hintOn=false,lastTap=0,winT=-1,res=1,fit={s:1,ox:0,oy:0},dpr=1,time=0;
const sprites={screw:{},plate:new Map()};
// ---------------- utils ----------------
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));const lerp=(a,b,t)=>a+(b-a)*t;const ease=t=>1-Math.pow(1-t,3);const rot=LV.rot;
function shade(hex,k){let n=parseInt(hex.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;const f=k<0?0:255,t=Math.abs(k);r=Math.round(r+(f-r)*t);g=Math.round(g+(f-g)*t);b=Math.round(b+(f-b)*t);return`rgb(${r},${g},${b})`}
const save=()=>H().save||{};const persist=()=>H().persist&&H().persist();
// ---------------- audio ----------------
function ac(){try{return H().ac&&H().ac()}catch(e){return null}}
const sndOn=()=>save().set?save().set.sound!==false:true;
let OUT=null;const noiseBufs={};
function noise(a){const k=a.sampleRate;if(!noiseBufs[k]){const nb=a.createBuffer(1,a.sampleRate*1.5|0,a.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;noiseBufs[k]=nb}return noiseBufs[k]}
function nz(dur,f0,f1,v,t0=0,q=1.2,type='bandpass'){const a=OUT||ac();if(!a)return;const t=(OUT?0:a.currentTime)+t0,s=a.createBufferSource(),fl=a.createBiquadFilter(),g=a.createGain();s.buffer=noise(a);fl.type=type;fl.Q.value=q;fl.frequency.setValueAtTime(f0,t);fl.frequency.exponentialRampToValueAtTime(Math.max(40,f1),t+dur);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(fl).connect(g).connect(a.destination);s.start(t,Math.random());s.stop(t+dur+.02)}
function tn(f,d,type='sine',v=.18,t0=0,f2){const a=OUT||ac();if(!a)return;const t=(OUT?0:a.currentTime)+t0,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d+.02)}
const SYN={
 unscrew(){for(let i=0;i<5;i++){nz(.035,2600+i*260,1800,.16,i*.045,6);tn(900+i*90,.03,'square',.03,i*.045)}},
 hop(){tn(520,.08,'triangle',.08,0,880)},
 clink(k=1){tn(1650*k,.12,'triangle',.11);tn(2480*k,.09,'sine',.06,.01);nz(.05,5000,3000,.08,0,3)},
 roll(d=.5){nz(d,700,500,.07,0,2.5,'bandpass')},
 drop(i){tn(980-i*90,.14,'triangle',.12);tn(1960-i*160,.08,'sine',.05,.012);nz(.06,3200,1400,.09,0,4)},
 clear(){nz(.32,1800,300,.22,0,.8,'lowpass');[784,988,1175,1568].forEach((f,i)=>tn(f,.16,'sine',.1,.05+i*.055))},
 plate(){nz(.28,900,180,.16,0,1.4,'lowpass');tn(180,.2,'triangle',.08,0,90)},
 swing(){nz(.18,420,260,.06,0,2)},
 win(){[523,659,784,1047,1319].forEach((f,i)=>{tn(f,.32,'triangle',.13,i*.11);tn(f*2,.22,'sine',.04,i*.11)});nz(.6,6000,2500,.05,.5,1)},
 lose(){[392,349,311,262].forEach((f,i)=>tn(f,.3,'sawtooth',.06,i*.16,f*.97));nz(.35,500,120,.12,0,.9,'lowpass')},
 boost(){[660,880,1320].forEach((f,i)=>tn(f,.14,'sine',.1,i*.06));nz(.3,3000,8000,.06,0,1)},
 pop(i=0){const f=420*Math.pow(1.17,i);tn(f,.13,'sine',.13,0,f*2.1);tn(f*1.5,.09,'triangle',.05,.04,f*2.6);nz(.07,2400,900,.05,0,2)},
 cheer(){[784,988,1175,1568,1976].forEach((f,i)=>tn(f,.2,'triangle',.07,i*.06));nz(.9,5000,9000,.035,.1,.8,'highpass')},
 shuffle(){for(let i=0;i<8;i++)tn(500+Math.random()*900,.06,'triangle',.06,i*.04);nz(.4,1500,4000,.06,0,1.5)},
 nope(){tn(220,.12,'square',.05,0,180)},
};
const SFXBUF={},SFXQ=new Set();let sfxBusy=false;
const qArg=(k,x)=>k==='roll'?Math.round(Math.min(1.3,Math.max(.15,x||.5))*10)/10:k==='clink'?(x||1):k==='drop'||k==='pop'?(x|0):0;
function renderSfx(key){if(SFXBUF[key]||SFXQ.has(key))return;SFXQ.add(key);pumpSfx()}
function pumpSfx(){if(sfxBusy||!SFXQ.size)return;const a=ac();if(!a||typeof OfflineAudioContext==='undefined'){SFXQ.clear();return}
 const key=SFXQ.values().next().value;SFXQ.delete(key);const[k,arg]=key.split(':');sfxBusy=true;
 try{const oc=new OfflineAudioContext(1,Math.ceil(a.sampleRate*(k==='roll'?+arg+.25:1.3)),a.sampleRate);OUT=oc;SYN[k](k==='shuffle'?undefined:+arg);OUT=null;
  oc.startRendering().then(buf=>{SFXBUF[key]=buf;sfxBusy=false;setTimeout(pumpSfx,30)}).catch(()=>{sfxBusy=false;setTimeout(pumpSfx,30)})}catch(e){OUT=null;sfxBusy=false}}
function playSfx(k,x){if(!sndOn())return;const key=k+':'+qArg(k,x);const buf=SFXBUF[key];const a=ac();if(!a)return;
 if(buf){const s=a.createBufferSource();s.buffer=buf;s.connect(a.destination);s.start();return}
 try{SYN[k](x)}catch(e){}renderSfx(key)}
const SFX={click(){try{H().sfx.click()}catch(e){}}};
for(const k in SYN)SFX[k]=x=>playSfx(k,x);
function prewarmSfx(){['unscrew','hop','clink:0.9','drop:0','drop:1','drop:2','drop:3','clear','plate','swing','nope','roll:0.3','roll:0.4','roll:0.5','roll:0.6','win','pop:0','pop:1','pop:2','pop:3','pop:4','cheer','boost','lose'].forEach(x=>renderSfx(x.includes(':')?x:x+':0'))}
const vib=p=>{try{H().vib&&H().vib(p)}catch(e){}};
// ---------------- sprites ----------------
function screwSprite(color){const key=color+'@'+res;if(sprites.screw[key])return sprites.screw[key];
 const R=SR,pad=10,sz=Math.ceil((R+pad)*2*res),c=document.createElement('canvas');c.width=c.height=sz;const g=c.getContext('2d');g.scale(res,res);g.translate(R+pad,R+pad);
 const base=COLORS[color]||'#888';
 g.save();g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=6;g.shadowOffsetY=3.5;g.shadowOffsetX=1.5;g.beginPath();g.arc(0,0,R,0,7);g.fillStyle=shade(base,-.55);g.fill();g.restore();
 const wh=color==='white';
 let gr=g.createRadialGradient(-R*.3,-R*.38,R*.1,0,0,R);gr.addColorStop(0,shade(base,wh?0:.28));gr.addColorStop(.6,base);gr.addColorStop(1,shade(base,wh?-.22:-.28));
 g.beginPath();g.arc(0,0,R-3,0,7);g.fillStyle=gr;g.fill();
 // rim ring
 g.lineWidth=3.2;g.strokeStyle=shade(base,wh?-.38:-.42);g.beginPath();g.arc(0,0,R-4.2,0,7);g.stroke();
 g.lineWidth=1.6;g.strokeStyle=shade(base,wh?0:.4);g.beginPath();g.arc(0,0,R-6.4,Math.PI*1.08,Math.PI*1.7);g.stroke();
 // per-colour symbol (light on dark heads, dark on light heads), embossed
 const light=color==='white'||color==='yellow';const ink=light?'#2a2118':'#ffffff',edge=light?'rgba(255,255,255,.55)':'rgba(0,0,0,.55)';
 const sym=(dx,dy,fill,stroke,ks)=>{g.save();g.translate(dx,dy);g.fillStyle=fill;g.strokeStyle=stroke;g.lineWidth=2.4;g.lineJoin='round';g.beginPath();const k=R*.5*(ks||1);
  switch(SYMBOL[color]){
   case'cross':{const w=k*.36;g.moveTo(-w,-k);g.lineTo(w,-k);g.lineTo(w,-w);g.lineTo(k,-w);g.lineTo(k,w);g.lineTo(w,w);g.lineTo(w,k);g.lineTo(-w,k);g.lineTo(-w,w);g.lineTo(-k,w);g.lineTo(-k,-w);g.lineTo(-w,-w);g.closePath();break}
   case'circle':g.arc(0,0,k*.8,0,7);g.moveTo(k*.38,0);g.arc(0,0,k*.38,0,7,true);break;
   case'tri':g.moveTo(0,-k*.95);g.lineTo(k*.95,k*.72);g.lineTo(-k*.95,k*.72);g.closePath();break;
   case'star':for(let i=0;i<10;i++){const r=i%2?k*.45:k*1.0,a=-Math.PI/2+i*Math.PI/5;i?g.lineTo(Math.cos(a)*r,Math.sin(a)*r):g.moveTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();break;
   case'square':g.roundRect(-k*.72,-k*.72,k*1.44,k*1.44,k*.2);break;
   case'heart':g.moveTo(0,k*.9);g.bezierCurveTo(-k*1.25,0,-k*.75,-k*1.05,0,-k*.42);g.bezierCurveTo(k*.75,-k*1.05,k*1.25,0,0,k*.9);g.closePath();break;
   case'dot':g.arc(0,0,k*.5,0,7);break;
   case'diamond':g.moveTo(0,-k);g.lineTo(k*.75,0);g.lineTo(0,k);g.lineTo(-k*.75,0);g.closePath();break;
   case'arrow':g.moveTo(0,-k);g.lineTo(k*.9,0);g.lineTo(k*.36,0);g.lineTo(k*.36,k*.9);g.lineTo(-k*.36,k*.9);g.lineTo(-k*.36,0);g.lineTo(-k*.9,0);g.closePath();break;
   case'bolt':g.moveTo(k*.25,-k);g.lineTo(-k*.62,k*.12);g.lineTo(-k*.05,k*.12);g.lineTo(-k*.3,k);g.lineTo(k*.65,-k*.18);g.lineTo(k*.06,-k*.18);g.closePath();break;
   case'clover':for(const a of[-Math.PI/2,Math.PI/6,Math.PI*5/6]){g.moveTo(Math.cos(a)*k*.48+k*.4,Math.sin(a)*k*.48);g.arc(Math.cos(a)*k*.48,Math.sin(a)*k*.48,k*.4,0,7)}g.moveTo(0,0);g.rect(-k*.1,0,k*.2,k);break;
   case'hex':for(let i=0;i<6;i++){const a=i*Math.PI/3;i?g.lineTo(Math.cos(a)*k*.9,Math.sin(a)*k*.9):g.moveTo(Math.cos(a)*k*.9,Math.sin(a)*k*.9)}g.closePath();break}
  if(stroke)g.stroke();g.fill('evenodd');g.restore()};
 const PT=PATTERN[color];
 if(PT){g.save();g.beginPath();g.arc(0,0,R-3,0,7);g.clip();g.fillStyle=PT.b;
  if(PT.k==='stripe'){g.rotate(-Math.PI/4);const w=R*.4;for(let x=-R*1.6;x<R*1.6;x+=w*2){g.fillRect(x,-R*1.5,w,R*3)}}
  else if(PT.k==='dots'){for(let i=0;i<7;i++){const a=i/7*6.283+.3;g.beginPath();g.arc(Math.cos(a)*R*.72,Math.sin(a)*R*.72,R*.2,0,7);g.fill()}}
  else{const c=R*.5;for(let y=-3;y<3;y++)for(let x=-3;x<3;x++)if((x+y)&1)g.fillRect(x*c,y*c,c,c)}
  const sh=g.createRadialGradient(-R*.3,-R*.38,R*.1,0,0,R);sh.addColorStop(0,'rgba(255,255,255,.28)');sh.addColorStop(.6,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,0,.35)');g.fillStyle=sh;g.fillRect(-R,-R,2*R,2*R);g.restore();
  g.lineWidth=3.2;g.strokeStyle='#1d1008';g.beginPath();g.arc(0,0,R-4.2,0,7);g.stroke();
  // central badge with the type's symbol
  g.beginPath();g.arc(0,0,R*.45,0,7);g.fillStyle='#fffaf0';g.fill();g.lineWidth=2.6;g.strokeStyle='#1d1008';g.stroke();
  sym(0,0,'#1d1008',null,.72)}
 else{sym(0,1.2,edge,null);sym(0,0,ink,light?null:'rgba(0,0,0,.35)')}
 // soft highlight
 g.beginPath();g.ellipse(-R*.3,-R*.44,R*.34,R*.15,-.45,0,7);g.fillStyle='rgba(255,255,255,.32)';g.fill();
 g.lineWidth=2.4;g.strokeStyle=wh?'#2a2a30':'#1d1008';g.beginPath();g.arc(0,0,R-1,0,7);g.stroke();
 if(color==='brown'||color==='black'){g.lineWidth=2.6;g.strokeStyle=color==='brown'?'#f3dfb8':'#d9dde3';g.beginPath();g.arc(0,0,R-3.4,0,7);g.stroke()}
 sprites.screw[key]={c,o:R+pad};return sprites.screw[key]}
function shapePath(g,p,inset=0){g.beginPath();if(p.kind==='disc')g.arc(0,0,p.R-inset,0,7);else{const hl=p.L/2-p.W/2,r=p.W/2-inset;g.moveTo(-hl,-r);g.lineTo(hl,-r);g.arc(hl,0,r,-Math.PI/2,Math.PI/2);g.lineTo(-hl,r);g.arc(-hl,0,r,Math.PI/2,Math.PI*1.5);g.closePath()}}
function plateSprite(p){const key=p.id+'@'+res+(p.ns?'n':'');if(p._spr&&p._spr.key===key)return p._spr;
 const ex=p.kind==='disc'?p.R:p.L/2,ey=p.kind==='disc'?p.R:p.W/2,pad=26;const w=Math.ceil((ex+pad)*2*res),h=Math.ceil((ey+pad)*2*res);
 const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.scale(res,res);g.translate(ex+pad,ey+pad);
 const R=LV.rng(p.id*977+lvNo*31);const depth=p.depth!=null?p.depth:L.plates.length>1?(L.plates.length-1-p.layer)/(L.plates.length-1):0;
 // drop shadow
 g.save();g.shadowColor=p.ns?'rgba(0,0,0,0)':'rgba(0,0,0,.55)';g.shadowBlur=16;g.shadowOffsetY=9;g.shadowOffsetX=3;shapePath(g,p);g.fillStyle='#3d1e08';g.fill();g.restore();
 // wood base
 g.save();shapePath(g,p);g.clip();
 const hue=[32,30,34,31,29][p.id%5],lt=63+R()*5;let gr=g.createLinearGradient(0,-ey,0,ey);gr.addColorStop(0,`hsl(${hue},52%,${lt+7}%)`);gr.addColorStop(.5,`hsl(${hue},50%,${lt}%)`);gr.addColorStop(1,`hsl(${hue-2},48%,${lt-10}%)`);
 g.fillStyle=gr;g.fillRect(-ex-2,-ey-2,ex*2+4,ey*2+4);
 // grain lines along the plank
 const lines=p.kind==='disc'?16:11;for(let i=0;i<lines;i++){const y0=-ey+(i+.5+R()*.5-.25)*(ey*2/lines),amp=1.5+R()*3,fr=.01+R()*.025,ph=R()*7;
  g.beginPath();for(let x=-ex-4;x<=ex+4;x+=6){const y=y0+Math.sin(x*fr+ph)*amp+Math.sin(x*fr*3.1+ph*2)*amp*.35;x===-ex-4?g.moveTo(x,y):g.lineTo(x,y)}
  g.strokeStyle=`rgba(${110+R()*30|0},${55+R()*20|0},20,${.18+R()*.22})`;g.lineWidth=.8+R()*1.8;g.stroke()}
 // a knot or two
 const knots=p.kind==='disc'?1:(p.L>330?2:1);for(let k=0;k<knots;k++){if(R()<.35)continue;const kx=(R()-.5)*(ex*1.3),ky=(R()-.5)*ey*.8;
  for(let r=9;r>2;r-=2.5){g.beginPath();g.ellipse(kx,ky,r*1.9,r*.75,0,0,7);g.strokeStyle=`rgba(105,52,18,${.25+(9-r)*.05})`;g.lineWidth=1.3;g.stroke()}g.beginPath();g.ellipse(kx,ky,3.2,1.6,0,0,7);g.fillStyle='rgba(90,40,12,.55)';g.fill()}
 // bevel: light top inner edge, dark bottom inner edge
 g.lineWidth=7;g.strokeStyle='rgba(255,226,170,.45)';g.save();g.translate(0,3);shapePath(g,p,2);g.restore();g.save();g.beginPath();g.rect(-ex-5,-ey-5,ex*2+10,ey+5);g.clip();g.translate(0,2.5);shapePath(g,p,1.5);g.stroke();g.restore();
 g.save();g.beginPath();g.rect(-ex-5,0,ex*2+10,ey+5);g.clip();g.translate(0,-2.5);shapePath(g,p,1.5);g.strokeStyle='rgba(70,30,6,.45)';g.lineWidth=7;g.stroke();g.restore();
 // lower layers darker
 if(depth>0){g.fillStyle=`rgba(38,16,2,${depth*.3})`;g.fillRect(-ex-2,-ey-2,ex*2+4,ey*2+4)}
 g.restore();
 // holes (visible once the screw is gone)
 for(const s of p.screws){g.save();g.translate(s.lx,s.ly);g.beginPath();g.arc(0,0,SR*.62,0,7);let hg=g.createRadialGradient(0,-2,1,0,0,SR*.62);hg.addColorStop(0,'#0c0603');hg.addColorStop(.75,'#24130a');hg.addColorStop(1,'#5b3417');g.fillStyle=hg;g.fill();
  g.lineWidth=2.5;g.strokeStyle='rgba(255,220,160,.35)';g.beginPath();g.arc(0,0,SR*.62+2,Math.PI*.1,Math.PI*.9);g.stroke();g.strokeStyle='rgba(50,22,6,.7)';g.beginPath();g.arc(0,0,SR*.62+1.5,Math.PI*1.1,Math.PI*1.9);g.stroke();g.restore()}
 // outline
 shapePath(g,p);g.lineWidth=4.2;g.strokeStyle='#4a230a';g.stroke();
 p._spr={key,c,ox:ex+pad,oy:ey+pad};return p._spr}
// ---------------- level setup ----------------
// level cache: generated in a Worker ahead of time (next level is ready before the win panel closes)
const LVC={};let LW=null;try{LW=new Worker('level-worker.js');LW.onmessage=e=>{const d=e.data;if(d&&d.L)LVC[d.n]=JSON.stringify(d.L);delete LVQ[d.n]};LW.onerror=()=>{LW=null}}catch(e){LW=null}
const LVQ={};function prefetch(n){if(n<1||LVC[n]||LVQ[n]||(TABLE&&TABLE[n]))return;if(LW){LVQ[n]=1;LW.postMessage(n)}else{const f=()=>{if(!LVC[n])LVC[n]=JSON.stringify(LV.generate(n))};(window.requestIdleCallback||setTimeout)(f,{timeout:4000})}}
let TABLE=null;fetch('levels.json').then(r=>r.json()).then(j=>{TABLE=j}).catch(()=>{});
function getLevel(n){if(!LVC[n]&&TABLE&&TABLE[n])LVC[n]=JSON.stringify(LV.decode(n,TABLE[n]));if(!LVC[n])LVC[n]=JSON.stringify(LV.generate(n));for(const k in LVC)if(Math.abs(k-n)>2)delete LVC[k];return JSON.parse(LVC[n])}
function setupLevel(n){mode='level';scr.classList.remove('endless');applyGeo('level');lvNo=n;L=getLevel(n);setTimeout(()=>prefetch(n+1),400);
 plates=L.plates.map(p=>Object.assign({},p,{x0:p.x,y0:p.y,a0:p.a,state:'fixed',w:0,vx:0,vy:0,pivot:null,_spr:null,fallT:0}));
 screws=L.screws.map(s=>Object.assign({},s,{rot:Math.random()*6.28}));
 plates.forEach(p=>{p.screws=p.screws.map(s=>screws[s.id]);if(p.screws.length===1)startHang(p,p.screws[0],true)});
 alive=new Set(screws.map(s=>s.id));sDirty=true;dynDirty=true;tube=[];vt=[];flights=[];parts=[];pending=[];busy=false;over=false;won=false;removed=0;progShown=0;tapSeq=0;landSeq=0;winT=-1;
 boosters={clear:5,shuf:5};hintT=0;hintOn=n===1;lastTap=performance.now();
 updUI(true);$('#gWin').classList.add('hidden');$('#gLose').classList.add('hidden');$('#gPause').classList.add('hidden');scr.classList.remove('won');
 st.classList.remove('happy');clearTimeout(winTimer);stopConf();
 ui.querySelector('.gtitle').classList.remove('pop');void ui.offsetWidth;ui.querySelector('.gtitle').classList.add('pop')}
function screwWorld(s){const p=plates[s.plate];const[rx,ry]=rot(s.lx,s.ly,p.a);return[p.x+rx,p.y+ry]}
function unshade(p){if(mode!=='endless')return;const b=pBox(p);for(const q of plates){if(!q.ns||q===p)continue;const c=pBox(q);if(c[0]<b[2]&&c[2]>b[0]&&c[1]<b[3]&&c[3]>b[1]){q.ns=false;sDirty=true}}}
function startHang(p,s,quiet){unshade(p);if(mode==='endless'&&!quiet)onReveal(p,s);const[wx,wy]=screwWorld(s);p.state='hang';p.sleep=false;p.calm=0;sDirty=true;p.pivot={s,wx,wy,d:Math.hypot(s.lx,s.ly)};
 p.k2=p.kind==='disc'?p.R*p.R/2:(p.L*p.L+p.W*p.W)/12;if(!quiet)SFX.swing()}
function startFall(p){unshade(p);if(mode==='endless')onReveal(p,null);const pv=p.pivot;let vx=0,vy=-120;if(pv){const rx=p.x-pv.wx,ry=p.y-pv.wy;vx=-p.w*ry;vy+=p.w*rx}
 if(mode==='endless')scoreDrop(p);p.state='fall';p.sleep=false;sDirty=true;p.vx=vx+(Math.random()-.5)*120;p.vy=vy;p.w=(p.w||0)+(Math.random()<.5?-1:1)*(1.2+Math.random()*1.6);p.pivot=null;removed++;SFX.plate();vib(18);updUI()}
// ---------------- exposure ----------------
function covered(s){const p=plates[s.plate];const[wx,wy]=screwWorld(s);
 for(const q of plates){if(q.layer<=p.layer||q.state==='fall'||q.state==='gone'||q.state==='drop')continue;const r=(q.kind==='disc'?q.R:q.L/2)+LV.COVER_R;if(Math.abs(wx-q.x)>r||Math.abs(wy-q.y)>r)continue;if(LV.covers(q,q,wx,wy,LV.COVER_R))return true}return false}
function pick(px,py){let best=null,bd=1e9;
 for(const s of screws){if(!alive.has(s.id)||plates[s.plate].state==='drop')continue;const[wx,wy]=screwWorld(s);const d=Math.hypot(px-wx,py-wy);if(d<SR+14&&d<bd&&!covered(s)){bd=d;best=s}}
 if(best)return best;
 // tapped a covered screw -> small feedback
 for(const s of screws){if(!alive.has(s.id))continue;const[wx,wy]=screwWorld(s);if(Math.hypot(px-wx,py-wy)<SR+6)return{blocked:s}}return null}
// ---------------- input ----------------
function toStage(e){const r=cv.getBoundingClientRect();return[(e.clientX-r.left-fit.ox)/fit.s,(e.clientY-r.top-fit.oy)/fit.s]}
cv.addEventListener('pointerdown',e=>{if(paused||over||won)return;try{const a=ac();a&&a.state==='suspended'&&a.resume()}catch(_){}
 const[x,y]=toStage(e);const r=pick(x,y);if(!r)return;if(r.blocked){SFX.nope();wobble(r.blocked);return}tap(r)});
function wobble(s){s.wob=performance.now();sDirty=true}
function tap(s){lastTap=performance.now();hintOn=false;alive.delete(s.id);sDirty=true;const p=plates[s.plate];const[wx,wy]=screwWorld(s);if(mode==='endless'){E.vida++;E.tapX=wx;E.tapY=wy}
 const sv=save();sv.screws=(sv.screws|0)+1;try{HKRank.ensure(sv)}catch(e){}sv.wscrews=(sv.wscrews|0)+1;
 const res_=LV.pushTube(tube,s.color);const left=p.screws.filter(q=>alive.has(q.id));
 if(left.length===1&&p.state==='fixed')startHang(p,left[0]);else if(left.length===0)startFall(p);
 const allGone=alive.size===0;
 const f={s,color:s.color,x:wx,y:wy,r:SR,rot:s.rot+p.a,t:0,ph:'unscrew',seq:tapSeq++,over:res_.over&&!(allGone&&mode==='level'),clear:res_.clear,after:tube.slice()};
 flights.push(f);SFX.unscrew();vib(12);
 if(f.over){over=true}
 if(allGone&&mode==='level')won=true}
// ---------------- flights ----------------
function updFlight(f,dt){f.t+=dt;
 if(f.ph==='unscrew'){const k=Math.min(1,f.t/.3);f.rot+=dt*26*(1-k*.4);f.lift=ease(k)*16;f.sc=1+ease(k)*.28;
  if(k>=1){f.ph='hop';f.t=0;f.y-=16;const left=f.x<TUBE.x;const P=left?PIPE_L:PIPE_R;f.pipe=P;f.dir=left?1:-1;
   if(f.x>PIPE_L.x1-10&&f.x<PIPE_R.x0+10){f.direct=true;f.tx=TUBE.x;f.ty=PIPE_L.top-6}else{f.tx=clamp(f.x,P.x0+30,P.x1-30);f.ty=P.top-SR*.92}
   f.sx=f.x;f.sy=f.y;f.dur=clamp(.3+Math.hypot(f.tx-f.x,f.ty-f.y)/1800,.32,.55);SFX.hop()}return}
 if(f.ph==='hop'){const k=Math.min(1,f.t/f.dur);const apex=Math.min(f.sy,f.ty)-90;
  f.x=lerp(f.sx,f.tx,k);const a=f.sy,b=f.ty;f.y=(1-k)*(1-k)*a+2*(1-k)*k*apex+k*k*b;f.sc=lerp(1.28,1,k);f.rot+=dt*14*f.dir;
  if(k>=1){if(f.direct){f.ph='wait';f.t=0}else{f.ph='roll';f.t=0;f.v=200;SFX.clink(.9);SFX.roll(Math.abs((f.dir>0?f.pipe.x1:f.pipe.x0)-f.x)/900+.15);f.bounce=1}}return}
 if(f.ph==='roll'){f.v+=1500*dt;const end=f.dir>0?f.pipe.x1+6:f.pipe.x0-6;f.x+=f.v*dt*f.dir;f.rot+=f.v*dt/SR*f.dir;
  if(f.bounce>0){f.bounce=Math.max(0,f.bounce-dt*5);f.y=f.pipe.top-SR*.92-Math.abs(Math.sin(f.t*14))*10*f.bounce}else f.y=f.pipe.top-SR*.92;
  if((f.dir>0&&f.x>=end)||(f.dir<0&&f.x<=end)){f.x=end;f.ph='wait';f.t=0;f.wv=f.v}return}
 if(f.ph==='wait'){if(landSeq!==f.seq){f.rot+=Math.sin(f.t*20)*.02;return}
  f.ph='drop';f.t=0;f.sx=f.x;f.sy=f.y;f.vy=f.direct?0:-120;const idx=Math.min(vt.filter(v=>!v.dead&&!v.clr).length,4);f.slot=idx;f.ty=slotY(idx);f.wv=f.wv||0;return}
 if(f.ph==='drop'){f.vy+=G*1.1*dt;f.y+=f.vy*dt;const k=Math.min(1,f.t/.22);f.x=lerp(f.sx,TUBE.x,ease(k));f.r=lerp(SR,TR,k);f.sc=1;f.rot+=dt*8*(f.dir||1)*(1-k);
  if(f.y>=f.ty){f.y=f.ty;if(Math.abs(f.vy)>260&&!f.bounced){f.vy=-f.vy*.26;f.bounced=true;SFX.drop(f.slot);vib(8)}else{land(f)}}return}}
function land(f){f.ph='done';landSeq++;tBump=performance.now();
 const v={color:f.color,y:f.y,r:TR,rot:f.rot,sc:1,dead:0,squash:1};
 // the visual tube follows the LOGICAL result of this tap (decided when it was tapped); entries already dying/clearing are ignored
 const live=vt.filter(q=>!q.dead&&!q.clr);vt.push(v);
 if(f.clear){const partner=live[live.length-1];const pair=partner?[partner,v]:[v];pair.forEach(q=>q.clr=1);setTimeout(()=>clearVis(pair),110)}
 // safety net: if the visible stack ever differs from the logical tube after this tap, resync it (never show a different tube than the rules use)
 {const now=vt.filter(q=>!q.dead&&!q.clr),want=f.after;if(now.map(q=>q.color).join()!==want.join()){let k=0;while(k<now.length&&k<want.length&&now[k].color===want[k])k++;
   const kill=now.slice(k);kill.forEach(q=>{q.clr=1});if(kill.length)setTimeout(()=>clearVis(kill,true),60);for(let j=k;j<want.length;j++){vt.push({color:want[j],y:slotY(Math.min(j,4)),r:TR,rot:0,sc:1,dead:0,squash:1})}
   if(E&&E.stats&&mode==='endless')E.stats.resync=(E.stats.resync||0)+1;tDirty=true}}
 if(f.clear){}
 else if(f.over){setTimeout(()=>{tubeAlarm();SFX.lose();vib([60,50,90]);setTimeout(()=>showLose(),650)},120)}
 else if(won&&flights.every(q=>q.ph==='done'||q===f))checkWin()}
function clearVis(three,quiet){if(!quiet){SFX.clear();vib(25);if(mode==='endless')scoreClear()}three.forEach((v,i)=>{v.dead=performance.now()+i*30;puff(TUBE.x,v.y,COLORS[v.color])});poof(TUBE.x+(Math.random()<.5?-1:1)*120,(three[0].y+three[three.length-1].y)/2-10);
 setTimeout(()=>{vt=vt.filter(v=>!three.includes(v));if(won)checkWin()},300)}
let alarmT=0;function tubeAlarm(){alarmT=performance.now()}
// ---------------- particles ----------------
function puff(x,y,col){if(parts.length>140)return;for(let i=0;i<10;i++){const a=Math.random()*6.28,sp=60+Math.random()*190;parts.push({k:'dust',x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-40,r:10+Math.random()*14,life:0,max:.55+Math.random()*.35,c:Math.random()<.5?'#d8c8b0':'#b9a58a'})}
 for(let i=0;i<9;i++){const a=Math.random()*6.28,sp=180+Math.random()*260;parts.push({k:'spark',x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-80,r:5+Math.random()*5,life:0,max:.45+Math.random()*.3,c:col})}}
function sparkle(x,y,n=1){if(parts.length>160)return;for(let i=0;i<n;i++)parts.push({k:'star',x:x+(Math.random()-.5)*60,y:y+(Math.random()-.5)*60,vx:(Math.random()-.5)*60,vy:-30-Math.random()*60,r:8+Math.random()*12,life:0,max:.8+Math.random()*.6,c:'#fff6b0',rot:Math.random()*3})}
function poof(x,y){parts.push({k:'poof',x,y,vx:0,vy:-40,r:1,life:0,max:.6,rot:(Math.random()-.5)*.4})}
function tubeSettle(dt){let i=0;for(const v of vt){if(v.dead)continue;const ty=slotY(i++);if(v.y<ty-.5){v.vy=(v.vy||0)+G*dt;v.y=Math.min(ty,v.y+v.vy*dt);if(v.y>=ty){v.vy=0;tBump=performance.now()}tDirty=true}else if(v.y>ty+.5){v.y=ty;tDirty=true}}}
function updParts(dt){for(const q of parts){q.life+=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.k==='dust'){q.vx*=1-3*dt;q.vy*=1-3*dt;q.vy-=20*dt;q.r+=22*dt}else if(q.k==='spark'){q.vy+=900*dt}else{q.rot+=dt*2}}parts=parts.filter(q=>q.life<q.max)}
function star(g,x,y,r,rt){g.save();g.translate(x,y);g.rotate(rt);g.beginPath();for(let i=0;i<8;i++){const rr=i%2?r*.32:r;const a=i*Math.PI/4;g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}g.closePath();g.fill();g.restore()}
// ---------------- physics ----------------
function physics(dt){const h=1/240;let acc=dt;while(acc>1e-6){const d=Math.min(h,acc);acc-=d;
 for(const p of plates){if(p.state==='hang'){if(p.sleep)continue;const pv=p.pivot;if(pv.d<1){p.w*=0.9;p.a+=p.w*d;if(Math.abs(p.w)<.004){p.w=0;p.sleep=true;sDirty=true}continue}
   const[rx]=rot(-pv.s.lx,-pv.s.ly,p.a);const al=G*rx/(p.k2+pv.d*pv.d);p.w+=al*d;p.w*=1-.55*d;p.a+=p.w*d;const[cx,cy]=rot(-pv.s.lx,-pv.s.ly,p.a);p.x=pv.wx+cx;p.y=pv.wy+cy;
   if(Math.abs(p.w)<.012&&Math.abs(al)<.06){p.calm=(p.calm||0)+d;if(p.calm>.35){p.w=0;p.sleep=true;sDirty=true}}else p.calm=0}
  else if(p.state==='fall'){p.vy+=G*d;p.x+=p.vx*d;p.y+=p.vy*d;p.a+=p.w*d;if(p.y>CH+420){p.state='gone';p._spr=null}}
  else if(p.state==='drop'){p.fa=(p.fa||0)+d/.9;if(p.fa>=1){p.fa=1;p.state='fixed';sDirty=true;landPlate(p)}}}}}
// ---------------- UI ----------------
function updUI(instant){if(mode==='endless'){setScoreText()}else $('#gLv').textContent='Lv. '+lvNo;$('#bcN').textContent=boosters.clear;$('#bsN').textContent=boosters.shuf;
 document.querySelector('#gbClear').classList.toggle('empty',boosters.clear<=0);document.querySelector('#gbShuf').classList.toggle('empty',boosters.shuf<=0);
 if(instant)progShown=removed/plates.length}
function drawProg(){if(mode==='endless')return drawCombo();const tgt=removed/plates.length;progShown+=(tgt-progShown)*.12;if(Math.abs(tgt-progShown)<.001)progShown=tgt;
 const w=(progShown*100).toFixed(1);if(w!==lastW){lastW=w;FILL.style.transform='scaleX('+(progShown).toFixed(4)+')';const pc=Math.round(progShown*100)+'%';if(pc!==lastPc){lastPc=pc;PCT.textContent=pc}}}
let lastW='',lastPc='';const FILL=$('#gFill'),PCT=$('#gPct');
// boosters
function useClear(fromLose){if(boosters.clear<=0){H().toast&&H().toast('İzle / satın al — yakında! 🎬');SFX.nope();return}
 if(!fromLose&&(paused||won))return;if(!fromLose&&flights.some(f=>f.ph!=='done')){pending.push('clear');return}
 if(!tube.length&&!vt.length&&!fromLose){H().toast&&H().toast('Tüp zaten boş 🙂');return}
 boosters.clear--;updUI();SFX.boost();vib(30);tube.length=0;
 const gone=vt.slice();gone.forEach((v,i)=>{v.dead=performance.now()+i*60;setTimeout(()=>puff(TUBE.x,v.y,COLORS[v.color]),i*60)});setTimeout(()=>{vt=vt.filter(v=>!gone.includes(v))},420+gone.length*60);
 // overflow screw still waiting (lose case): clear it too
 flights.forEach(f=>{if(f.ph!=='done'){f.ph='done';puff(f.x,f.y,COLORS[f.color])}});landSeq=tapSeq;
 if(fromLose){over=false;hideLose();if(won)checkWin()}}
function endlessShuffle(ids){// permute colours among all live screws (multiset kept); pick the try that exposes the most useful colours
 const cols=ids.map(id=>screws[id].color),vis=ids.filter(id=>!covered(screws[id]));let best=null,bs=-1;
 for(let t=0;t<24;t++){const c=cols.slice();for(let i=c.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[c[i],c[j]]=[c[j],c[i]]}
  const m={};ids.forEach((id,i)=>m[id]=c[i]);const cnt={};vis.forEach(id=>cnt[m[id]]=(cnt[m[id]]||0)+1);
  let sc=0;for(const k in cnt){if(tube.includes(k))sc+=3;if(cnt[k]>=2)sc+=1}if(sc>bs){bs=sc;best=m}}
 return best?{colors:best}:null}
function useShuf(){if(boosters.shuf<=0){H().toast&&H().toast('İzle / satın al — yakında! 🎬');SFX.nope();return}if(paused||won||over)return;
 const ids=[...alive];if(ids.length<2)return;
 const r=mode==='endless'?endlessShuffle(ids):LV.reshuffle(L,ids,tube.slice(),(Date.now()&0xffff)+ids.length*7);if(!r){H().toast&&H().toast('Karıştırılamadı');return}
 boosters.shuf--;updUI();SFX.shuffle();vib(30);const t0=performance.now();
 ids.forEach((id,i)=>{const s=screws[id];s.spin=t0+Math.random()*120;sDirty=true;s.newColor=r.colors[id];const[wx,wy]=screwWorld(s);setTimeout(()=>{s.color=s.newColor;if(L.screws&&L.screws[id])L.screws[id].color=s.color;sDirty=true;sparkle(wx,wy,2)},180+Math.random()*120)})}
// ---------------- panels ----------------
function showLose(){if(mode==='endless')return showOver();paused=true;const p=$('#gLose');p.classList.remove('hidden');void p.offsetWidth;p.classList.add('on');$('#glClearN').textContent=boosters.clear;$('#glClear').classList.toggle('empty',boosters.clear<=0)}
function hideLose(){const p=$('#gLose');p.classList.remove('on');setTimeout(()=>p.classList.add('hidden'),250);paused=false}
function checkWin(){if(winT>=0)return;if(flights.some(f=>f.ph!=='done'))return;if(plates.some(p=>p.state==='hang'||p.state==='fixed'))return;
 winT=performance.now()+700;setTimeout(showWin,700)}
function showWin(){const sv=save();const first=lvNo>=(sv.lv|0||1);sv.lv=Math.max(sv.lv|0||1,lvNo+1);sv.level=sv.lv;sv.maxLv=Math.max(sv.maxLv|0,sv.lv);sv.wmaxLv=Math.max(sv.wmaxLv|0,sv.lv);
 if(first){if(!Array.isArray(sv.rescued))sv.rescued=[];for(let i=0;i<5;i++){const id='lv'+lvNo+'_'+i;if(!sv.rescued.includes(id))sv.rescued.push(id)}}
 sv.best=Math.max(sv.best|0,sv.lv-1);persist();try{HKRank.submit()}catch(e){}try{H().refresh()}catch(e){}
 SFX.win();vib([30,40,60]);scr.classList.add('won');st.classList.add('happy');
 for(const h of HEADS)sparkle(h.cx,h.cy,6);
 paused=false;winT=performance.now();clearTimeout(winTimer);winTimer=setTimeout(openWin,1700)}
// ---- KURTARILDI! panel: chroma-keyed animals jump in one by one + rays + confetti
let winTimer=0;
const PETS=[{k:'sq',h:31,mb:3,r:-6,t:1.25},{k:'gh',h:33,mb:4.5,r:7,t:1.1},{k:'gi',h:47,mb:0,r:-3,t:1.4},{k:'li',h:40,mb:0,r:4,t:1.3},{k:'do',h:21.5,mb:15,r:-8,t:1.0}];
function buildPets(){const box=$('#gwPets');if(box.children.length)return;
 PETS.forEach((p,i)=>{const d=document.createElement('div');d.className='gpet';d.style.cssText=`--h:calc(${p.h}vh * var(--psc,1));--mb:${p.mb}vh;--r:${p.r}deg;--t:${p.t}s;--d:${(.35+i*.26).toFixed(2)}s`;
  d.innerHTML=`<i class="gpsh"></i><div class="gpin"><img src="media/win/${p.k}.webp" alt=""></div>`;box.appendChild(d)})}
function openWin(){if(!won||!isOpen())return;buildPets();const w=$('#gWin');w.style.setProperty('--psc',Math.max(.7,Math.min(1.16,.94*innerWidth/innerHeight/1.2)).toFixed(3));$('#gwLv').textContent='Lv. '+lvNo;
 w.querySelectorAll('.gpet,.gpin,.gpsh').forEach(e=>{e.style.animation='none';void e.offsetWidth;e.style.animation=''});
 w.classList.remove('hidden');void w.offsetWidth;w.classList.add('on');SFX.cheer();
 PETS.forEach((p,i)=>setTimeout(()=>{if(w.classList.contains('on')){SFX.pop(i);vib(12)}},(.35+i*.26+.27)*1000));
 startConf()}
const cc=$('#gwConf'),cx2=cc.getContext('2d');let conf=[],confMax=110,confRaf=0,confT0=0,confLast=0;
const CCOL=['#ffd84a','#ff5a4a','#4ad0ff','#7be04a','#ff8ad8','#ffffff','#ff9a1f','#a46bff'];
function confPiece(x,y,vx,vy){return{x,y,vx,vy,r:Math.random()*6.28,vr:(Math.random()-.5)*14,w:6+Math.random()*7,h:9+Math.random()*9,c:CCOL[Math.random()*CCOL.length|0],ph:Math.random()*6.28,wf:4+Math.random()*5,shape:Math.random()<.22?1:0}}
function startConf(){stopConf();const W=innerWidth,H2=innerHeight,d=Math.min(1,devicePixelRatio||1);cc.width=Math.round(W*d);cc.height=Math.round(H2*d);cx2.setTransform(d,0,0,d,0,0);
 const k=H2/720;conf=[];const Q=avgDt>.024?.45:avgDt>.019?.7:1;const n1=Math.round(90*Q),n2=Math.round(60*Q);confMax=Math.round(110*Q);
 for(let i=0;i<n1;i++){const a=-Math.PI/2+.55+Math.random()*.5,v=(900+Math.random()*700)*k;conf.push(confPiece(-10,H2*.92,Math.cos(a)*v*.75,Math.sin(a)*v))}
 for(let i=0;i<n1;i++){const a=-Math.PI/2-.55-Math.random()*.5,v=(900+Math.random()*700)*k;conf.push(confPiece(W+10,H2*.92,Math.cos(a)*v*.75,Math.sin(a)*v))}
 for(let i=0;i<n2;i++)conf.push(confPiece(Math.random()*W,-20-Math.random()*H2*.6,(Math.random()-.5)*80*k,(120+Math.random()*120)*k));
 confT0=confLast=performance.now();confRaf=requestAnimationFrame(confStep)}
function stopConf(){cancelAnimationFrame(confRaf);confRaf=0;conf=[];cx2.clearRect(0,0,cc.width,cc.height)}
function confStep(t){confRaf=requestAnimationFrame(confStep);const dt=Math.min(.033,(t-confLast)/1000);confLast=t;const W=innerWidth,H2=innerHeight,k=H2/720;
 if(t-confT0>1200&&conf.length<confMax&&Math.random()<.5)conf.push(confPiece(Math.random()*W,-16,(Math.random()-.5)*60*k,(90+Math.random()*90)*k));
 cx2.clearRect(0,0,W,H2);const g=900*k;
 for(const p of conf){p.vy+=g*dt;const drag=Math.pow(.12,dt);p.vx*=drag;if(p.vy>0){p.vy=Math.min(p.vy,(150+p.w*8)*k)}else p.vy*=Math.pow(.5,dt);
  p.ph+=p.wf*dt;p.x+=(p.vx+Math.sin(p.ph)*40*k)*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;
  cx2.save();cx2.translate(p.x,p.y);cx2.rotate(p.r);cx2.scale(1,Math.abs(Math.cos(p.ph*.7))*.85+.15);cx2.fillStyle=p.c;
  const s=k*1.15;if(p.shape){cx2.beginPath();cx2.arc(0,0,p.w*.5*s,0,6.28);cx2.fill()}else cx2.fillRect(-p.w*.5*s,-p.h*.5*s,p.w*s,p.h*s);cx2.restore()}
 conf=conf.filter(p=>p.y<H2+30)}
function hidePanel(p,cb){if(p.id==='gWin'){stopConf();st.classList.remove('happy')}p.classList.remove('on');setTimeout(()=>{p.classList.add('hidden');cb&&cb()},260)}
// ---------------- render ----------------
let layKey='';function layout(){const vw=innerWidth,vh=innerHeight;const GF=GEO[geoMode||'level'].fit;HKScr.fit(st,CW,CH,GF[0],GF[1],GF[2]);fit=st._fit;ui.style.transform=st.style.transform;
 const vt0=-fit.oy/fit.s,tt=ui.querySelector('.gtitle');if(vt0>152){tt.style.top=(vt0+3)+'px';tt.style.fontSize=Math.max(20,27-(vt0-152)*.25)+'px';tt.style.lineHeight='24px'}else{tt.style.top='';tt.style.fontSize='';tt.style.lineHeight=''}
 dpr=Math.min(1.5,devicePixelRatio||1);const lk=vw+'|'+vh+'|'+dpr+'|'+(geoMode||'level');if(lk===layKey)return;layKey=lk;// same size + geometry: canvases (and the pre-drawn static layers) stay valid
 for(const c of[cv,cvS,cvD,cvA]){c.width=Math.round(vw*dpr);c.height=Math.round(vh*dpr);c.style.width=vw+'px';c.style.height=vh+'px'}sDirty=true;dynDirty=true;tDirty=true;
 const tw=(TB.x1-TB.x0)*fit.s,th=(TB.y1-TB.y0)*fit.s;cvT.style.left=(fit.ox+TB.x0*fit.s)+'px';cvT.style.top=(fit.oy+TB.y0*fit.s)+'px';cvT.style.width=tw+'px';cvT.style.height=th+'px';cvT.width=Math.round(tw*dpr);cvT.height=Math.round(th*dpr);
 const nr=Math.min(1.6,Math.max(.5,fit.s*dpr));if(Math.abs(nr-res)>.15){res=nr;sprites.screw={};plates.forEach(p=>p._spr=null)}TS.c=null}
function drawScrew(x,y,r,color,rotA,sc=1,alpha=1){const sp=screwSprite(color);const k=r/SR*sc;ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,y);ctx.rotate(rotA);ctx.scale(k/res,k/res);ctx.drawImage(sp.c,-sp.o*res,-sp.o*res);ctx.restore()}
// ---- cached sprites for effects (built once; no shadowBlur / gradients per frame)
const FX={};
function fxSprites(){if(FX.ok)return;FX.ok=1;
 const mk=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));return c};
 FX.poof=mk(220,140,g=>{g.lineJoin='round';const cl=[[60,78,40],[100,56,44],[146,62,40],[170,88,32],[120,96,40],[70,98,32],[40,86,26]];g.fillStyle='#141014';for(const[x,y,r]of cl){g.beginPath();g.arc(x,y,r+6,0,7);g.fill()}g.fillStyle='#fffdf4';for(const[x,y,r]of cl){g.beginPath();g.arc(x,y,r,0,7);g.fill()}g.fillStyle='#ffe25a';star(g,30,40,12,0);star(g,190,44,10,0);g.font='900 40px Fredoka, Arial Black, sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=7;g.strokeStyle='#141014';g.strokeText('PUF!',110,80);g.fillStyle='#ff4a2a';g.fillText('PUF!',110,80)});
 FX.glow=mk(128,128,g=>{const r=g.createRadialGradient(64,64,4,64,64,64);r.addColorStop(0,'rgba(255,250,210,.95)');r.addColorStop(.45,'rgba(255,236,150,.55)');r.addColorStop(1,'rgba(255,230,120,0)');g.fillStyle=r;g.fillRect(0,0,128,128)});
 FX.star=mk(96,96,g=>{const r=g.createRadialGradient(48,48,2,48,48,46);r.addColorStop(0,'rgba(255,246,170,.9)');r.addColorStop(1,'rgba(255,243,160,0)');g.fillStyle=r;g.fillRect(0,0,96,96);g.fillStyle='#fff6b0';star(g,48,48,26,0)});
 FX.dust=mk(64,64,g=>{const r=g.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.55,'rgba(255,255,255,.7)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64)});
 FX.hand=mk(120,120,g=>{g.font='76px sans-serif';g.textAlign='center';g.textBaseline='top';g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=10;g.shadowOffsetY=4;g.fillText('👆',60,14)});
 FX.sheen=mk(58,200,g=>{const gg=g.createLinearGradient(0,0,58,0);gg.addColorStop(0,'rgba(255,255,255,0)');gg.addColorStop(.18,'rgba(255,255,255,.9)');gg.addColorStop(.3,'rgba(255,255,255,0)');gg.addColorStop(.82,'rgba(255,255,255,0)');gg.addColorStop(.9,'rgba(255,255,255,.5)');gg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gg;g.fillRect(0,0,58,200)});
 FX.dustTint={}}
// tinted dust sprite per colour (cached)
function dustSprite(c){let d=FX.dustTint[c];if(d)return d;d=document.createElement('canvas');d.width=d.height=64;const g=d.getContext('2d');g.drawImage(FX.dust,0,0);g.globalCompositeOperation='source-in';g.fillStyle=c;g.fillRect(0,0,64,64);FX.dustTint[c]=d;return d}
let sDirty=true,dynDirty=true,dynHad=false,lastMinAct=-1,lastVtSig='';
const moving=p=>p.state==='fall'||p.state==='drop'||(p.state==='hang'&&!p.sleep);
function screwAnimActive(s){return !!(s.spin||s.wob)}
function drawPlateAndScrews(p,now,onlyAnim){const sp=plateSprite(p);const ga=p.state==='drop'?Math.max(0,Math.min(1,p.fa||0)):1;
 if(!onlyAnim){ctx.save();ctx.globalAlpha=ga;ctx.translate(p.x,p.y);ctx.rotate(p.a);ctx.scale(1/res,1/res);ctx.drawImage(sp.c,-sp.ox*res,-sp.oy*res);ctx.restore()}
 for(const s of p.screws){if(!alive.has(s.id))continue;const anim=screwAnimActive(s);if(onlyAnim===true&&!anim)continue;if(onlyAnim===false&&anim)continue;
  const[wx,wy]=screwWorld(s);let ra=s.rot+p.a,sc=1,dx=0;
  if(s.spin){const k=(now-s.spin)/420;if(k>=0&&k<1){ra+=ease(k)*Math.PI*2;sc=1+Math.sin(k*Math.PI)*.18}else if(k>=1){s.spin=0;sDirty=true}}
  if(s.wob){const k=(now-s.wob)/300;if(k<1)dx=Math.sin(k*Math.PI*6)*4*(1-k);else{s.wob=0;sDirty=true}}
  drawScrew(wx+dx,wy,SR,s.color,ra,sc,ga)}}
function clr(c,g){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);g.setTransform(fit.s*dpr,0,0,fit.s*dpr,fit.ox*dpr,fit.oy*dpr)}
// layers: S (resting plates below the swinging ones) < D (swinging plates) < A (resting plates above + tube) < top (falls, flights, FX)
function renderStatic(now,minAct,maxAct){
 const order=plates.filter(p=>p.state!=='gone'&&p.state!=='fall'&&!p.ns&&!moving(p)).sort((a,b)=>a.layer-b.layer);
 ctx=sctx;clr(cvS,sctx);let c=clipBoard(sctx);for(const p of order)if(p.layer<minAct)drawPlateAndScrews(p,now,false);if(c)sctx.restore();
 ctx=actx;clr(cvA,actx);c=clipBoard(actx);if(maxAct<Infinity)for(const p of order)if(p.layer>maxAct)drawPlateAndScrews(p,now,false);if(c)actx.restore();
 ctx=dctx}
let tDirty=true,tHad=false;
let tBump=0;
function renderTube(now){const deadVt=vt.some(v=>v.dead),alarm=alarmT&&(now-alarmT)<1600,bump=tBump&&(now-tBump)<260;
 if(!tDirty&&!deadVt&&!alarm&&!tHad&&!bump)return;tDirty=false;tHad=deadVt||alarm||bump;
 ctx=tctx;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cvT.width,cvT.height);const k=fit.s*dpr;ctx.setTransform(k,0,0,k,-TB.x0*k,-TB.y0*k);
 const T=tubeSprites();
 if(bump){const q=(now-tBump)/260,s=Math.sin(q*Math.PI)*(1-q*.4);const cx=TUBE.x,by=TB.y1-4;ctx.translate(cx,by);ctx.scale(1+.045*s,1-.05*s);ctx.translate(-cx,-by)}
 ctx.drawImage(T.c,TB.x0,TB.y0,TBW,TBH);
 if(alarm){const q=(now-alarmT)/1000;ctx.globalAlpha=(.5+.5*Math.sin(q*18))*.55*(1-q/1.6);ctx.fillStyle='#ff2a1a';ctx.beginPath();ctx.roundRect(TB.x0+106,TB.y0+48,92,252,18);ctx.fill();ctx.globalAlpha=1}
 for(const v of vt){if(v.dead)continue;drawScrew(TUBE.x,v.y,TR,v.color,v.rot,1,1)}
 for(const v of vt){if(!v.dead)continue;let sc=1,al=1;const q=(now-v.dead)/240;if(q>0){sc=1+Math.min(1,q)*.3-Math.max(0,q-.45)*1.8;al=1-clamp((q-.3)/.7,0,1)}
  if(sc>0&&al>0){ctx.globalAlpha=al*.9;const gd=TR*3.4*sc;ctx.drawImage(FX.glow,TUBE.x-gd/2,v.y-gd/2,gd,gd);ctx.globalAlpha=1;drawScrew(TUBE.x,v.y,TR,v.color,v.rot,sc,al)}}
 ctx.drawImage(T.gl,TB.x0,TB.y0,TBW,TBH);ctx=dctx}
let midHad=false;
function render(now){fxSprites();
 let minAct=Infinity,maxAct=-Infinity;for(const p of plates)if((p.state==='hang'&&!p.sleep)||p.state==='drop'){if(p.layer<minAct)minAct=p.layer;if(p.layer>maxAct)maxAct=p.layer}
 if(maxAct===-Infinity)maxAct=Infinity;
 const key=minAct+'|'+maxAct;if(key!==lastMinAct){lastMinAct=key;sDirty=true}
 let sig='';for(const v of vt)sig+=v.color[0]+v.color[2]+(v.dead?'x':'');if(sig!==lastVtSig){lastVtSig=sig;tDirty=true}
 renderTube(now);
 if(sDirty){sDirty=false;renderStatic(now,minAct,maxAct)}
 // ---- swinging layer
 if(minAct<Infinity||midHad){ctx=mctx;clr(cvD,mctx);midHad=minAct<Infinity;
  if(midHad){const c=clipBoard(mctx);const mid=plates.filter(p=>p.state!=='gone'&&p.state!=='fall'&&!p.ns&&p.layer>=minAct&&p.layer<=maxAct).sort((a,b)=>a.layer-b.layer);for(const p of mid)drawPlateAndScrews(p,now,false);if(c)mctx.restore()}ctx=dctx}
 // ---- top layer: only what flies
 const falls=[];for(const p of plates)if(p.state==='fall')falls.push(p);
 let animScrews=false;for(const p of plates){if(p.state==='gone'||p.state==='fall')continue;for(const s of p.screws)if(s.spin||s.wob){animScrews=true;break}if(animScrews)break}
 const idle=now-lastTap,hintVis=mode==='level'&&!paused&&!over&&!won&&(hintOn||idle>9000);
  const busy=falls.length||animScrews||flights.length||parts.length||hintVis;
 if(!busy&&!dynHad&&!dynDirty)return;
 dynDirty=false;dynHad=!!busy;
 ctx=dctx;clr(cv,dctx);if(!busy)return;
 if(animScrews){const c=clipBoard(dctx);for(const p of plates){if(p.state==='gone'||p.state==='fall')continue;drawPlateAndScrews(p,now,true)}if(c)dctx.restore()}
 for(const p of falls)drawPlateAndScrews(p,now);
 // flying screws
 for(const f of flights){if(f.ph==='done')continue;const y=f.y-(f.ph==='unscrew'?f.lift:0);
  if(f.ph==='unscrew'){ctx.globalAlpha=.35;ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(f.x+3,f.y+6,SR*.9,SR*.8,0,0,7);ctx.fill();ctx.globalAlpha=1}
  drawScrew(f.x,y,f.r,f.color,f.rot,f.sc||1)}
 // particles (sprites, no per-frame gradients/shadows)
 for(const q of parts){const k=q.life/q.max;
  if(q.k==='dust'){ctx.globalAlpha=(1-k)*.6;const d=q.r*2.2;ctx.drawImage(dustSprite(q.c),q.x-d/2,q.y-d/2,d,d)}
  else if(q.k==='spark'){ctx.globalAlpha=1-k;ctx.fillStyle=q.c;star(ctx,q.x,q.y,q.r*(1-k*.5),k*4)}
  else if(q.k==='poof'){const s=k<.25?k/.25*1.15:1.15-(k-.25)*.25;ctx.globalAlpha=k<.7?1:1-(k-.7)/.3;ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.rot);ctx.scale(s,s);ctx.drawImage(FX.poof,-110,-70,220,140);ctx.restore()}
  else{ctx.globalAlpha=Math.sin(k*Math.PI);const d=q.r*3.6;ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.rot);ctx.drawImage(FX.star,-d/2,-d/2,d,d);ctx.restore()}}
 ctx.globalAlpha=1;
 // hint hand
 if(hintVis){const s=hintTarget();if(s){const[wx,wy]=screwWorld(s);const k=(now/600)%1,b=Math.sin(k*Math.PI*2);
   ctx.globalAlpha=(.55+.25*b)*(1-k);ctx.strokeStyle='#fff7b0';ctx.lineWidth=5;ctx.beginPath();ctx.arc(wx,wy,SR+8+k*14,0,7);ctx.stroke();ctx.globalAlpha=1;
   ctx.save();ctx.translate(wx+24+b*6,wy+30+b*8);ctx.rotate(-.45);ctx.drawImage(FX.hand,-60,-14);ctx.restore()}}
}
function hintTarget(){const ex=screws.filter(s=>alive.has(s.id)&&!covered(s));if(!ex.length)return null;
 const top=tube.length?tube[tube.length-1]:null;let best=ex.find(s=>s.color===top);if(best)return best;
 const plan=L.plan.find(id=>alive.has(id));const pl=ex.find(s=>s.id===plan);return pl||ex[0]}
// ---------------- heads (idle animation) ----------------
const HEADS=[];
function buildHeads(){const J={"sq":{"x":140,"y":488,"w":210,"h":212},"gh":{"x":338,"y":548,"w":147,"h":152},"gi":{"x":430,"y":410,"w":220,"h":210},"li":{"x":1690,"y":450,"w":305,"h":300},"do":{"x":1955,"y":578,"w":180,"h":182}};
 let i=0;for(const k in J){const j=J[k];const d=document.createElement('div');d.className='ghead';d.style.cssText=`left:${j.x}px;top:${j.y}px;width:${j.w}px;height:${j.h}px;animation-delay:${-i*1.37}s;animation-duration:${3.6+i*.45}s`;
  d.innerHTML=`<img src="media/game/head_${k}.png" alt="">`;st.appendChild(d);HEADS.push({cx:j.x+j.w/2,cy:j.y+j.h/2});i++}
 // win: each cage fills with a warm light burst and Erol's happy (chroma-keyed) animals pop in over the crying ones
 for(const c of[{x:118,y:385,w:560,h:540},{x:1668,y:405,w:510,h:520}]){const b=document.createElement('div');b.className='gburst';b.style.cssText=`left:${c.x}px;top:${c.y}px;width:${c.w}px;height:${c.h}px`;b.innerHTML='<i></i>';st.appendChild(b)}
 const P={"sq":{"x":10,"y":474.7,"w":367.3,"h":440},"gh":{"x":308,"y":524.7,"w":204,"h":380},"gi":{"x":438.7,"y":404.7,"w":212.7,"h":480},"li":{"x":1684,"y":430,"w":321.3,"h":470},"do":{"x":1901.3,"y":604.7,"w":301.3,"h":300}};
 let j=0;for(const k of['sq','gh','gi','li','do']){const p=P[k];const d=document.createElement('div');d.className='gjoy';d.style.cssText=`left:${p.x}px;top:${p.y}px;width:${p.w}px;height:${p.h}px;--r:${j%2?4:-4}deg;--d:${(j*.12).toFixed(2)}s;--t:${(1.05+j*.11).toFixed(2)}s`;
  d.innerHTML=`<div><img src="media/game/joy_${k}.webp" alt=""></div>`;st.appendChild(d);j++}}
buildHeads();
// ---------------- loop ----------------
let raf=0,last=0;
let avgDt=1/60;
function frame(t){raf=requestAnimationFrame(frame);const rdt=(t-last)/1000||0;const dt=Math.min(1/30,rdt);last=t;time+=dt;if(rdt>0&&rdt<.25)avgDt+=(rdt-avgDt)*.05;
 if(!paused||won){physics(dt);for(const f of flights)if(f.ph!=='done')updFlight(f,dt);if(flights.length&&flights[0].ph==='done')flights=flights.filter(f=>f.ph!=='done');updParts(dt);tubeSettle(dt);
  if(pending.length&&!flights.some(f=>f.ph!=='done')){const a=pending.shift();if(a==='clear')useClear()}
  if(won&&winT<0)checkWin();if(mode==='endless'&&!over)endlessTick(dt)}
 if(won&&winT>0&&t>winT-200){for(const h of HEADS)if(Math.random()<.05)sparkle(h.cx,h.cy,1)}
 drawProg();render(t)}
// flights array keeps finished ones out
// ================= SONSUZ MOD (endless) =================
const SIGNZ={x0:915,x1:1350,y1:122},BRD={x0:436,x1:1840,y0:34,y1:773},TZ={x0:982,x1:1328,y0:676};
// endless: plates are drawn clipped to the visible board wood (frame inner edge), minus the baked sign; the tube canvas sits above them
const CLIPS={x0:921,x1:1341,y1:114};
function clipBoard(g){if(mode!=='endless')return false;g.save();g.beginPath();g.rect(BRD.x0,BRD.y0,BRD.x1-BRD.x0,BRD.y1-BRD.y0);g.rect(CLIPS.x0,BRD.y0-40,CLIPS.x1-CLIPS.x0,CLIPS.y1-BRD.y0+40);g.clip('evenodd');return true}
const inClip=(x,y)=>x>BRD.x0&&x<BRD.x1&&y>BRD.y0&&y<BRD.y1&&!(x>CLIPS.x0&&x<CLIPS.x1&&y<CLIPS.y1);
function restart(){if(mode==='endless')setupEndless();else setupLevel(lvNo)}
// difficulty ramps with screws removed (E.vida): colours 4 -> all types, more plates/overlap, same colours kept apart
function endlessColors(){return Math.min(E.pal.length,4+Math.floor(E.vida/16))}
function endlessPalette(){return E.pal.slice(0,endlessColors())}
function liveScrewPos(){const out=[];for(const s of screws){if(!alive.has(s.id))continue;const p=plates[s.plate];if(p.state==='fall'||p.state==='gone')continue;
  const[rx,ry]=rot(s.lx,s.ly,p.a);out.push([p.x+rx,p.y+ry,s.color])}return out}
function inBrd(x,y,m){return x>BRD.x0+m&&x<BRD.x1-m&&y>BRD.y0+m&&y<BRD.y1-m&&!(x>SIGNZ.x0-m&&x<SIGNZ.x1+m&&y<SIGNZ.y1+m)&&!(x>TZ.x0-m&&x<TZ.x1+m&&y>TZ.y0-m)}
// every endless plate has >=2 screws, so a plate never swings out of its resting place when it is created
function randPlate(cx,cy,spread){const R=Math.random;const disc=R()<0.2;const p={kind:disc?'disc':'plank',x:cx==null?BRD.x0+60+R()*(BRD.x1-BRD.x0-120):cx+(R()-.5)*spread,y:cy==null?BRD.y0+60+R()*(BRD.y1-BRD.y0-120):cy+(R()-.5)*spread,a:0,screws:[]};
 if(disc){p.R=54+R()*12;p.a=R()*6.28;const d=p.R*.5;p.screws.push({lx:-d,ly:0},{lx:d,ly:0})}
 else{p.W=74;p.L=260+R()*280;p.a=R()<.35?(R()<.5?-1:1)*(1+R()*.5):(R()-.5)*1.3;const e=p.L/2-p.W/2;p.screws.push({lx:-e,ly:0},{lx:e,ly:0});if(p.L>=420&&R()<.4)p.screws.splice(1,0,{lx:0,ly:0})}
 return p}
function samplePts(p,grow,step){const pts=[];grow=grow||0;step=step||0;
 if(p.kind==='disc'){const R=p.R+grow;if(step){for(let y=-R;y<=R;y+=step)for(let x=-R;x<=R;x+=step)if(x*x+y*y<=R*R)pts.push([x,y]);for(let i=0;i<24;i++){const a=i/24*6.283;pts.push([Math.cos(a)*R,Math.sin(a)*R])}}
  else{pts.push([0,0]);for(let i=0;i<12;i++){const a=i/12*6.283;pts.push([Math.cos(a)*(R-5),Math.sin(a)*(R-5)],[Math.cos(a)*R*.5,Math.sin(a)*R*.5])}}}
 else{const hl=p.L/2-p.W/2,hw=p.W/2+grow;if(step){for(let x=-hl;x<=hl+.1;x+=step)for(let y=-hw;y<=hw+.1;y+=step)pts.push([x,y]);for(let i=0;i<=12;i++){const a=-Math.PI/2+i/12*Math.PI;pts.push([hl+Math.cos(a)*hw,Math.sin(a)*hw],[-hl-Math.cos(a)*hw,Math.sin(a)*hw],[hl+Math.cos(a)*hw*.5,Math.sin(a)*hw*.5],[-hl-Math.cos(a)*hw*.5,Math.sin(a)*hw*.5])}}
  else{for(let i=0;i<=10;i++){const x=-hl+i/10*2*hl;for(const y of[-hw+5,0,hw-5])pts.push([x,y])}pts.push([-hl-hw+5,0],[hl+hw-5,0])}}
 return pts.map(([lx,ly])=>{const[rx,ry]=rot(lx,ly,p.a);return[p.x+rx,p.y+ry]})}
function plateOk(p,used){const ws=p.screws.map(s=>{const[rx,ry]=rot(s.lx,s.ly,p.a);return[p.x+rx,p.y+ry]});
 if(!ws.every(([x,y])=>inBrd(x,y,SR+4)))return null;
 if(!samplePts(p).every(([x,y])=>x>BRD.x0-150&&x<BRD.x1+150&&y>BRD.y0-150&&y<BRD.y1+60))return null;
 if(ws.some(([x,y])=>used.some(([u,v])=>Math.hypot(x-u,y-v)<SR*1.3)))return null;return ws}
const solid=q=>q.state==='fixed'||(q.state==='hang'&&q.sleep);
const pBox=q=>{const r=q.kind==='disc'?q.R:q.L/2;return[q.x-r,q.y-r,q.x+r,q.y+r]};
// is the WHOLE plate (shape grown by its shadow, screws included) hidden under the current resting plates?
let occC=null;// [plate,box] of resting plates, built once per refill step
function fullyHidden(p,step,grow){const b=pBox(p),occ=[];for(const[q,c]of(occC||plates.filter(solid).map(q=>[q,pBox(q)])))if(q!==p&&c[0]<b[2]+10&&c[2]>b[0]-10&&c[1]<b[3]+10&&c[3]>b[1]-10)occ.push(q);
 if(!occ.length)return false;let last=null;for(const[x,y]of(grow!=null?samplePts(p,grow,step||12):shadowPts(p,step||12))){if(!inClip(x,y))continue;if(last&&LV.covers(last,last,x,y,-3))continue;let ok=false;for(const q of occ)if(LV.covers(q,q,x,y,-3)){ok=true;last=q;break}if(!ok)return false}return true}
// plate footprint + its drop shadow (the shadow is cast down/right: offset 3,9, soft): shape grown 6, plus the shape shifted by the offset grown 4
function shadowPts(p,step){const a=samplePts(p,6,step);for(const[x,y]of samplePts(p,4,step))a.push([x+3,y+9]);return a}
function fullyHiddenStrict(p){const b=pBox(p);if(mode!=='endless')return true;let last=null;const occ=plates.filter(q=>solid(q)&&q!==p&&q.layer>p.layer&&(()=>{const c=pBox(q);return c[0]<b[2]+16&&c[2]>b[0]-16&&c[1]<b[3]+16&&c[3]>b[1]-16})());for(const[x,y]of(p.ns?samplePts(p,1,4):shadowPts(p,4))){if(!inClip(x,y))continue;if(last&&LV.covers(last,last,x,y,0))continue;last=occ.find(q=>LV.covers(q,q,x,y,0));if(!last)return false}return true}
// measured board area (board minus a margin around the sign and the tube funnel, which are never covered by design)
const GX0=()=>BRD.x0+4,GY0=()=>BRD.y0+4;
let mGrid=null;function measGrid(){if(!mGrid){mGrid=[];for(let y=GY0();y<=BRD.y1-4;y+=26)for(let x=GX0();x<=BRD.x1-4;x+=26)
  if(inClip(x,y)&&!(x>CLIPS.x0-4&&x<CLIPS.x1+4&&y<CLIPS.y1+4)&&!(x>TZ.x0&&x<TZ.x1&&y>TZ.y0))mGrid.push([x,y])}return mGrid}
// grid lookup: the measured points form a regular 26px lattice, so a plate only tests the lattice points inside its bounding box
let gIdx=null;function gridIdx(){if(!gIdx){const G=measGrid(),x0=GX0(),y0=GY0(),nx=Math.ceil((BRD.x1-4-x0)/26)+1,ny=Math.ceil((BRD.y1-4-y0)/26)+1,m=new Int32Array(nx*ny).fill(-1);
  G.forEach(([x,y],i)=>{m[Math.round((y-y0)/26)*nx+Math.round((x-x0)/26)]=i});gIdx={x0,y0,nx,ny,m}}return gIdx}
function cellsOf(p,margin){const g=gridIdx(),b=pBox(p),mg=margin||0,out=[];
 const ix0=Math.max(0,Math.ceil((b[0]-mg-g.x0)/26)),ix1=Math.min(g.nx-1,Math.floor((b[2]+mg-g.x0)/26)),iy0=Math.max(0,Math.ceil((b[1]-mg-g.y0)/26)),iy1=Math.min(g.ny-1,Math.floor((b[3]+mg-g.y0)/26));
 for(let iy=iy0;iy<=iy1;iy++)for(let ix=ix0;ix<=ix1;ix++){const i=g.m[iy*g.nx+ix];if(i<0)continue;if(LV.covers(p,p,g.x0+ix*26,g.y0+iy*26,mg))out.push(i)}return out}
// cells of a resting plate, cached for its current pose
function pCells(p){const k=p.x+','+p.y+','+p.a;if(p._ck!==k){p._ck=k;p._cells=cellsOf(p,0)}return p._cells}
function depthMap(states){const G=measGrid(),d=new Uint8Array(G.length),who=new Array(G.length);
 for(const q of plates){if(!states(q))continue;for(const i of pCells(q)){if(d[i]<255)d[i]++;if(!who[i]||who[i].layer<q.layer)who[i]=q}}return{G,d,who}}
function boardCover(){const{d}=depthMap(q=>q.state!=='gone'&&q.state!=='fall');let c=0;for(const v of d)if(v)c++;return c/d.length}
// ---- screws that are about to be REVEALED (never seen before) get their colour now: this is how the safe move is kept without anything popping in
function revealed(p,pivot){const out=[];const rest=pivot?LV.restPose(p,pivot):null;
 for(const q of screws){if(!alive.has(q.id))continue;const qp=plates[q.plate];if(qp===p||qp.layer>p.layer||qp.state==='fall'||qp.state==='gone')continue;
  const[wx,wy]=screwWorld(q);if(!LV.covers(p,p,wx,wy,LV.COVER_R))continue;if(rest&&LV.covers(p,rest,wx,wy,LV.COVER_R))continue;
  let other=false;for(const o of plates){if(o===p||o===qp||o.layer<=qp.layer||o.state==='fall'||o.state==='gone'||o.state==='drop')continue;if(LV.covers(o,o,wx,wy,LV.COVER_R)){other=true;break}}
  if(!other)out.push(q)}return out}
// a screw that has been on screen once keeps its colour forever (seen=1). On hang we colour everything the plate covers at all (it may swing off it)
function onReveal(p,pivot){if(mode!=='endless'||!E)return;markSeen();const rv=revealed(p,null).filter(q=>!q.seen);if(!rv.length)return;
 const ex=exposedNow().filter(s=>!rv.includes(s)&&!(s.plate===p.id&&!pivot));const cnt={};ex.forEach(s=>cnt[s.color]=(cnt[s.color]||0)+1);
 const need=[];const top=tube[tube.length-1];if(top&&tube.length>=3&&!cnt[top])need.push(top);
 const help=E.vida<30?.2:E.vida<80?.45:.7;// hard start: little help early
 const singles=Object.keys(cnt).filter(c=>cnt[c]===1).sort(()=>Math.random()-.5);for(const c of singles)if(Math.random()<help&&!need.includes(c))need.push(c);
 const pal=endlessPalette(),bad=pal.filter(c=>!cnt[c]&&!tube.includes(c));// early: prefer colours that pair with nothing on screen
 rv.sort(()=>Math.random()-.5).forEach((q,i)=>{q.color=need[i]||(E.vida<30&&bad.length&&Math.random()<.6?bad[Math.floor(Math.random()*bad.length)]:pal[Math.floor(Math.random()*pal.length)]);q.seen=1});
 E.stats.reveals+=rv.length;sDirty=true}
function addPlate(p,layer,state){const id=plates.length;Object.assign(p,{id,layer,depth:Math.random()*.18,x0:p.x,y0:p.y,a0:p.a,state,w:0,vx:0,vy:0,pivot:null,_spr:null,fallT:0,fa:1});
 const pal=endlessPalette();
 p.screws=p.screws.map(q=>{const sc={lx:q.lx,ly:q.ly,id:screws.length,plate:id,rot:Math.random()*6.28,color:pal[Math.floor(Math.random()*pal.length)]};screws.push(sc);alive.add(sc.id);return sc});
 plates.push(p);L.plates=plates;sDirty=true;return p}
function lowestLayer(){let m=Infinity;for(const q of plates)if(q.state!=='gone'&&q.state!=='fall'&&q.layer<m)m=q.layer;return m}
// ---- refill: one new plate at the very bottom (lowest z), only where it is 100% hidden. Targets thin spots (only one plate above) first
// grid points near the board frame, the tube funnel or the sign weigh more: they have the fewest neighbours to hide new plates under
let eW=null;function edgeW(){if(!eW){const G=measGrid();eW=new Float32Array(G.length);for(let i=0;i<G.length;i++){const[x,y]=G[i];
  let m=Math.min(x-BRD.x0,BRD.x1-x,y-BRD.y0,BRD.y1-y);if(y>TZ.y0-110)m=Math.min(m,Math.max(TZ.x0-x,x-TZ.x1,0)+Math.max(TZ.y0-y,0));if(x>SIGNZ.x0-110&&x<SIGNZ.x1+110)m=Math.min(m,Math.max(y-SIGNZ.y1,0)+Math.max(SIGNZ.x0-x,x-SIGNZ.x1,0));
  eW[i]=m<70?2.5:m<130?1.6:1}}return eW}
// budget: a plate buried deep under >=3 others everywhere it lies can be taken out silently (it is 100% hidden) to make room where it is needed
function recycleStep(minD){minD=minD||4;const{G,d}=depthMap(solid);let best=null,bl=Infinity;
 for(const p of plates){if(p.state!=='fixed'||p.layer>=bl)continue;let ok=true,any=false;for(const i of cellsOf(p,8)){any=true;if(d[i]<minD){ok=false;break}}
  if(!ok||!any)continue;if(!(p.ns?fullyHidden(p,6,3):fullyHidden(p,6)))continue;best=p;bl=p.layer}
 if(!best)return false;best.state='gone';for(const s of best.screws)alive.delete(s.id);E.stats.recycled=(E.stats.recycled||0)+1;sDirty=true;return true}
// a plank lying along the nearest edge (frame, tube funnel, sign), its screw line as close to that edge as screws may go
function edgeSnap(p,cx,cy){if(p.kind!=='plank')return;const k=SR+5,c=[[cx-BRD.x0,'L'],[BRD.x1-cx,'R'],[cy-BRD.y0,'T'],[BRD.y1-cy,'B']];
 if(cy>TZ.y0-140){if(cx<TZ.x0)c.push([TZ.x0-cx,'tl']);else if(cx>TZ.x1)c.push([cx-TZ.x1,'tr']);else c.push([TZ.y0-cy,'tt'])}
 if(cx>SIGNZ.x0-140&&cx<SIGNZ.x1+140&&cy<SIGNZ.y1+140)c.push([cy-SIGNZ.y1,'sb']);
 c.sort((a,b)=>a[0]-b[0]);const e=c[0][1],j=(Math.random()-.5)*.06;p.L=Math.max(p.L,380);const hl=p.L/2-p.W/2,ex=hl-(40+Math.random()*80);p.screws=[{lx:-ex,ly:0},{lx:ex,ly:0}];
 if(e==='L'){p.a=Math.PI/2+j;p.x=BRD.x0+k+Math.random()*6;p.y=cy}else if(e==='R'){p.a=Math.PI/2+j;p.x=BRD.x1-k-Math.random()*6;p.y=cy}
 else if(e==='T'){p.a=j;p.y=BRD.y0+k+Math.random()*6;p.x=cx}else if(e==='B'){p.a=j;p.y=BRD.y1-k-Math.random()*6;p.x=cx}
 else if(e==='tt'){p.a=j;p.y=TZ.y0-p.W/2-4-Math.random()*6;p.x=cx}else if(e==='tl'){p.a=Math.PI/2+j;p.x=TZ.x0-p.W/2-4-Math.random()*6;p.y=cy}
 else if(e==='tr'){p.a=Math.PI/2+j;p.x=TZ.x1+p.W/2+4+Math.random()*6;p.y=cy}else{p.a=j;p.y=SIGNZ.y1+p.W/2-2+Math.random()*6;p.x=cx}}
function refillStep(maxLive){const r=refillStep0(maxLive);occC=null;return r}
function refillStep0(maxLive){const live=liveCount();if(live>=maxLive){if(!recycleStep(5))return false}occC=plates.filter(solid).map(q=>[q,pBox(q)]);
 const{G,d,who}=depthMap(solid);const pool=[];for(let i=0;i<G.length;i++)if(d[i]>=1&&d[i]<=4)pool.push(i);if(!pool.length)return false;
 // urgency: thin points first, and among them the ones whose cover is about to go (few screws left)
 const urg=i=>{const q=who[i];const n=q?q.screws.filter(s=>alive.has(s.id)).length:3;return(5-d[i])*3+(3-Math.min(3,n))+Math.random()};
 const E2=edgeW();pool.sort((a,b)=>urg(b)*E2[b]-urg(a)*E2[a]);const W=[0,8,4,2,1];
 let best=null,bs=0;
 for(let t=0;t<26;t++){const i=pool[Math.min(pool.length-1,Math.floor(Math.pow(Math.random(),2.2)*pool.length))];const[cx,cy]=G[i];
  const p=randPlate(cx,cy,t%2?60:110);const q=who[i];
  // half of the planks follow the plate that covers the spot (they tuck under it much more often)
  // tuck: a slightly narrower plate lying exactly under the plate that covers the spot (works even where only ONE plate covers the area, e.g. along the frame)
  if(q&&t%3===0){const u=(Math.random()-.5);if(q.kind==='plank'&&q.L>=250){const L=Math.max(200,Math.min(q.L-24,200+Math.random()*(q.L-200)));const off=u*(q.L-L-24);
     // near the frame the tuck may also sit shifted sideways (the part past the frame is clipped away); its screws stay on the covering plate's centre line
     const W=Math.max(60,q.W-8),e=L/2-W/2,sh=Math.random()<.5?0:(Math.random()-.5)*(q.W-8);const[ox,oy]=rot(off,sh,q.a);Object.assign(p,{kind:'plank',W,L,a:q.a,x:q.x+ox,y:q.y+oy,screws:[{lx:-e,ly:-sh},{lx:e,ly:-sh}]})}
   else if(q.kind==='disc'&&q.R>=58){const r=q.R-6;Object.assign(p,{kind:'disc',R:r,a:Math.random()*6.28,x:q.x+u*3,y:q.y+(Math.random()-.5)*3,screws:[{lx:-r*.5,ly:0},{lx:r*.5,ly:0}]})}}
  // near the frame / tube / sign: planks lie along that edge, hugging it (edges thin out first otherwise)
  else if(t%3===1&&E2[i]>1)edgeSnap(p,cx,cy);
  if(!plateOk(p,[]))continue;
  let sc=0;for(const k of cellsOf(p,0)){const v=d[k];if(v>=6)sc-=.6;else if(v>=1&&v<=4)sc+=W[v]*E2[k]}
  if(sc<=bs)continue;if(!fullyHidden(p,22,1.5))continue;best=p;bs=sc}
 // final acceptance on a fine grid
 if(best&&fullyHidden(best,5,1.5)&&fullyHiddenStrict(Object.assign(best,{layer:-1e9,ns:true}))){const p=best,low=lowestLayer(),sd=sDirty;addPlate(p,Math.min(--E.low,low-1),'fixed');sDirty=sd;// 100% hidden: no need to repaint the static layer now, the next repaint picks it up
  // self-check: lowest z + fully occluded at spawn (counted, shown in HKGame._dbg().stats)
  E.stats.spawns++;if(!(p.layer<low))E.stats.zViol++;if(!fullyHiddenStrict(p))E.stats.visSpawn++;return true}
 E.stats.waits++;return false}
function liveCount(){let n=0;for(const p of plates)if(p.state==='fixed'||p.state==='hang'||p.state==='drop')n++;return n}
function landPlate(p){if(p.screws.filter(s=>alive.has(s.id)).length===1)startHang(p,p.screws.find(s=>alive.has(s.id)),true)}
function markSeen(){for(const s of screws)if(!s.seen&&alive.has(s.id)&&plates[s.plate].state!=='gone'&&!covered(s))s.seen=1}
function exposedNow(){return screws.filter(s=>alive.has(s.id)&&plates[s.plate].state!=='drop'&&!covered(s))}
function safeMove(){if(tube.length<4)return true;const top=tube[tube.length-1];return exposedNow().some(s=>s.color===top)}
function endlessTick(dt){E.t+=dt;E.spawnT-=dt;
 if((E.msT=(E.msT||0)+dt)>.08){E.msT=0;markSeen()}// lock colours of anything that has been on screen, even for a moment (swinging plates)
 if(E.spawnT<=0){const calm=!flights.some(f=>f.ph!=='done')&&!plates.some(p=>p.state==='fall');E.spawnT=calm?.07:.15;// refill only in calm frames (never during tap/roll/clear/fall animations)
if(!refillStep(380)&&(E.rc=(E.rc||0)+1)%3===0)recycleStep(6)}
 if(tube.length>=4&&!flights.some(f=>f.ph!=='done')&&!safeMove()){E.deadT=(E.deadT||0)+dt;if(E.deadT>1&&!E.deadCounted){E.deadCounted=true;E.stats.dead++}}else{E.deadT=0;E.deadCounted=false}}
// initial board: built bottom-up-dense: keep adding plates on top until EVERY point of the board has >=3 plates above the wood
function buildInitial(){for(const _ of buildInitialG());}
// same build, as a generator so it can run in small slices while the menu is idle (no long main-thread task on mode entry)
function* buildInitialG(){let guard=0;const target=5;
 while(guard++<900&&liveCount()<260){const{G,d}=depthMap(q=>q.state!=='gone');const low=[];for(let i=0;i<G.length;i++)if(d[i]<target)low.push(i);if(!low.length)break;
  const used=liveScrewPos();let best=null,bs=-1;
  const E2=edgeW();for(let t=0;t<40;t++){const i=low[Math.floor(Math.random()*low.length)];const p=randPlate(G[i][0],G[i][1],120);if(t%2&&E2[i]>1)edgeSnap(p,G[i][0],G[i][1]);if(!plateOk(p,used))continue;
   let sc=0;for(const j of cellsOf(p,0)){if(d[j]<target)sc+=(d[j]===0?3:d[j]===1?2:1)*E2[j];else sc-=.4}if(sc>bs){bs=sc;best=p}}
  if(best)addPlate(best,++E.top,'fixed');yield}
 // first look: plain random colours (hard start: no guaranteed pairs)
 const ex=exposedNow();const pal=endlessPalette();ex.forEach(s=>{s.color=pal[Math.floor(Math.random()*pal.length)];s.seen=1})}
function resetEndless(){mode='endless';scr.classList.add('endless');applyGeo('endless');lvNo=0;mGrid=null;eW=null;gIdx=null;
 const pal=ENDLESS_TYPES.slice(0,8);for(let i=pal.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pal[i],pal[j]]=[pal[j],pal[i]]}
 E={score:0,vida:0,best:save().endBest|0,combo:0,lastClear:0,t:0,spawnT:.5,low:100000,top:100000,pal:pal.concat(ENDLESS_TYPES.slice(8)),shown:-1,mult:1,stats:{spawns:0,zViol:0,visSpawn:0,waits:0,reveals:0,dead:0,orderViol:0}};
 plates=[];screws=[];L={plates,screws:[],plan:[]};alive=new Set();tube=[];vt=[];flights=[];parts=[];pending=[];busy=false;over=false;won=false;removed=0;progShown=0;tapSeq=0;landSeq=0;winT=-1}
function setupEndless(pre){if(pre){mode='endless';scr.classList.add('endless');applyGeo('endless');({plates,screws,L,alive,E}=pre);E.best=save().endBest|0;E.t=0;E.spawnT=.5}else{resetEndless();buildInitial()}
 sDirty=!(pre&&pre.drawn);dynDirty=true;tDirty=true;boosters={clear:3,shuf:3};hintT=0;hintOn=false;lastTap=performance.now();
 updUI(true);['#gWin','#gLose','#gPause','#gOver'].forEach(q=>$(q).classList.add('hidden'));scr.classList.remove('won');st.classList.remove('happy');clearTimeout(winTimer);stopConf();
 ui.querySelector('.gtitle').classList.remove('pop');void ui.offsetWidth;ui.querySelector('.gtitle').classList.add('pop')}
function setScoreText(){if(E.shown===E.score)return;E.shown=E.score;$('#gLv').textContent='∞ Skor: '+E.score}
function scoreClear(){const now=performance.now();E.combo=now-E.lastClear<3200?E.combo+1:1;E.lastClear=now;E.mult=Math.min(5,1+(E.combo-1)*.5);
 const pts=Math.round(10*E.mult);E.score+=pts;setScoreText();popText('+'+pts+(E.combo>1?'  KOMBO x'+E.mult:''),TUBE.x,TB.y0-70,E.combo>1);bumpSign()}
function scoreDrop(p){E.score+=5;setScoreText();popText('+5',p.x,p.y-30,false)}
function bumpSign(){const e=$('#gLv');e.classList.remove('bump');void e.offsetWidth;e.classList.add('bump')}
const POPS=[];const lastPop={};function popText(t,x,y,big){const k=Math.round(x)+'|'+Math.round(y),o=lastPop[k];if(o&&o.isConnected)o.remove();const d=document.createElement('div');lastPop[k]=d;d.className='gpop'+(big?' big':'');d.textContent=t;d.style.left=x+'px';d.style.top=y+'px';ui.appendChild(d);setTimeout(()=>d.remove(),1100)}
let comboShown='';function drawCombo(){const now=performance.now();const left=E.combo>1?Math.max(0,1-(now-E.lastClear)/3200):0;
 const w=left.toFixed(2);if(w!==lastW){lastW=w;FILL.style.transform='scaleX('+w+')'}const pc=left>0?'x'+E.mult:'';if(pc!==lastPc){lastPc=pc;PCT.textContent=pc}}
function showOver(){paused=true;const sv=save();const nb=E.vida>(sv.endBest|0);if(nb){sv.endBest=E.vida}sv.endScore=Math.max(sv.endScore|0,E.score);
 try{HKRank.ensure(sv);sv.wendBest=Math.max(sv.wendBest|0,E.vida);persist();HKRank.submit&&HKRank.submit(sv)}catch(e){}
 $('#goScore').textContent=E.score;$('#goVida').textContent=E.vida;$('#goBest').textContent=(sv.endBest|0)+' vida';$('#goNew').classList.toggle('hidden',!nb);
 const p=$('#gOver');p.classList.remove('hidden');void p.offsetWidth;p.classList.add('on');if(nb)setTimeout(()=>{SFX.cheer()},300)}
// ---- endless pre-warm: while the menu is idle, build the first endless board in ~5 ms slices; entering Sonsuz Mod then costs almost nothing
let PRE=null,preTok=0,preT=0;
function cancelPre(){preTok++;PRE=null;clearTimeout(preT)}
function prewarmEndless(delay){clearTimeout(preT);preT=setTimeout(()=>{if(PRE||isOpen())return;const tok=++preTok;resetEndless();const g=buildInitialG();
 const step=()=>{if(tok!==preTok)return;const t=performance.now();while(performance.now()-t<5){if(g.next().done){PRE={plates,screws,L,alive,E};preT=setTimeout(()=>warmSprites(tok),30);return}}preT=setTimeout(step,24)};step()},delay==null?1500:delay)}
// then pre-render what the first frame needs (plate + screw + tube sprites) in slices too, and the SFX buffers
function warmSprites(tok){if(tok!==preTok||!PRE||isOpen())return;try{layout()}catch(e){}
 const jobs=[()=>{try{fxSprites()}catch(e){}},()=>{try{tubeSprites()}catch(e){}}];for(const c of new Set(PRE.E.pal))jobs.push(()=>screwSprite(c));for(const p of PRE.plates)if(!p.ns)jobs.push(()=>plateSprite(p));jobs.push(()=>{try{prewarmSfx()}catch(e){}});
 jobs.push(()=>{if(tok!==preTok||!PRE)return;renderStatic(performance.now(),Infinity,Infinity);lastMinAct='Infinity|Infinity';PRE.drawn=true});
 let i=0;const step=()=>{if(tok!==preTok||isOpen())return;const t=performance.now();while(i<jobs.length&&performance.now()-t<5)jobs[i++]();if(i<jobs.length)preT=setTimeout(step,24)};step()}
function startEndless(){const was=isOpen();const pre=PRE;preTok++;PRE=null;clearTimeout(preT);try{prewarmSfx()}catch(e){}if(window.HKMap&&HKMap.isOpen())HKMap.close();try{H().gameMusic&&H().gameMusic()}catch(e){}
 HKScr.show(scr);layout();setupEndless(pre);paused=false;if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}}
// ---------------- wiring ----------------
const press=el=>HKScr.press(el);
['#gbClear','#gbShuf','#gPauseBtn','.gpbtn'].forEach(q=>document.querySelectorAll(q).forEach(press));
$('#gbClear').addEventListener('click',()=>{SFX.click();useClear(false)});
$('#gbShuf').addEventListener('click',()=>{SFX.click();useShuf()});
$('#gPauseBtn').addEventListener('click',()=>{SFX.click();back()});
$('#gpResume').addEventListener('click',()=>{SFX.click();hidePanel($('#gPause'));paused=false;duckM(false);lastTap=performance.now()});
$('#gpRestart').addEventListener('click',()=>{SFX.click();duckM(false);hidePanel($('#gPause'),()=>{restart();paused=false})});
$('#gpMusic').addEventListener('click',()=>{SFX.click();try{const on=!H().musicOn;H().setMusic(on);if(on){H().gameMusic();duckM(true)}}catch(e){}updMus()});press($('#gpMusic'));
$('#gpMenu').addEventListener('click',()=>{SFX.click();hidePanel($('#gPause'));exit(false)});
$('#glRetry').addEventListener('click',()=>{SFX.click();hidePanel($('#gLose'),()=>{restart();paused=false})});
$('#glClear').addEventListener('click',()=>{SFX.click();if(boosters.clear<=0){H().toast&&H().toast('İzle / satın al — yakında! 🎬');return}useClear(true)});
$('#glMenu').addEventListener('click',()=>{SFX.click();hidePanel($('#gLose'));exit(true)});
$('#gwNext').addEventListener('click',()=>{SFX.click();hidePanel($('#gWin'),()=>{scr.classList.remove('won');setupLevel(lvNo+1);paused=false})});
['#goRetry','#goMenu'].forEach(q=>press($(q)));
$('#goRetry').addEventListener('click',()=>{SFX.click();hidePanel($('#gOver'),()=>{restart();paused=false})});
$('#goMenu').addEventListener('click',()=>{SFX.click();hidePanel($('#gOver'));exit(false)});
$('#gwMap').addEventListener('click',()=>{SFX.click();hidePanel($('#gWin'));exit(true)});
addEventListener('resize',()=>{if(isOpen())layout()});
function start(n){const was=isOpen();cancelPre();try{prewarmSfx()}catch(e){}if(window.HKMap&&HKMap.isOpen())HKMap.close();try{H().gameMusic&&H().gameMusic()}catch(e){}
 HKScr.show(scr);layout();setupLevel(n||Math.max(1,save().lv|0||1));paused=false;if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}}
function exit(toMap){paused=true;HKScr.hide(scr,()=>{cancelAnimationFrame(raf);raf=0;prewarmEndless(1200)});try{H().startMusic&&H().startMusic()}catch(e){}try{H().refresh&&H().refresh()}catch(e){}
 if(toMap===true&&window.HKMap)HKMap.open({from:lvNo})}
function back(){if(!isOpen())return false;const P=$('#gPause');if(won&&$('#gWin').classList.contains('hidden')&&winT>0){clearTimeout(winTimer);st.classList.remove('happy');exit(true);return true}if(!$('#gWin').classList.contains('hidden')){hidePanel($('#gWin'));exit(true);return true}
 if(!$('#gLose').classList.contains('hidden')){hidePanel($('#gLose'));exit(true);return true}
 if(!$('#gOver').classList.contains('hidden')){hidePanel($('#gOver'));exit(false);return true}
 if(!P.classList.contains('hidden')){hidePanel(P);paused=false;duckM(false);return true}paused=true;updMus();duckM(true);P.classList.remove('hidden');void P.offsetWidth;P.classList.add('on');return true}
const duckM=on=>{try{H().duck(on)}catch(e){}};
function updMus(){const on=(()=>{try{return H().musicOn}catch(e){return true}})();const b=$('#gpMusic');b.classList.toggle('off',!on);b.querySelector('span').textContent=on?'MÜZİK: AÇIK':'MÜZİK: KAPALI'}
const isOpen=()=>scr.classList.contains('on');
setTimeout(()=>{try{prefetch(Math.max(1,save().level|0||1))}catch(e){}},1200);
// decode the two big game backgrounds once, off the transition (kept referenced so the decoded bitmap stays cached)
const BGDEC=['media/game/endless_bg.jpg','media/game/game_bg.jpg'].map(u=>{const i=new Image();i.decoding='async';i.src=u;return i});
setTimeout(()=>{BGDEC.forEach(i=>{if(i.decode)i.decode().catch(()=>{})})},1200);
setTimeout(()=>{try{prewarmEndless(0)}catch(e){}},2500);
window.HKGame={start,startEndless,back,isOpen,prefetch,get mode(){return mode},_dbg:()=>({get pre(){return !!PRE},hist:()=>{const{d}=depthMap(solid);const h=[0,0,0,0,0,0,0];for(const v of d)h[Math.min(6,v)]++;return h},refill:m=>refillStep(m),holes:()=>{const{G,d}=depthMap(q=>q.state!=='gone'&&q.state!=='fall');const e=edgeW();const r={};const pts=[];for(let i=0;i<G.length;i++)if(!d[i]){r[e[i]]=(r[e[i]]||0)+1;pts.push(G[i])}return{r,n:G.length,pts}},diag:()=>{const G=measGrid(),used=liveScrewPos();const r={n:0,brd:0,scr:0,hid22:0,hid8:0,ok:0,live:liveCount()};for(let t=0;t<2000;t++){const g=G[Math.floor(Math.random()*G.length)];const p=randPlate(g[0],g[1],90);r.n++;const ws=p.screws.map(s=>{const[rx,ry]=rot(s.lx,s.ly,p.a);return[p.x+rx,p.y+ry]});if(!plateOk(p,[])){r.brd++;continue}if(!plateOk(p,used)){r.scr++;continue}if(!fullyHidden(p,22)){r.hid22++;continue}if(!fullyHidden(p,8)){r.hid8++;continue}r.ok++}return r},get fit(){return fit},get dpr(){return dpr},get over(){return over},cv:[cvS,cvD,cvA],cov:()=>mode==='endless'?boardCover():0,get stats(){return E&&E.stats},get E(){return E},depthMap,fullyHidden,measGrid,BRD,SIGNZ,TZ,CLIPS,screwSprite,get res(){return res},L,plates,screws,tube,get vt(){return vt},get flights(){return flights},alive,tap,useClear,useShuf,pick,screwWorld,covered,showWin,openWin,setupLevel,get paused(){return paused},set paused(v){paused=v}})};
})();
