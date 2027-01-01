'use strict';
// Hayvanları Kurtar 3.0 — portrait gameplay (space board). Physics: phys3.js (planck). Same HKGame API as 2.x.
(()=>{
const $=s=>document.querySelector(s);
const H=()=>window.__HK||{};
const K3=window.HK3;const{SR,HIT,BOARD,screwXY,coversPt,seg}=K3;
const CW=1080,CH=2411;
const scr=$('#scrGame'),st=$('#gstage'),ui=$('#gui'),cv=$('#gcv'),g=cv.getContext('2d');
const wstage=$('#gwStage'),wvid=$('#gwVid');
const TUBE={x:540,slots:[2205,2128,2051,1974,1897],entry:1868,R:36};
const CAGES=[[79,1182],[79,1393],[79,1679],[975,1274],[988,1538],[988,1758]];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>1-Math.pow(1-t,3),easeIn=t=>t*t;
let res=1,dpr=1,fit={s:1,ox:0,oy:0};const sprites={screw:{},bar:{},shadow:{},tube:{}};
// ---- shared from 2.x (colours, symbols, audio synth, screw heads) ----
const COLORS={red:'#E64037',blue:'#1E63E9',green:'#44D488',yellow:'#FFD21F',brown:'#6B3A1A',pink:'#FF70BC',white:'#F2F2F2',black:'#1A1A1E',candy:'#E64037',hazard:'#FFD21F',polka:'#1E63E9',checker:'#44D488'};
// two-tone patterned heads: every one has a white badge with its own dark symbol, so it can never be mistaken for the solid colour
const PATTERN={candy:{b:'#FFFFFF',k:'stripe'},hazard:{b:'#16161A',k:'stripe'},polka:{b:'#FFFFFF',k:'dots'},checker:{b:'#16161A',k:'check'}};
// each colour also carries its own head symbol so colours can never be confused
const ENDLESS_TYPES=['red','blue','green','yellow','brown','pink','white','black','candy','hazard','polka','checker'];
const SYMBOL={red:'cross',blue:'circle',green:'tri',yellow:'star',brown:'square',pink:'heart',white:'dot',black:'diamond',candy:'arrow',hazard:'bolt',polka:'clover',checker:'hex'};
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
function screwSprite(color,RR){RR=RR||SR;const key=color+'@'+res+'@'+RR;if(sprites.screw[key])return sprites.screw[key];
 const R=RR,pad=10,sz=Math.ceil((R+pad)*2*res),c=document.createElement('canvas');c.width=c.height=sz;const g=c.getContext('2d');g.scale(res,res);g.translate(R+pad,R+pad);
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
// ---------------- layout: portrait stage 1080x2411, cover; never crop the pause/sign/boosters ----------------
const MUST={x0:16,x1:1064,y0:96,y1:2398};
function layout(){const vw=innerWidth,vh=innerHeight;let s=Math.max(vw/CW,vh/CH);
 if((MUST.x1-MUST.x0)*s>vw||(MUST.y1-MUST.y0)*s>vh)s=Math.min(vw/(MUST.x1-MUST.x0),vh/(MUST.y1-MUST.y0));
 let ox=vw/2-CW/2*s,oy=vh/2-CH/2*s;
 if(MUST.y0*s+oy<0)oy=-MUST.y0*s;if(MUST.y1*s+oy>vh)oy=vh-MUST.y1*s;
 if(mode==='duel'&&duel){const top=Math.round(vh*duel.topFrac+Math.min(vh*.072,vw*.13)),bh=vh-top,DR=DUEL_R;const qw=duel.quad?vw/2:vw,qx=duel.quad?vw/4:vw/2;s=Math.min(qw/(DR.x1-DR.x0),bh/(DR.y1-DR.y0));ox=qx-(DR.x0+DR.x1)/2*s;oy=top+bh/2-(DR.y0+DR.y1)/2*s}
 fit={s,ox,oy};const tf=`translate(${ox}px,${oy}px) scale(${s})`;st.style.transform=tf;ui.style.transform=tf;wstage.style.transform=tf;
 dpr=Math.min(devicePixelRatio||1,2.5);if(vw*vh*dpr*dpr>3.2e6)dpr=Math.sqrt(3.2e6/(vw*vh));
 cv.width=Math.round(vw*dpr);cv.height=Math.round(vh*dpr);cv.style.width=vw+'px';cv.style.height=vh+'px';
 const nr=Math.round(s*dpr*100)/100;if(nr!==res){res=nr;sprites.screw={};sprites.bar={};sprites.shadow={};sprites.tube={}}dirty=true}
// ---------------- sprites: metal bars with a neon slot (like the reference), soft shadow, tube screws ----------------
const TINTS={steel:['#f4f7ff','#c5cde2','#8d97b5','#58617f','#7fe3ff'],ice:['#e6f6ff','#a9d6f5','#5b9bd2','#2e5f93','#6fd2ff'],lav:['#f3ecff','#cdbcf0','#9b84cf','#62509a','#c79bff']};
const TK=Object.keys(TINTS);
function capsule(c,hl,r){c.beginPath();c.moveTo(-hl,-r);c.lineTo(hl,-r);c.arc(hl,0,r,-Math.PI/2,Math.PI/2);c.lineTo(-hl,r);c.arc(-hl,0,r,Math.PI/2,Math.PI*1.5);c.closePath()}
function barSprite(p){const key=p.L+'|'+p.tint+'|'+p.screws.map(s=>s.lx|0).join(',');let o=sprites.bar[key];if(o)return o;
 const pad=8,L=p.L,W=p.W,c=document.createElement('canvas');c.width=Math.ceil((L+pad*2)*res);c.height=Math.ceil((W+pad*2)*res);const x=c.getContext('2d');x.scale(res,res);x.translate(pad+L/2,pad+W/2);
 const hl=(L-W)/2,r=W/2,T=TINTS[p.tint];
 capsule(x,hl,r);x.fillStyle='#161b33';x.fill();
 const gr=x.createLinearGradient(0,-r,0,r);gr.addColorStop(0,T[0]);gr.addColorStop(.28,T[1]);gr.addColorStop(.72,T[2]);gr.addColorStop(1,T[3]);capsule(x,hl,r-4);x.fillStyle=gr;x.fill();
 // brushed streaks
 x.save();capsule(x,hl,r-4);x.clip();x.globalAlpha=.10;for(let i=0;i<26;i++){const yy=-r+Math.random()*W;x.fillStyle=Math.random()<.5?'#fff':'#000';x.fillRect(-hl-r,yy,L,1)}x.restore();
 // bevel
 x.lineWidth=3;x.strokeStyle='rgba(255,255,255,.55)';x.beginPath();x.moveTo(-hl,-r+7);x.lineTo(hl,-r+7);x.stroke();
 x.lineWidth=2.5;x.strokeStyle='rgba(0,0,20,.35)';x.beginPath();x.moveTo(-hl,r-6);x.lineTo(hl,r-6);x.stroke();
 // neon slot between the outermost screw holes
 const sx=-hl+SR*1.05,ex=hl-SR*1.05;
 if(ex-sx>24){const sh=W*.24;x.beginPath();x.roundRect(sx,-sh,ex-sx,sh*2,sh);x.fillStyle='#1a2142';x.fill();x.lineWidth=2;x.strokeStyle='rgba(0,0,0,.45)';x.stroke();
  x.save();x.shadowColor=T[4];x.shadowBlur=16;const ng=x.createLinearGradient(0,-sh,0,sh);ng.addColorStop(0,'rgba(255,255,255,.95)');ng.addColorStop(.5,T[4]);ng.addColorStop(1,'rgba(40,80,200,.8)');
  x.beginPath();x.roundRect(sx+6,-sh*.5,ex-sx-12,sh,sh*.5);x.fillStyle=ng;x.fill();x.restore();
  x.globalAlpha=.6;x.fillStyle='#fff';x.fillRect(sx+12,-sh*.42,(ex-sx)*.35,2.5);x.globalAlpha=1;
  // a middle screw sits on a metal bridge over the slot
  for(const s of p.screws)if(Math.abs(s.lx)<hl-4){x.beginPath();x.arc(s.lx,0,SR*1.02,0,7);x.fillStyle=gr;x.fill();x.lineWidth=2;x.strokeStyle='rgba(0,0,30,.35)';x.stroke()}}
 // screw holes
 for(const s of p.screws){x.beginPath();x.arc(s.lx,0,SR*.62,0,7);const hg=x.createRadialGradient(s.lx,-6,2,s.lx,0,SR*.62);hg.addColorStop(0,'#05070f');hg.addColorStop(1,'#2a3152');x.fillStyle=hg;x.fill();
  x.lineWidth=3;x.strokeStyle='rgba(255,255,255,.5)';x.beginPath();x.arc(s.lx,0,SR*.62+2,.2,Math.PI-.2);x.stroke()}
 capsule(x,hl,r-1.5);x.lineWidth=3;x.strokeStyle='#0e1226';x.stroke();
 o={c,ox:pad+L/2,oy:pad+W/2};sprites.bar[key]=o;return o}
function shadowSprite(p){const key=p.L+'|'+p.W;let o=sprites.shadow[key];if(o)return o;const pad=34,c=document.createElement('canvas');c.width=Math.ceil((p.L+pad*2)*res);c.height=Math.ceil((p.W+pad*2)*res);
 const x=c.getContext('2d');x.scale(res,res);x.translate(pad+p.L/2,pad+p.W/2);x.filter=`blur(${Math.max(1,10*res)}px)`;capsule(x,(p.L-p.W)/2,p.W/2-2);x.fillStyle='rgba(4,6,20,.55)';x.fill();
 o={c,ox:pad+p.L/2,oy:pad+p.W/2};sprites.shadow[key]=o;return o}
function tubeSprite(color){const key=color;let o=sprites.tube[key];if(o)return o;const R=TUBE.R,hs=screwSprite(color,R);const c=document.createElement('canvas');const w=(R*2+24),h=(R*3.4+20);c.width=Math.ceil(w*res);c.height=Math.ceil(h*res);
 const x=c.getContext('2d');x.scale(res,res);const cx=w/2,cy=R+10;const base=COLORS[color]||'#888';
 // threaded shank under the head
 for(let i=0;i<5;i++){const yy=cy+R*.55+i*R*.34;x.beginPath();x.ellipse(cx,yy,R*.42-i*1.2,R*.17,0,0,7);x.fillStyle=shade(base,-.18-i*.05);x.fill();x.lineWidth=1.6;x.strokeStyle=shade(base,-.55);x.stroke();x.beginPath();x.ellipse(cx,yy-2,R*.3-i,R*.07,0,Math.PI,0);x.strokeStyle='rgba(255,255,255,.45)';x.stroke()}
 x.drawImage(hs.c,cx-hs.o,cy-hs.o,hs.c.width/res,hs.c.height/res);o={c,ox:cx,oy:cy};sprites.tube[key]=o;return o}
let bg=g;const blit=(o,x,y,a,sc,al)=>{const ox=o.ox!=null?o.ox:o.o,oy=o.oy!=null?o.oy:o.o;const g=bg;g.save();g.translate(x,y);if(a)g.rotate(a);if(sc&&sc!==1)g.scale(sc,sc);if(al!=null&&al<1)g.globalAlpha=al;g.drawImage(o.c,-ox,-oy,o.c.width/res,o.c.height/res);g.restore()};
// ---------------- state ----------------
const newSeed=()=>((Date.now()*7+Math.floor(Math.random()*1e6))&0xffffff)|1;let nextRun=newSeed();let mode='level',lvNo=1,endN=1,runSeed=nextRun,board=null,LVL=null,tube=[],vt=[],flights=[],fx=[],fallers=[],busyGen=0;
let pendIns=[],removedN=0,insLog=[],introEnd=2,shufVer=0;const SCACHE={key:'',c:null,x:null};let paused=true,over=false,won=false,dirty=true,raf=0,last=0,acc=0,tapSeq=0,landSeq=0,boosters={clear:2,shuf:2},usedBoost=0,introT=0,hitT=0,alarm=0,winSeq=null,screwsRun=0;

// ---------------- levels (worker, prefetched) ----------------
// 3.0.6 hang fix: every request is bounded (worker deadline + timeout), a dead worker is respawned and its jobs released,
// failed results are not cached, and setup() falls back to a pre-verified level after a short watchdog -> the board always appears
let W=null;const pend=new Map(),cache=new Map();let reqId=0;
const GEN_BUDGET=9000;   // max worker time for one level (incl. queue wait)
function mkWorker(){try{const w=new Worker('level-worker3.js');w.onmessage=e=>{const{id,lv}=e.data;const p=pend.get(id);if(p){pend.delete(id);p(lv)}};
 w.onerror=ev=>{try{ev.preventDefault&&ev.preventDefault()}catch(e){}if(W===w){W=null;try{w.terminate()}catch(e){}}for(const[id,p]of pend){p(null)}pend.clear()};return w}catch(e){return null}}
W=mkWorker();
function genKey(D,seed){return D.toFixed(2)+'|'+seed}
// 3.0.9 instant entry: every finished level is kept in memory (done) and in localStorage, keyed by generator version + D + seed,
// so entering a level never waits for the worker. Bump GENV whenever phys3.js generation changes (old entries are then ignored).
const GENV='g308',LSK='vk_lvcache_v1',LSMAX=8,done=new Map();
function lsRead(){try{const o=JSON.parse(localStorage.getItem(LSK)||'null');return o&&o.v===GENV&&Array.isArray(o.e)?o:{v:GENV,e:[]}}catch(e){return{v:GENV,e:[]}}}
function lsGet(k){try{const o=lsRead();const it=o.e.find(x=>x[0]===k);return it?it[1]:null}catch(e){return null}}
function lsPut(k,lv){try{const o=lsRead();o.e=o.e.filter(x=>x[0]!==k);o.e.push([k,lv]);while(o.e.length>LSMAX)o.e.shift();
  for(;;){try{localStorage.setItem(LSK,JSON.stringify(o));break}catch(e){if(o.e.length<=1){break}o.e.shift()}}}catch(e){}}
function keep(k,lv,persistIt){if(!lv)return;done.set(k,lv);if(done.size>12)done.delete(done.keys().next().value);if(persistIt!==false)lsPut(k,lv)}
// a ready level right now (memory, then localStorage); clones so a played board never mutates the stored one
function readyLevel(D,seed){const k=genKey(D,seed);let lv=done.get(k);if(!lv){lv=lsGet(k);if(lv)done.set(k,lv)}return lv?JSON.parse(JSON.stringify(lv)):null}
function hasReady(D,seed){const k=genKey(D,seed);if(done.has(k))return true;try{return !!lsGet(k)}catch(e){return false}}
function getLevel(D,seed){const k=genKey(D,seed);if(cache.has(k))return cache.get(k);
 if(hasReady(D,seed)){const pr=Promise.resolve(readyLevel(D,seed));cache.set(k,pr);return pr}
 const pr=new Promise(res=>{if(!W)W=mkWorker();if(!W){res(null);return}const id=++reqId;pend.set(id,res);
  try{W.postMessage({id,D,seed,until:Date.now()+GEN_BUDGET})}catch(e){pend.delete(id);res(null);return}
  setTimeout(()=>{if(pend.has(id)){pend.delete(id);res(null);/* worker stuck: replace it */if(!pend.size&&W){try{W.terminate()}catch(e){}W=null}}},GEN_BUDGET+4000)});
 pr.then(lv=>{if(!lv){if(cache.get(k)===pr)cache.delete(k);return}if(!done.has(k))keep(k,JSON.parse(JSON.stringify(lv)))});
 cache.set(k,pr);if(cache.size>10)cache.delete(cache.keys().next().value);return pr}
// pre-verified fallback levels (levels-fallback.js): same difficulty band, solvable, instant
function fallbackLevel(D,seed){const P=window.HK_POOL||{};let kind,key;if(D<0){kind='e';key=Math.min(30,-D)}else if(D>=1000){kind='m';key=Math.min(80,D-1000)}else{kind='m';key=Math.max(1,Math.min(10,Math.round(D)))}
 let arr=P[kind]&&P[kind][key];for(let k=key;(!arr||!arr.length)&&k>0;k--)arr=P[kind]&&P[kind][k];if(!arr||!arr.length)return null;
 const o=JSON.parse(JSON.stringify(arr[(seed>>>0)%arr.length]));o.L.plates.forEach(p=>{if(p.W==null)p.W=K3.PW});(o.inserts||[]).forEach(i=>{if(i.p.W==null)i.p.W=K3.PW});o.D=D;o.seed=seed;o.fallback=1;return o}
const wait=ms=>new Promise(r=>setTimeout(()=>r(null),ms));
const advSeed=lv=>lv*1009+7,endSeed=n=>runSeed*131+n*17;
// Macera: 1-10 unchanged (classic generator); 11+ use the crowded layered engine with a steep ramp (D=1000+lv)
const macD=lv=>lv<=10?K3.advD(lv):1000+lv;
// endless levels (3.0.2) use the crowded layered generator: D<0 means endless level -D
function levelParams(){return mode==='endless'?[-endN,endSeed(endN)]:[macD(lvNo),advSeed(lvNo)]}
function prefetchNext(){if(mode==='endless')getLevel(-(endN+1),endSeed(endN+1));else getLevel(macD(lvNo+1),advSeed(lvNo+1))}
// ---------------- setup ----------------
function resetVisual(){comboReset();tube=[];vt=[];flights=[];fx=[];fallers=[];over=false;won=false;tapSeq=landSeq=0;boosters={clear:2,shuf:2};usedBoost=0;alarm=0;winSeq=null;updUI();scr.classList.remove('won');
 ['#gLose','#gPause','#gOver'].forEach(q=>$(q).classList.add('hidden'));hideWin(true)}
let setupT=0;
async function setup(){if(mode==='duel')return setupDuel();if(mode==='daily')return setupDaily();const my=++busyGen;resetVisual();board=null;LVL=null;dirty=true;updLv();setupT=performance.now();
 const[D,seed]=levelParams();const k=genKey(D,seed);
 let lv=readyLevel(D,seed);
 if(!lv){getLevel(D,seed);/* keep generating in the background for next time */lv=fallbackLevel(D,seed);
  if(lv){keep(k,JSON.parse(JSON.stringify(lv)));cache.set(k,Promise.resolve(lv))}}   // restart/retry/reopen replays the same board
 // only if the fallback pool script is still loading (very first instant after a cold start): empty board frame, no text, until either is ready
 for(let t=0;!lv&&t<160;t++){await wait(50);if(my!==busyGen)return;lv=readyLevel(D,seed)||fallbackLevel(D,seed);if(lv&&lv.fallback){keep(k,JSON.parse(JSON.stringify(lv)));cache.set(k,Promise.resolve(lv))}}
 if(!lv){for(let i=1;!lv&&i<3;i++){lv=await Promise.race([getLevel(D,seed+i*7919),wait(4000)]);if(my!==busyGen)return}}
 if(!lv){H().toast&&H().toast(TL('Bölüm hazırlanamadı'));return}
 try{LVL=lv;board=new K3.Board(lv.L)}catch(e){console.warn('board',e);cache.delete(k);done.delete(k);const fb=fallbackLevel(D,seed);if(!fb||lv.fallback){board=null;H().toast&&H().toast(TL('Bölüm hazırlanamadı'));return}lv=fb;LVL=lv;board=new K3.Board(lv.L);keep(k,JSON.parse(JSON.stringify(fb)));cache.set(k,Promise.resolve(lv))}
 if(mode!=='endless'){boosters={clear:2,shuf:2};updUI()}
 const R=K3.rng(seed^0x5bd1);const isc=Math.min(1,20/Math.max(1,board.plates.length));introEnd=board.plates.length*isc*.06+.6;SCACHE.key='';board.plates.forEach((p,i)=>{p.tint=TK[Math.floor(R()*TK.length)];p.intro=i*isc;p.src=i});
 pendIns=(lv.inserts||[]).slice();removedN=0;insLog=[];tryInserts();
 introT=performance.now();paused=false;dirty=true;try{warm()}catch(e){}prefetchNext();preloadWin()}
// watchdog: a visible game screen without a board for >8s regenerates (covers any lost promise / flag)
setInterval(()=>{try{if(isOpen()&&!board&&setupT&&performance.now()-setupT>8000){setupT=performance.now();setup()}}catch(e){}},1000);
// hidden bottom inserts (endless): added under everything only while existing static bars hide the spot completely; never in front
function tryInserts(){if(!board)return;while(pendIns.length&&pendIns[0].at<=removedN){const it=pendIns[0];
  if(board.canInsert(it.p)){const srcI=1000+((LVL&&LVL.inserts?LVL.inserts.length:pendIns.length)-pendIns.length);pendIns.shift();if(window.__insHook)window.__insHook('before');const q=board.addPlate(it.p);q.src=srcI;q.tint=TK[(q.id*7)%TK.length];q.intro=-1000;try{barSprite(q);for(const sc of q.screws){screwSprite(sc.color,SR);tubeSprite(sc.color)}}catch(e){}insLog.push({at:it.at,n:removedN,ok:1});dirty=true;if(window.__insHook)window.__insHook('after')}
  else if(removedN>it.at+6){pendIns.shift();insLog.push({at:it.at,n:removedN,ok:0})}else break}}
function warm(){for(const p of board.plates){barSprite(p);shadowSprite(p);for(const s of p.screws){screwSprite(s.color,SR);tubeSprite(s.color)}}}
function updLv(){if(mode==='duel')return;try{$('#glMenu').textContent=mode==='daily'?TL('MENÜ'):TL('HARİTA')}catch(e){}if(mode==='daily'){$('#gLv').textContent='📅 '+TL('Günlük');return}$('#gLv').textContent=(mode==='endless'?'∞ ':'')+'Lv. '+(mode==='endless'?endN:lvNo);}
function updUI(){$('#bcN').textContent=boosters.clear;$('#bsN').textContent=boosters.shuf;$('#gbClear').classList.toggle('empty',boosters.clear<=0);$('#gbShuf').classList.toggle('empty',boosters.shuf<=0)}
// ---------------- input ----------------
function toStage(e){return[(e.clientX-fit.ox)/fit.s,(e.clientY-fit.oy)/fit.s]}
function pick(x,y){if(!board)return null;let best=null,bd=1e9,blocked=null,bb=1e9;
 for(const s of board.screws){if(!s||!s.alive)continue;const p=board.plates[s.plate];if(p.state==='gone')continue;const[sx,sy]=screwXY(p,s);const d=Math.hypot(sx-x,sy-y);if(d>HIT)continue;
  if(board.covered(s)){if(p.insert&&board.hiddenSpot(p))continue;if(d<bb){bb=d;blocked=s}}else if(d<bd){bd=d;best=s}}
 return best||(blocked&&bb<SR?{blocked}:null)}
cv.addEventListener('pointerdown',e=>{if(paused||over||won||!board)return;if(mode==='duel'&&(!duel||duel.locked))return;const[x,y]=toStage(e);const s=pick(x,y);if(!s)return;
 if(s.blocked){const p=board.plates[s.blocked.plate];const[sx,sy]=screwXY(p,s.blocked);fx.push({k:'deny',x:sx,y:sy,t:0});SFX.nope();vib(15);dirty=true;return}tap(s)});
function tap(s){const p=board.plates[s.plate];const[sx,sy]=screwXY(p,s);board.removeScrew(s.id);screwsRun++;removedN++;tryInserts();
 const r=K3.pushTube(tube,s.color);const f={color:s.color,x0:sx,y0:sy,t:0,seq:++tapSeq,ph:'up',clear:r.clear,over:r.over,after:r.tube.slice(),before:tube.slice(),rot:Math.random()*6};
 tube=r.over?tube.concat([s.color]):r.tube;flights.push(f);SFX.unscrew();vib(12);
 const sv=save();sv.screws=(sv.screws|0)+1;sv.wscrews=(sv.wscrews|0)+1;dirty=true}
// ---------------- flights: twist out -> arc to the tube mouth -> drop to the slot ----------------
function updFlights(dt){for(const f of flights){f.t+=dt;
 if(f.ph==='up'&&f.t>=.13){f.ph='fly';f.t=0}
 else if(f.ph==='fly'&&f.t>=.42){f.ph='wait';f.t=0}
 if(f.ph==='wait'&&landSeq===f.seq-1){f.ph='drop';f.t=0;const n=f.before.length;f.slot=Math.min(n,4);f.dur=.12+.035*(4-f.slot)}
 if(f.ph==='drop'&&f.t>=f.dur){f.ph='done';land(f)}}
 flights=flights.filter(f=>f.ph!=='done')}
// 3.5.0 combo chain: pairs cleared within COMBO_MS of the previous one build x2..x5
const COMBO_MS=2000,COMBO_MAX=5,CCOL=['#ffcf2e','#ffcf2e','#7dff6a','#5ad8ff','#ff8a3d','#ff5ad2'];let combo={n:0,t:0,best:0},shakeT=0;
const cEl=$('#gCombo');
function comboMult(){return combo.n>=2&&performance.now()-combo.t<=COMBO_MS?Math.min(COMBO_MAX,combo.n):0}
function comboReset(){combo.n=0;combo.t=0;if(cEl)cEl.classList.remove('on')}
function comboHit(){const t=performance.now();combo.n=t-combo.t<=COMBO_MS?combo.n+1:1;combo.t=t;const m=Math.min(COMBO_MAX,combo.n);combo.best=Math.max(combo.best,m);
 if(m<2)return 0;
 fx.push({k:'combo',m,t:0,x:TUBE.x,y:TUBE.entry-120});burst(TUBE.x,TUBE.entry-60,CCOL[m],m>=4?14:9,m>=4?520:420);shakeT=performance.now()+(m>=4?260:180);
 if(cEl){cEl.querySelector('b').textContent='x'+m;cEl.style.setProperty('--cc',CCOL[m]);cEl.classList.remove('on','hit');void cEl.offsetWidth;cEl.classList.add('on','hit')}
 try{SFX.clear()}catch(e){}vib(m>=4?[15,20,25]:18);return m}
function land(f){landSeq=f.seq;SFX.drop(Math.min(3,f.slot));
 if(f.clear&&!(mode==='duel'&&duel&&duel.ended)){const m=comboHit();if(m){if(mode==='duel'&&duel)duel.score+=m>=3?1:0;else if(mode==='endless')screwsRun+=(m-1)*2}}
 if(f.clear&&mode==='duel'&&duel&&!duel.ended){duel.score++;try{duel.cb.score&&duel.cb.score(duel.score)}catch(e){}}
 if(f.clear){const top=vt[vt.length-1];fx.push({k:'pop',color:f.color,y:TUBE.slots[f.slot],y2:TUBE.slots[Math.max(0,f.slot-1)],t:0,c2:top?top.color:f.color});vt=f.after.map(c=>({color:c,sq:0}));setTimeout(()=>{SFX.clear();vib(25)},60)}
 else{vt=f.over?f.before.concat([f.color]).map(c=>({color:c,sq:0})):f.after.map(c=>({color:c,sq:0}));if(vt.length)vt[vt.length-1].sq=1}
 if(f.over&&!over&&mode==='duel'){over=true;SFX.lose();vib([40,60,40]);duelNext('over',1100)}
 else if(f.over&&!over){over=true;SFX.lose();vib([40,60,40]);setTimeout(showLose,700)}
 alarm=vt.length>=4?1:vt.length===3?.5:0;dirty=true}
// ---------------- fx ----------------
function burst(x,y,col,n,sp){for(let i=0;i<n;i++){const a=Math.random()*6.283,v=(sp||380)*(.4+Math.random()*.8);fx.push({k:'spark',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-120,t:0,life:.45+Math.random()*.4,col,r:4+Math.random()*7})}}
function updFx(dt){for(const o of fx){o.t+=dt;if(o.k==='spark'){o.x+=o.vx*dt;o.y+=o.vy*dt;o.vy+=900*dt;o.vx*=.98}}
 fx=fx.filter(o=>o.k==='combo'?o.t<.9:o.k==='spark'?o.t<o.life:o.k==='pop'?o.t<.38:o.k==='deny'?o.t<.5:o.k==='glint'?o.t<o.life:o.t<1);
 for(const o of fallers){o.t+=dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.vy+=1500*dt;o.a+=o.va*dt}fallers=fallers.filter(o=>o.t<.75)}
function boardEvents(){if(!board.events.length)return;for(const e of board.events){if(e.k==='hit'){const n=performance.now();if(n-hitT>110){hitT=n;SFX.plate();vib(6)}}
 else if(e.k==='out'){const p=e.p;fallers.push({p,x:p.x,y:p.y,a:p.a,vx:p.vx||0,vy:Math.max(200,p.vy||0),va:(p.va||0)*.6,t:0});SFX.swing()}}board.events.length=0}
// ---------------- boosters ----------------
function useClear(){if(boosters.clear<=0){H().toast&&H().toast(TL('Temizle hakkın bitti'));SFX.nope();return false}if(paused&&!over||won||!board)return false;if(!tube.length&&!flights.length){SFX.nope();return false}
 boosters.clear--;usedBoost++;updUI();SFX.boost();vib(30);vt.forEach((v,i)=>burst(TUBE.x,TUBE.slots[i],COLORS[v.color]||'#fff',10,300));
 flights.forEach(f=>{f.ph='done';landSeq=Math.max(landSeq,f.seq)});flights=[];landSeq=tapSeq;tube=[];vt=[];alarm=0;dirty=true;return true}
function useShuf(){if(boosters.shuf<=0){H().toast&&H().toast(TL('Karıştır hakkın bitti'));SFX.nope();return}if(paused||over||won||!board)return;
 const live=board.screws.filter(s=>s&&s.alive);if(live.length<2)return;const vis=live.filter(s=>!board.covered(s));const cols=live.map(s=>s.color);let best=null,bs=-1;
 for(let t=0;t<30;t++){const c=cols.slice();for(let i=c.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[c[i],c[j]]=[c[j],c[i]]}const m=new Map();live.forEach((s,i)=>m.set(s,c[i]));
  const cnt={};vis.forEach(s=>{const k=m.get(s);cnt[k]=(cnt[k]||0)+1});let sc=0;const top=tube[tube.length-1];if(top&&cnt[top])sc+=5;for(const k in cnt)if(cnt[k]>=2)sc+=1;sc+=Math.random()*.5;if(sc>bs){bs=sc;best=m}}
 boosters.shuf--;usedBoost++;shufVer++;updUI();SFX.shuffle();vib(30);best.forEach((c,s)=>{s.color=c;const p=board.plates[s.plate];const[x,y]=screwXY(p,s);fx.push({k:'glint',x,y,t:0,life:.5})});dirty=true}
// ---------------- render ----------------
function needDraw(){return dirty||flights.length||fx.length||fallers.length||(board&&board.moving())||alarm>0||(board&&performance.now()-introT<1800)||(!board&&isOpen())||winSeq}
function render(now){if(!needDraw())return;dirty=false;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);{let sx=0,sy=0;const sl=shakeT-now;if(sl>0){const a=sl/26;sx=Math.sin(now*.11)*a;sy=Math.cos(now*.13)*a;dirty=true}g.setTransform(dpr*fit.s,0,0,dpr*fit.s,dpr*(fit.ox+sx),dpr*(fit.oy+sy))}
 if(board){const it=(now-introT)/1000;
  // shadows first (all bars cast on the metal board), then bars in layer order with their screws
  g.save();g.beginPath();g.rect(BOARD.x0-20,BOARD.y0-60,BOARD.x1-BOARD.x0+40,BOARD.y1-BOARD.y0+140);g.clip();
  const inter=board.sheetGap<99;if(!inter)for(const p of board.plates){if(p.state==='gone')continue;const k=clamp((it-p.intro*.06)/.32,0,1);if(k<=0)continue;blit(shadowSprite(p),p.x+9,p.y+15,p.a,1,k*.9)}g.restore();
  const drawP=p=>{const k=clamp((it-p.intro*.06)/.32,0,1);if(k<=0)return;const sc=lerp(1.12,1,ease(k));
   if(inter&&!p.insert)blit(shadowSprite(p),p.x+8,p.y+13,p.a,1,k*.75);
   blit(barSprite(p),p.x,p.y,p.a,sc,k);
   const ks=clamp((it-p.intro*.06-.22)/.28,0,1);if(ks>0)for(const s of p.screws){if(!s.alive)continue;const[x,y]=screwXY(p,s);const o=screwSprite(s.color,SR);blit(o,x,y,(1-ease(ks))*-3,lerp(.6,1,ease(ks)),ks)}};
  const list=board.drawList||board.plates;
  // crowded endless boards: still bars below the lowest moving bar are cached in one bitmap (redrawn only when something changes)
  if(inter&&it>introEnd){let minDyn=1e9;for(const p of list)if((p.state==='pivot'||p.state==='free')&&p.body&&!p.frozen&&p.layer<minDyn)minDyn=p.layer;
   const isSt=p=>p.state==='fixed'||((p.state==='pivot'||p.state==='free')&&p.frozen);
   const key=board.ver+'|'+minDyn+'|'+cv.width+'x'+cv.height+'|'+fit.s+'|'+fit.ox+'|'+fit.oy+'|'+shufVer;
   if(key!==SCACHE.key){if(!SCACHE.c){SCACHE.c=document.createElement('canvas');SCACHE.x=SCACHE.c.getContext('2d')}if(SCACHE.c.width!==cv.width||SCACHE.c.height!==cv.height){SCACHE.c.width=cv.width;SCACHE.c.height=cv.height}
    SCACHE.x.setTransform(1,0,0,1,0,0);SCACHE.x.clearRect(0,0,SCACHE.c.width,SCACHE.c.height);SCACHE.x.setTransform(dpr*fit.s,0,0,dpr*fit.s,dpr*fit.ox,dpr*fit.oy);bg=SCACHE.x;
    try{for(const p of list)if(p.state!=='gone'&&isSt(p)&&p.layer<minDyn)drawP(p)}finally{bg=g}SCACHE.key=key}
   g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(SCACHE.c,0,0);g.restore();
   for(const p of list)if(p.state!=='gone'&&!(isSt(p)&&p.layer<minDyn))drawP(p)}
  else for(const p of list)if(p.state!=='gone')drawP(p);
  // a bar is drawn over lower bars' screws automatically (layer order). Pivot pins drawn by their plate.
 }
 /* 3.0.9: no 'Bölüm hazırlanıyor' text ever; the (rare) boardless instant shows just the empty board frame */
 // falling bars come off the board toward the viewer
 for(const o of fallers){const k=o.t/.75;blit(barSprite(o.p),o.x,o.y,o.a,1+k*.45,1-easeIn(k));}
 drawTube(now);
 // screws in flight
 for(const f of flights){let x,y,sc=1,a=f.rot;
  if(f.ph==='up'){const k=f.t/.13;x=f.x0;y=f.y0-k*14;sc=1+k*.12;a+=k*5}
  else if(f.ph==='fly'||f.ph==='wait'){const k=f.ph==='wait'?1:ease(f.t/.42);const cx=(f.x0+TUBE.x)/2,cy=Math.min(f.y0,TUBE.entry)-260;
   x=(1-k)*(1-k)*f.x0+2*(1-k)*k*cx+k*k*TUBE.x;y=(1-k)*(1-k)*(f.y0-14)+2*(1-k)*k*cy+k*k*TUBE.entry;sc=lerp(1.12,TUBE.R/SR,k);a+=k*9}
  else{const k=easeIn(Math.min(1,f.t/f.dur));x=TUBE.x;y=lerp(TUBE.entry,TUBE.slots[f.slot],k);sc=TUBE.R/SR}
  if(f.ph==='drop'){blit(tubeSprite(f.color),x,y,0,1)}else blit(screwSprite(f.color,SR),x,y,a,sc)}
 // fx
 for(const o of fx)if(o.k==='combo'){const k=o.t/.9,sc=k<.18?.4+k/.18*.8:1.2-Math.min(.2,(k-.18)*.5);g.save();g.globalAlpha=k>.7?1-(k-.7)/.3:1;g.translate(o.x,o.y-k*90);g.scale(sc,sc);
  g.font='120px Luckiest, sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=22;g.strokeStyle='#3b1d0b';const tx=TL('KOMBO')+' x'+o.m;g.strokeText(tx,0,10);g.fillStyle=CCOL[o.m];g.fillText(tx,0,0);g.restore()}
 for(const o of fx){if(o.k==='spark'){const k=o.t/o.life;g.globalAlpha=1-k;g.fillStyle=o.col;g.beginPath();g.arc(o.x,o.y,o.r*(1-k*.5),0,7);g.fill();g.globalAlpha=1}
  else if(o.k==='deny'){const k=o.t/.5;g.strokeStyle=`rgba(255,60,60,${1-k})`;g.lineWidth=8;g.beginPath();g.arc(o.x+Math.sin(k*40)*6*(1-k),o.y,SR+6+k*10,0,7);g.stroke()}
  else if(o.k==='glint'){const k=o.t/o.life;g.save();g.globalAlpha=1-k;g.fillStyle='#fff';g.translate(o.x,o.y);g.rotate(k*2);for(let i=0;i<4;i++){g.rotate(Math.PI/2);g.beginPath();g.moveTo(0,-SR*(.6+k));g.lineTo(6,0);g.lineTo(-6,0);g.fill()}g.restore()}
  else if(o.k==='star'){const k=o.t/o.life;g.save();g.translate(o.x,o.y);g.rotate(o.r+k*2);g.globalAlpha=k<.2?k/.2:1-(k-.2)/.8;const z=o.z*(k<.3?k/.3:1);g.fillStyle='#fff';g.shadowColor=o.col;g.shadowBlur=18;
   g.beginPath();for(let i=0;i<8;i++){const rr=i%2?z*.25:z,aa=i*Math.PI/4;g.lineTo(Math.cos(aa)*rr,Math.sin(aa)*rr)}g.fill();g.restore()}}
}
function drawTube(now){const pulse=alarm?(.5+.5*Math.sin(now/120))*alarm:0;
 if(pulse>0){g.save();g.globalAlpha=pulse*.45;const gr=g.createLinearGradient(0,1930,0,2240);gr.addColorStop(0,'rgba(255,40,40,0)');gr.addColorStop(1,'rgba(255,40,40,1)');g.fillStyle=gr;g.beginPath();g.moveTo(498,1940);g.lineTo(584,1940);g.lineTo(598,2236);g.lineTo(484,2236);g.fill();g.restore()}
 const now2=now;vt.forEach((v,i)=>{let sc=1,y=TUBE.slots[Math.min(i,4)];if(v.sq>0){sc=1+v.sq*.12;v.sq=Math.max(0,v.sq-.12);dirty=true}g.save();g.translate(TUBE.x,y);g.scale(1+(sc-1),1-(sc-1)*.8);g.translate(-TUBE.x,-y);blit(tubeSprite(v.color),TUBE.x,y,0,1);g.restore()});
 for(const o of fx)if(o.k==='pop'){const k=o.t/.38;const sc=1+k*.5;g.save();g.globalAlpha=1-k;blit(tubeSprite(o.color),TUBE.x,o.y,0,sc);blit(tubeSprite(o.c2),TUBE.x,o.y2,0,sc);g.restore();
  if(!o.b){o.b=1;burst(TUBE.x,(o.y+o.y2)/2,COLORS[o.color]||'#fff',18,420)}}}
// ---------------- main loop ----------------
const PERF={step:0,render:0,frames:0};
function frame(t){raf=requestAnimationFrame(frame);const dt=Math.min(.05,(t-last)/1000||0);last=t;PERF.frames++;const a0=performance.now();
 if(!paused&&board){acc+=dt;let n=0;while(acc>=1/60&&n<4){board.step(1/60);acc-=1/60;n++}if(n>=4)acc=0;boardEvents()}PERF.step+=performance.now()-a0;
 if(!paused||winSeq){updFlights(dt);updFx(dt)}
 if(board&&!won&&!over&&board.done()&&!flights.length&&!fallers.length){if(mode==='duel'){won=true;SFX.cheer();vib([20,30,20]);duelNext('clear',650)}else if(mode==='daily'){won=true;paused=true;SFX.cheer();vib([20,30,20]);setTimeout(()=>{try{daily&&daily.cb.win&&daily.cb.win()}catch(e){}},500)}else startWin()}
 if(winSeq)winTick(t);const a1=performance.now();render(t);PERF.render+=performance.now()-a1}
// ---------------- 3.2.0 daily challenge: one date-seeded, pre-verified board for everybody ----------------
let daily=null;
function dailyLevel(day){let h=7;for(const c of String(day))h=Math.imul(h^c.charCodeAt(0),0x01000193)>>>0;h=dhash(h,77);
 const P=window.HK_POOL&&HK_POOL.e;if(!P)return null;const key=16+(h%7);const arr=P[key]||P[20];if(!arr||!arr.length)return null;
 const o=JSON.parse(JSON.stringify(arr[(h>>>5)%arr.length]));o.L.plates.forEach(p=>{if(p.W==null)p.W=K3.PW});(o.inserts||[]).forEach(i=>{if(i.p.W==null)i.p.W=K3.PW});o.daily=day;o.key=key;o.seed=h;return o}
function setupDaily(){const my=++busyGen;resetVisual();board=null;LVL=null;dirty=true;updLv();setupT=performance.now();
 const go=lv=>{LVL=lv;board=new K3.Board(lv.L);const R=K3.rng((lv.seed|1)^0x2c1b);const isc=Math.min(1,20/Math.max(1,board.plates.length));introEnd=board.plates.length*isc*.06+.6;SCACHE.key='';
  board.plates.forEach((p,i)=>{p.tint=TK[Math.floor(R()*TK.length)];p.intro=i*isc;p.src=i});pendIns=(lv.inserts||[]).slice();removedN=0;insLog=[];tryInserts();
  introT=performance.now();paused=false;dirty=true;try{warm()}catch(e){}};
 const lv=dailyLevel(daily.day);if(lv){go(lv);return}
 (async()=>{for(let t=0;t<200;t++){await wait(50);if(my!==busyGen||!daily)return;const l=dailyLevel(daily.day);if(l){go(l);return}}})()}
function startDaily(o){daily={day:o.day,cb:o.cb||{}};mode='daily';hideWin(true);['#gLose','#gPause','#gOver'].forEach(q=>$(q).classList.add('hidden'));
 scr.classList.remove('duel');document.body.classList.remove('duel');if(isOpen()){layout();setup()}else open()}
// ---------------- 3.1.0 duel: same pre-verified hard level sequence on both phones, own board below, mirror above ----------------
let duel=null;const DUEL_R={x0:150,x1:930,y0:560,y1:2262};
const GHOST_R={x0:BOARD.x0-70,x1:BOARD.x1+70,y0:BOARD.y0-46,y1:BOARD.y1+190};
function dhash(seed,k){let h=((seed|0)^Math.imul(k+1,0x9E3779B1))>>>0;h=Math.imul(h^(h>>>16),0x45d9f3b)>>>0;h=Math.imul(h^(h>>>16),0x45d9f3b)>>>0;return(h^(h>>>16))>>>0}
// level k of a match: endless pool bands 24-30 (120-140 screws, the hardest pre-verified boards), identical on both phones
function duelLevel(seed,k){const P=window.HK_POOL&&HK_POOL.e;if(!P)return null;const h=dhash(seed,k);const key=24+(h%7);const arr=P[key]||P[30];if(!arr||!arr.length)return null;
 const o=JSON.parse(JSON.stringify(arr[(h>>>4)%arr.length]));o.L.plates.forEach(p=>{if(p.W==null)p.W=K3.PW});(o.inserts||[]).forEach(i=>{if(i.p.W==null)i.p.W=K3.PW});o.duel=1;o.key=key;return o}
function setupDuel(){const my=++busyGen;resetVisual();board=null;LVL=null;dirty=true;setupT=performance.now();
 const go=lv=>{LVL=lv;board=new K3.Board(lv.L);const R=K3.rng((dhash(duel.seed,duel.k)|1)^0x5bd1);const isc=Math.min(1,20/Math.max(1,board.plates.length));introEnd=board.plates.length*isc*.06+.6;SCACHE.key='';
  board.plates.forEach((p,i)=>{p.tint=TK[Math.floor(R()*TK.length)];p.intro=i*isc;p.src=i});pendIns=(lv.inserts||[]).slice();removedN=0;insLog=[];tryInserts();
  introT=performance.now();paused=false;dirty=true;try{warm()}catch(e){}};
 const lv=duelLevel(duel.seed,duel.k);if(lv){go(lv);return}
 (async()=>{for(let t=0;t<200;t++){await wait(50);if(my!==busyGen||!duel)return;const l=duelLevel(duel.seed,duel.k);if(l){go(l);return}}})()}
function duelNext(why,ms){const d=duel;try{d.cb.level&&d.cb.level(d.k+1,why)}catch(e){}setTimeout(()=>{if(duel!==d||d.ended)return;d.k++;setup()},ms)}
function startDuel(o){duel={seed:o.seed|0,k:0,score:0,locked:true,ended:false,cb:o.cb||{},topFrac:o.topFrac||.36,quad:!!o.quad};mode='duel';
 hideWin(true);['#gLose','#gPause','#gOver'].forEach(q=>$(q).classList.add('hidden'));scr.classList.add('duel');document.body.classList.add('duel');
 if(isOpen()){layout();setup()}else open()}
function duelGo(){if(duel)duel.locked=false}
function duelStop(){if(duel){duel.locked=true;duel.ended=true}}
function endDuel(toMenu){if(mode!=='duel')return;duel=null;mode='level';scr.classList.remove('duel');document.body.classList.remove('duel');if(toMenu!==false)exit(false);else layout()}
// what the opponent's phone needs to mirror this board: per bar [source,x,y,angle*1000,alive-screw mask,tint] in draw order + the tube
function duelSnap(){if(!board||!duel)return null;const P=[];for(const p of(board.drawList||board.plates)){if(p.state==='gone'||p.src==null)continue;let m=0;p.screws.forEach((s,i)=>{if(s.alive)m|=1<<i});
  P.push([p.src,Math.round(p.x),Math.round(p.y),Math.round(p.a*1000),m,Math.max(0,TK.indexOf(p.tint))])}
 return{k:duel.k,p:P,t:vt.map(v=>ENDLESS_TYPES.indexOf(v.color)),c:comboMult()}}
const GH={k:-1,seed:0,pr:null};let ghostBg=null;
function ghostProtos(seed,k){if(GH.k===k&&GH.seed===seed&&GH.pr)return GH.pr;const lv=duelLevel(seed,k);if(!lv)return null;const m=new Map();lv.L.plates.forEach((p,i)=>m.set(i,p));(lv.inserts||[]).forEach((it,j)=>m.set(1000+j,it.p));GH.k=k;GH.seed=seed;GH.pr=m;return m}
// read-only mirror of the opponent's board (same sprites and board art, smaller), interpolated between two snapshots
function drawGhost(ctx,W,Hh,snap,prev,a,seed){ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,Hh);
 if(!ghostBg){ghostBg=new Image();ghostBg.src=HKI18N.asset('media/game/space_bg_duel.webp')}
 const G=GHOST_R,s=Math.min(W/(G.x1-G.x0),Hh/(G.y1-G.y0)),ox=(W-(G.x1-G.x0)*s)/2-G.x0*s,oy=(Hh-(G.y1-G.y0)*s)/2-G.y0*s;ctx.setTransform(s,0,0,s,ox,oy);
 ctx.save();ctx.beginPath();ctx.roundRect(G.x0+8,G.y0+8,G.x1-G.x0-16,G.y1-G.y0-16,46);ctx.clip();
 if(ghostBg.complete&&ghostBg.naturalWidth)ctx.drawImage(ghostBg,0,0,CW,CH);else{ctx.fillStyle='#1a2142';ctx.fillRect(G.x0,G.y0,G.x1-G.x0,G.y1-G.y0)}
 const ty=BOARD.y1+100;ctx.fillStyle='rgba(8,12,34,.88)';ctx.beginPath();ctx.roundRect(BOARD.x0+30,ty-64,BOARD.x1-BOARD.x0-60,128,64);ctx.fill();ctx.lineWidth=6;ctx.strokeStyle='rgba(111,210,255,.8)';ctx.stroke();
 if(snap&&snap.p){const pm=ghostProtos(seed|0,snap.k|0);
  if(pm){const pv=new Map();if(prev&&prev.k===snap.k&&prev.p)for(const r of prev.p)pv.set(r[0],r);const A=clamp(a==null?1:a,0,1);
   const old=bg;bg=ctx;try{
    for(const r of snap.p){if(!Array.isArray(r))continue;const pr=pm.get(r[0]);if(!pr)continue;const q=pv.get(r[0]);const L_=i=>q?q[i]+(r[i]-q[i])*A:r[i];
     const p={L:pr.L,W:pr.W||K3.PW,tint:TK[r[5]|0]||TK[0],screws:pr.screws,x:+L_(1)||0,y:+L_(2)||0,a:(+L_(3)||0)/1000};
     blit(shadowSprite(p),p.x+8,p.y+13,p.a,1,.7);blit(barSprite(p),p.x,p.y,p.a,1,1);
     pr.screws.forEach((sc,i)=>{if(!((r[4]>>i)&1))return;const[sx,sy]=screwXY(p,sc);blit(screwSprite(sc.color,SR),sx,sy,0,1)})}
    const tb=(snap.t||[]).slice(0,5);tb.forEach((c,i)=>{const col=ENDLESS_TYPES[c];if(!col)return;blit(screwSprite(col,SR),BOARD.x0+100+i*((BOARD.x1-BOARD.x0-200)/4),ty,0,1)})}finally{bg=old}}
  if(snap.c>=2){const m=Math.min(COMBO_MAX,snap.c|0);ctx.save();ctx.translate((BOARD.x0+BOARD.x1)/2,BOARD.y1-60);ctx.font='150px Luckiest, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=26;ctx.strokeStyle='#3b1d0b';const tx=TL('KOMBO')+' x'+m;ctx.strokeText(tx,0,12);ctx.fillStyle=CCOL[m];ctx.fillText(tx,0,0);ctx.restore()}}
 ctx.restore()}
// ---------------- lose / endless over ----------------
function showLose(){if(!isOpen())return;paused=true;
 if(mode==='endless'){const sv=save();const nb=endN>(sv.endLv|0);sv.endLv=Math.max(sv.endLv|0,endN);sv.endBest=Math.max(sv.endBest|0,sv.endLv);sv.endScore=Math.max(sv.endScore|0,screwsRun);sv.endCur=endN;sv.endRunSeed=runSeed;sv.endRunScrews=screwsRun;persist();/* losing never resets the endless level */try{HKRank.submit()}catch(e){}try{H().refresh()}catch(e){}
  $('#goScore').textContent='Lv. '+endN;$('#goVida').textContent=screwsRun;$('#goBest').textContent='Lv. '+(sv.endLv|0);$('#goNew').classList.toggle('hidden',!nb);const p=$('#gOver');p.classList.remove('hidden');void p.offsetWidth;p.classList.add('on');return}
 const p=$('#gLose');p.classList.remove('hidden');void p.offsetWidth;p.classList.add('on');$('#glClearN').textContent=boosters.clear;$('#glClear').classList.toggle('empty',boosters.clear<=0)}
function hidePanel(p,cb){p.classList.remove('on');setTimeout(()=>{p.classList.add('hidden');cb&&cb()},250)}
// ---------------- win: our sparkle on the board + cages (with the voice), crossfade into Erol's celebration video ----------------
const WIN={audioLead:2.73,fade:.32};let winBuf=null,winBufP=null,winSrc=null;
function preloadWin(){if(wvid.preload!=='auto'){wvid.preload='auto'}try{if(wvid.readyState<2)wvid.load()}catch(e){}
 if(!winBufP){const a=(()=>{try{return H().ac&&H().ac()}catch(e){return null}})();if(a)winBufP=fetch(HKI18N.en?'media/en/win3/cheer.m4a':'media/win3/sevinme.m4a').then(r=>r.arrayBuffer()).then(b=>new Promise((res,rej)=>a.decodeAudioData(b,res,rej))).then(b=>winBuf=b).catch(()=>{winBufP=null})}}
function startWin(){won=true;paused=true;const sv=save();
 if(mode==='endless'){sv.endCur=endN+1;sv.endRunSeed=runSeed;sv.endRunScrews=screwsRun;sv.endLv=Math.max(sv.endLv|0,endN+1);sv.endBest=Math.max(sv.endBest|0,sv.endLv);sv.endScore=Math.max(sv.endScore|0,screwsRun)}
 else{const first=lvNo>=(sv.lv|0||1);sv.lv=Math.max(sv.lv|0||1,lvNo+1);sv.level=sv.lv;sv.maxLv=Math.max(sv.maxLv|0,sv.lv);sv.wmaxLv=Math.max(sv.wmaxLv|0,sv.lv);
  if(first){if(!Array.isArray(sv.rescued))sv.rescued=[];for(let i=0;i<6;i++){const id='lv'+lvNo+'_'+i;if(!sv.rescued.includes(id))sv.rescued.push(id)}}sv.best=Math.max(sv.best|0,sv.lv-1)}
 persist();try{HKRank.submit()}catch(e){}try{H().refresh()}catch(e){}
 try{H().duck&&H().duck(true)}catch(e){}
 // voice + cheering (continuous audio track from 1.6s of the source)
 try{const a=H().ac&&H().ac();if(a&&winBuf&&(save().set||{}).sound!==false){winSrc=a.createBufferSource();winSrc.buffer=winBuf;const gn=a.createGain();gn.gain.value=1;winSrc.connect(gn).connect(a.destination);winSrc.start()}else SFX.win()}catch(e){}
 vib([30,40,60]);scr.classList.add('won');winSeq={t0:performance.now(),ph:0,stars:0};try{wvid.currentTime=0}catch(e){}
 tube=[];if(vt.length){vt.forEach((v,i)=>burst(TUBE.x,TUBE.slots[i],COLORS[v.color]||'#fff',8,260));vt=[]}}
function winTick(now){const t=(now-winSeq.t0)/1000;
 // sparkles: board, cages and the sign while the voice says it
 if(t<WIN.audioLead&&Math.random()<.55){const r=Math.random();let x,y,col;if(r<.45){x=BOARD.x0+Math.random()*(BOARD.x1-BOARD.x0);y=BOARD.y0+Math.random()*(BOARD.y1-BOARD.y0);col='#ffe27a'}else{const c=CAGES[Math.floor(Math.random()*6)];x=c[0]+(Math.random()-.5)*120;y=c[1]+(Math.random()-.5)*160;col='#9ff0ff'}
  fx.push({k:'star',x,y,t:0,life:.6+Math.random()*.5,z:18+Math.random()*26,r:Math.random()*3,col})}
 if(t>WIN.audioLead-WIN.fade*.2&&winSeq.ph===0){winSeq.ph=1;const w=$('#gWin');w.classList.remove('hidden');void w.offsetWidth;w.classList.add('vid');
  const p=wvid.play();if(p&&p.catch)p.catch(()=>{wvid.classList.add('still')})}
 if(winSeq.ph===1&&(wvid.ended||t>WIN.audioLead+2.8)){winSeq.ph=2;showWinUI()}}
function showWinUI(){const w=$('#gWin');const st=usedBoost===0?3:usedBoost<=2?2:1;
 $('#gwLv').textContent=(mode==='endless'?'∞ Lv. '+endN:'Lv. '+lvNo)+TL(' tamamlandı!');
 w.querySelectorAll('.gwstar').forEach((e,i)=>e.classList.toggle('on',i<st));$('#gwMap').textContent=mode==='endless'?TL('MENÜ'):TL('HARİTA');
 w.classList.add('ui');SFX.cheer();winSeq=null}
function hideWin(now){const w=$('#gWin');w.classList.remove('vid','ui');try{wvid.pause()}catch(e){}if(winSrc){try{winSrc.stop()}catch(e){}winSrc=null}if(now)w.classList.add('hidden');else setTimeout(()=>w.classList.add('hidden'),300);try{H().duck&&H().duck(false)}catch(e){}}
// ---------------- lifecycle ----------------
function start(n){mode='level';lvNo=n||Math.max(1,save().lv|0||1);open()}
function newRun(){runSeed=nextRun;nextRun=newSeed();setTimeout(()=>getLevel(-1,nextRun*131+17),4000);saveRun()}
function saveRun(){const sv=save();sv.endCur=endN;sv.endRunSeed=runSeed;sv.endRunScrews=screwsRun;persist()}
function startEndless(){mode='endless';const sv=save();const c=(sv.endCur==null?sv.endLv:sv.endCur)|0;/* 3.0.0 saves had no endCur: resume at the reached level */
 if(c>1){endN=c;if(sv.endRunSeed)runSeed=sv.endRunSeed|0;else{runSeed=nextRun;nextRun=newSeed()}screwsRun=sv.endRunScrews|0;saveRun()}else{endN=1;screwsRun=0;newRun()}open()}
function open(){try{prewarmSfx()}catch(e){}if(window.HKMap&&HKMap.isOpen())HKMap.close();try{H().gameMusic&&H().gameMusic()}catch(e){}
 document.body.classList.add('ingame');HKScr.show(scr);layout();setup();if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}}
function restart(){if(mode==='endless')saveRun();setup()}
function exit(toMap){paused=true;busyGen++;hideWin(false);document.body.classList.remove('ingame');HKScr.hide(scr,()=>{cancelAnimationFrame(raf);raf=0});try{H().startMusic&&H().startMusic()}catch(e){}try{H().refresh&&H().refresh()}catch(e){}
 if(toMap===true&&window.HKMap)HKMap.open({from:lvNo})}
function next(){hideWin(false);if(mode==='endless'){endN++;saveRun()}else lvNo++;setup()}
function back(){if(!isOpen())return false;if(mode==='duel'){try{return window.HKDuel?HKDuel.back():true}catch(e){return true}}const P=$('#gPause');
 if(won){exit(mode==='level');return true}
 if(!$('#gLose').classList.contains('hidden')){hidePanel($('#gLose'));exit(mode==='level');return true}
 if(!$('#gOver').classList.contains('hidden')){hidePanel($('#gOver'));exit(false);return true}
 if(!P.classList.contains('hidden')){hidePanel(P);paused=false;duckM(false);return true}
 paused=true;updMus();duckM(true);P.classList.remove('hidden');void P.offsetWidth;P.classList.add('on');return true}
const duckM=on=>{try{H().duck(on)}catch(e){}};
function updMus(){const on=(()=>{try{return H().musicOn}catch(e){return true}})();const b=$('#gpMusic');b.classList.toggle('off',!on);b.querySelector('span').textContent=on?TL('MÜZİK: AÇIK'):TL('MÜZİK: KAPALI')}
const isOpen=()=>scr.classList.contains('on');
// ---------------- wiring ----------------
const press=el=>HKScr.press(el);
['#gbClear','#gbShuf','#gPauseBtn','.gpbtn'].forEach(q=>document.querySelectorAll(q).forEach(press));
$('#gbClear').addEventListener('click',()=>{SFX.click();useClear()});
$('#gbShuf').addEventListener('click',()=>{SFX.click();useShuf()});
$('#gPauseBtn').addEventListener('click',()=>{SFX.click();back()});
$('#gpResume').addEventListener('click',()=>{SFX.click();hidePanel($('#gPause'));paused=false;duckM(false)});
$('#gpRestart').addEventListener('click',()=>{SFX.click();duckM(false);hidePanel($('#gPause'),()=>{restart()})});
$('#gpMusic').addEventListener('click',()=>{SFX.click();try{const on=!H().musicOn;H().setMusic(on);if(on){H().gameMusic();duckM(true)}}catch(e){}updMus()});press($('#gpMusic'));
$('#gpMenu').addEventListener('click',()=>{SFX.click();hidePanel($('#gPause'));exit(false)});
$('#glRetry').addEventListener('click',()=>{SFX.click();hidePanel($('#gLose'),()=>restart())});
$('#glClear').addEventListener('click',()=>{SFX.click();if(boosters.clear<=0){H().toast&&H().toast(TL('Temizle hakkın bitti'));return}over=false;useClear();hidePanel($('#gLose'));paused=false});
$('#glMenu').addEventListener('click',()=>{SFX.click();hidePanel($('#gLose'));exit(mode==='level')});
$('#gwNext').addEventListener('click',()=>{SFX.click();next()});
$('#gwMap').addEventListener('click',()=>{SFX.click();exit(mode!=='endless')});
['#goRetry','#goMenu','#gwNext','#gwMap'].forEach(q=>press($(q)));
$('#goRetry').addEventListener('click',()=>{SFX.click();hidePanel($('#gOver'),()=>restart())});
$('#goMenu').addEventListener('click',()=>{SFX.click();hidePanel($('#gOver'));exit(false)});
addEventListener('resize',()=>{if(isOpen())layout()});
function prefetch(n){getLevel(macD(n),advSeed(n))}
function prefetchStart(){try{const sv=save(),c=(sv.endCur==null?sv.endLv:sv.endCur)|0,m=Math.max(1,sv.lv|0||1);
 if(c>1&&sv.endRunSeed){const rs=sv.endRunSeed|0;getLevel(-c,rs*131+c*17);prefetch(m);getLevel(-(c+1),rs*131+(c+1)*17)}else{getLevel(-1,nextRun*131+17);prefetch(m)}
 prefetch(m+1)}catch(e){}}
setTimeout(prefetchStart,600);
window.HKGame={startDaily,dailyLevel,start,startEndless,back,isOpen,prefetch,get mode(){return mode},startDuel,duelGo,duelStop,endDuel,duelSnap,drawGhost,duelLevel,get duel(){return duel},get combo(){return {n:combo.n,m:comboMult(),best:combo.best}},
 _dbg:()=>({get board(){return board},get tube(){return tube},get vt(){return vt},get flights(){return flights},get over(){return over},get won(){return won},get paused(){return paused},set paused(v){paused=v},get lvl(){return LVL},get fit(){return fit},
  tap:id=>{const s=board.screws[id];if(s&&s.alive&&!board.covered(s))tap(s)},useClear,useShuf,screwXY,layout,get insLog(){return insLog},get pendIns(){return pendIns},renderNow:()=>{dirty=true;render(performance.now())},setEndN:n=>{endN=n},get winSeq(){return winSeq},render:()=>{dirty=true},PERF})};
})();
