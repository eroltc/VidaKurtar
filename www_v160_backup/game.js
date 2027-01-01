'use strict';
(()=>{
const W=420,H=861;
const BOARD={x:30,y:312,w:362,h:396};
const COLORS=[
 {n:'mavi',c:'#1e6bff',d:'#03205e',l:'#cfe0ff'},
 {n:'kırmızı',c:'#ff2a2a',d:'#6a0404',l:'#ffd0d0'},
 {n:'sarı',c:'#ffd400',d:'#7a5a00',l:'#fff8c8'},
 {n:'pembe',c:'#ff3fc8',d:'#6a0750',l:'#ffd0f2'},
 {n:'siyah',c:'#111111',d:'#000000',l:'#6a7080',v:'#dfe8f6',rim:1}];
const CV=i=>COLORS[i].v||COLORS[i].c;
const METALS=[['#c9d1dc','#7c8798'],['#e6c27a','#9a7230'],['#d99a73','#8a4a2a'],['#8fb4e6','#3d5f93'],['#d68b98','#86384a'],['#9fd6b2','#3f7a56'],['#bdb2e6','#5a4c94']];
const ANIMALS=[['🐰','Pamuk'],['🐱','Minnoş'],['🐶','Karabaş'],['🐿️','Fındık'],['🐻','Bal'],['🐼','Pofi'],['🦊','Tarçın'],['🐨','Uykucu'],['🐢','Tosbi'],['🐧','Fırfır'],['🦉','Bilge'],['🦔','Diken'],['🐹','Pıtı'],['🐸','Vırak'],['🦁','Yele'],['🐯','Çizgili'],['🐘','Hortum'],['🦒','Uzun'],['🐵','Cıvık'],['🐷','Pembiş'],['🐮','Benekli'],['🐑','Kuzucuk'],['🐴','Rüzgar'],['🦄','Işıltı'],['🐙','Sekiz'],['🐬','Dalga'],['🐳','Mavi'],['🦭','Bıyık'],['🦜','Renkli'],['🦩','Flamingo'],['🦋','Kanat'],['🐞','Uğur'],['🐝','Vızvız'],['🐤','Civciv'],['🦝','Maske'],['🦘','Zıpzıp'],['🦙','Kıvırcık'],['🦥','Yavaş'],['🦦','Oyuncu'],['🦫','Dişli']];
const NLV=ANIMALS.length;
const $=s=>document.querySelector(s);
const cv=$('#c'),ctx=cv.getContext('2d');
const hit=document.createElement('canvas').getContext('2d');
let DPR=1,S=1,OX=0,OY=0,CW=0,CH=0;
// ---------- save ----------
const SKEY='vidakurtar_save_v3';
let save=Object.assign({level:1,max:1,rescued:[],stars:{},jokers:{clear:2,shuffle:2,slot:2},set:{sound:true,music:true,vib:true,fx:true}},JSON.parse(localStorage.getItem(SKEY)||'{}'));
if(save.set.music===undefined)save.set.music=true;
const persist=()=>localStorage.setItem(SKEY,JSON.stringify(save));
// ---------- audio ----------
let AC=null;
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC}
function tone(f,d,type='sine',v=.2,t0=0,f2){const a=ac();if(!a||!save.set.sound)return;const t=a.currentTime+t0,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d+.02)}
let NB=null;
function noise(d,fq,q,v,t0=0){const a=ac();if(!a||!save.set.sound)return;if(!NB){NB=a.createBuffer(1,a.sampleRate,a.sampleRate);const x=NB.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1}const t=a.currentTime+t0,s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=NB;f.type='bandpass';f.frequency.value=fq;f.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f).connect(g).connect(a.destination);s.start(t,Math.random()*.5);s.stop(t+d+.02)}
const SFX={
 unscrew(){for(let i=0;i<5;i++)noise(.03,3200+i*300,8,.35,i*.035);tone(900,.12,'triangle',.06,.0,1800)},
 drop(){tone(1400,.25,'sine',.14);tone(2800,.18,'sine',.05);noise(.04,5000,5,.2)},
 tray(){tone(520,.15,'triangle',.12);noise(.03,2500,4,.2)},
 box(){[784,988,1175].forEach((f,i)=>tone(f,.25,'triangle',.12,i*.07))},
 fall(){noise(.35,700,2,.5);tone(180,.4,'sine',.25,0,60);noise(.5,2600,18,.25,.02)},
 block(){tone(160,.12,'square',.07);noise(.05,400,3,.25)},
 click(){tone(700,.06,'triangle',.1)},
 win(){[523,659,784,1047,1319].forEach((f,i)=>tone(f,.4,'triangle',.13,i*.09));tone(1568,.8,'sine',.08,.5)},
 lose(){[392,330,262].forEach((f,i)=>tone(f,.35,'sawtooth',.06,i*.15))},
 ice(){tone(2400,.12,'sine',.08);noise(.12,6000,3,.3);noise(.08,3000,8,.2,.03)},
 joker(){tone(600,.3,'sine',.12,0,1600);noise(.25,6000,2,.12)}};
const vib=p=>{if(save.set.vib&&navigator.vibrate)try{navigator.vibrate(p)}catch(e){}};
// ---------- utils ----------
const rnd=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const ease={outCubic:t=>1-Math.pow(1-t,3),inOut:t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,outBack:t=>{const c=1.70158;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)}};
const lerp=(a,b,t)=>a+(b-a)*t;
function shuffle(a,r=Math.random){for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
// ---------- textures ----------
const metalCache={};
function mixC(a,b,t){const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));const x=p(a),y=p(b);return 'rgb('+x.map((v,i)=>Math.round(v+(y[i]-v)*t)).join(',')+')'}
function brushed(i){if(metalCache[i])return metalCache[i];const [a,b]=METALS[i];const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');const gr=g.createLinearGradient(0,0,256,256);gr.addColorStop(0,a);gr.addColorStop(1,b);g.fillStyle=gr;g.fillRect(0,0,256,256);for(let k=0;k<1400;k++){const y=Math.random()*256,l=20+Math.random()*160,x=Math.random()*256;g.strokeStyle=Math.random()<.5?`rgba(255,255,255,${Math.random()*.16})`:`rgba(0,0,0,${Math.random()*.13})`;g.lineWidth=Math.random()*1.2+.3;g.beginPath();g.moveTo(x,y);g.lineTo(x+l,y+(Math.random()-.5)*1.5);g.stroke()}return metalCache[i]=c}
// ---------- shapes ----------
const PW=36;
function capsule(p,x1,y1,x2,y2,r){const a=Math.atan2(y2-y1,x2-x1);p.moveTo(x2+Math.cos(a-Math.PI/2)*r,y2+Math.sin(a-Math.PI/2)*r);p.arc(x2,y2,r,a-Math.PI/2,a+Math.PI/2);p.arc(x1,y1,r,a+Math.PI/2,a+Math.PI*1.5);p.closePath()}
function makeShape(type,r){const s={type,segs:[],holes:[]};const h=PW/2;
 if(type==='bar'){const L=110+r()*130;s.segs.push(['cap',-L/2,0,L/2,0]);s.holes.push([-L/2,0],[L/2,0]);if(L>190)s.holes.push([0,0])}
 else if(type==='cross'){const L=120+r()*60;s.segs.push(['cap',-L/2,0,L/2,0],['cap',0,-L/2,0,L/2]);s.holes.push([-L/2,0],[L/2,0],[0,-L/2],[0,L/2])}
 else if(type==='L'){const a=90+r()*60,b=80+r()*50;s.segs.push(['cap',-a/2,-b/2,a/2,-b/2],['cap',-a/2,-b/2,-a/2,b/2]);s.holes.push([a/2,-b/2],[-a/2,b/2],[-a/2,-b/2])}
 else if(type==='disc'){const R=42+r()*26;s.segs.push(['circ',0,0,R]);const n=R>56?4:3,o=r()*6;for(let i=0;i<n;i++)s.holes.push([Math.cos(o+i*Math.PI*2/n)*(R-h),Math.sin(o+i*Math.PI*2/n)*(R-h)])}
 else if(type==='arc'){const R=62+r()*40,sp=Math.PI*(.7+r()*.6),a0=-Math.PI/2-sp/2;s.segs.push(['arc',R,a0,a0+sp]);s.holes.push([Math.cos(a0)*R,Math.sin(a0)*R],[Math.cos(a0+sp)*R,Math.sin(a0+sp)*R],[Math.cos(a0+sp/2)*R,Math.sin(a0+sp/2)*R])}
 else if(type==='tri'){const R=58+r()*20;const pts=[0,1,2].map(i=>[Math.cos(-Math.PI/2+i*2.094)*R,Math.sin(-Math.PI/2+i*2.094)*R]);s.segs.push(['poly',pts]);pts.forEach(p=>s.holes.push([p[0]*.72,p[1]*.72]))}
 return s}
function shapePath(s){const p=new Path2D(),h=PW/2;
 for(const g of s.segs){if(g[0]==='cap')capsule(p,g[1],g[2],g[3],g[4],h);
  else if(g[0]==='circ'){p.moveTo(g[1]+g[3],g[2]);p.arc(g[1],g[2],g[3],0,Math.PI*2)}
  else if(g[0]==='arc'){const [,R,a0,a1]=g;p.moveTo(Math.cos(a0)*(R+h),Math.sin(a0)*(R+h));p.arc(0,0,R+h,a0,a1);p.arc(Math.cos(a1)*R,Math.sin(a1)*R,h,a1,a1+Math.PI);p.arc(0,0,R-h,a1,a0,true);p.arc(Math.cos(a0)*R,Math.sin(a0)*R,h,a0+Math.PI,a0+Math.PI*2);p.closePath()}
  else if(g[0]==='poly'){const pts=g[1];const rr=16;for(let i=0;i<pts.length;i++){const a=pts[(i+pts.length-1)%pts.length],b=pts[i],c=pts[(i+1)%pts.length];const m1=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(i===0)p.moveTo(m1[0],m1[1]);p.arcTo(b[0],b[1],c[0],c[1],rr)}p.closePath()}}
 return p}
function bounds(s){let r=0;for(const g of s.segs){if(g[0]==='cap')r=Math.max(r,Math.hypot(g[1],g[2])+PW/2,Math.hypot(g[3],g[4])+PW/2);else if(g[0]==='circ')r=Math.max(r,g[3]+2);else if(g[0]==='arc')r=Math.max(r,g[1]+PW/2+2);else r=Math.max(r,...g[1].map(p=>Math.hypot(p[0],p[1])+2))}return r}
function aabb(sh,rot){const pts=[];const h=PW/2;for(const g of sh.segs){if(g[0]==='cap'){for(let k=0;k<=8;k++){const a=k/8;pts.push([lerp(g[1],g[3],a),lerp(g[2],g[4],a),h])}}else if(g[0]==='circ')pts.push([g[1],g[2],g[3]]);else if(g[0]==='arc'){for(let k=0;k<=16;k++){const a=lerp(g[2],g[3],k/16);pts.push([Math.cos(a)*g[1],Math.sin(a)*g[1],h])}}else g[1].forEach(p=>pts.push([p[0],p[1],0]))}
 const c=Math.cos(rot),n=Math.sin(rot);let a=[1e9,1e9,-1e9,-1e9];for(const [x,y,r] of pts){const X=x*c-y*n,Y=x*n+y*c;a=[Math.min(a[0],X-r),Math.min(a[1],Y-r),Math.max(a[2],X+r),Math.max(a[3],Y+r)]}return a}
// ---------- plate render cache ----------
function renderPlate(pl){const R=bounds(pl.shape)+16,res=Math.min(2,Math.max(1,S*DPR));const c=document.createElement('canvas');c.width=c.height=Math.ceil(R*2*res);const g=c.getContext('2d');g.scale(res,res);g.translate(R,R);const path=pl.path;
 g.save();g.shadowColor='rgba(0,0,0,.75)';g.shadowBlur=22;g.shadowOffsetY=12;g.fillStyle='rgba(0,0,0,.6)';g.fill(path);g.restore();
 {const [ma,mb]=METALS[pl.metal];const DEP=9;for(let d=DEP;d>0;d--){g.save();g.translate(0,d);g.fillStyle=d===DEP?'#05060a':mixC(mb,'#000',.35+.4*d/DEP);g.fill(path);g.restore()}
  g.save();g.translate(0,DEP);g.lineWidth=1.2;g.strokeStyle='rgba(0,0,0,.8)';g.stroke(path);g.restore();
  g.save();g.translate(0,2);g.lineWidth=1;g.strokeStyle='rgba(255,255,255,.25)';g.stroke(path);g.restore()}
 g.lineWidth=4;g.strokeStyle='rgba(10,14,24,.9)';g.stroke(path);
 g.save();const pat=g.createPattern(brushed(pl.metal),'repeat');pat.setTransform&&pat.setTransform(new DOMMatrix().rotate(pl.rot*3));g.fillStyle=pat;g.fill(path);g.clip(path);
 const gr=g.createLinearGradient(-R,-R,R,R);gr.addColorStop(0,'rgba(255,255,255,.45)');gr.addColorStop(.35,'rgba(255,255,255,.05)');gr.addColorStop(.55,'rgba(255,255,255,.22)');gr.addColorStop(.7,'rgba(0,0,0,.05)');gr.addColorStop(1,'rgba(0,0,0,.35)');g.fillStyle=gr;g.fillRect(-R,-R,R*2,R*2);
 {const rr=rnd(pl.z*31+7);for(let i=0;i<14;i++){const x=(rr()-.5)*R*2,y=(rr()-.5)*R*2,a=rr()*6,l=6+rr()*26;g.strokeStyle=`rgba(255,255,255,${.12+rr()*.2})`;g.lineWidth=.6;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*l*.5+2,y+Math.sin(a)*l*.5,x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}
 g.save();g.rotate(-.6);const sp=g.createLinearGradient(-R,0,R,0);sp.addColorStop(.38,'rgba(255,255,255,0)');sp.addColorStop(.47,'rgba(255,255,255,.38)');sp.addColorStop(.5,'rgba(255,255,255,.08)');sp.addColorStop(.56,'rgba(255,255,255,0)');g.fillStyle=sp;g.fillRect(-R*1.5,-R*1.5,R*3,R*3);g.restore();
 const rv=[];for(const sg of pl.shape.segs){if(sg[0]==='cap'){const L=Math.hypot(sg[3]-sg[1],sg[4]-sg[2]);const nn=Math.floor(L/46);for(let k=1;k<nn;k++){const t=k/nn;rv.push([lerp(sg[1],sg[3],t),lerp(sg[2],sg[4],t)])}}else if(sg[0]==='circ'){rv.push([0,0])}}
 for(const [x,y] of rv){if(pl.shape.holes.some(h=>Math.hypot(h[0]-x,h[1]-y)<24))continue;g.beginPath();g.arc(x,y+1,4,0,7);g.fillStyle='rgba(0,0,0,.4)';g.fill();const rg=g.createRadialGradient(x-1.3,y-1.3,.3,x,y,4);rg.addColorStop(0,'#fff');rg.addColorStop(1,'#6a7386');g.beginPath();g.arc(x,y,3.6,0,7);g.fillStyle=rg;g.fill()}}
 g.lineWidth=5;g.strokeStyle='rgba(255,255,255,.35)';g.translate(-1.2,-1.6);g.stroke(path);g.translate(2.4,3.2);g.strokeStyle='rgba(0,0,0,.25)';g.stroke(path);g.restore();
 {const eg=g.createLinearGradient(0,-R,0,R);eg.addColorStop(0,'rgba(255,255,255,.95)');eg.addColorStop(.5,'rgba(255,255,255,.35)');eg.addColorStop(1,'rgba(255,255,255,.1)');g.lineWidth=1.6;g.strokeStyle=eg;g.stroke(path)}
 for(const [hx,hy] of pl.shape.holes){g.save();g.globalCompositeOperation='destination-out';g.beginPath();g.arc(hx,hy,11,0,7);g.fill();g.restore();
  g.save();g.beginPath();g.arc(hx,hy,11,0,7);g.clip();g.beginPath();g.arc(hx,hy-6,11,0,7);g.arc(hx,hy,11,0,7,true);const wg=g.createLinearGradient(0,hy-11,0,hy+5);wg.addColorStop(0,'rgba(20,22,30,.95)');wg.addColorStop(1,'rgba(90,95,110,.7)');g.fillStyle=wg;g.fill('evenodd');g.restore();
  g.beginPath();g.arc(hx,hy,12.5,0,7);const hg=g.createLinearGradient(hx,hy-13,hx,hy+13);hg.addColorStop(0,'rgba(0,0,0,.75)');hg.addColorStop(.5,'rgba(120,120,130,.4)');hg.addColorStop(1,'rgba(255,255,255,.8)');g.lineWidth=3;g.strokeStyle=hg;g.stroke();g.beginPath();g.arc(hx,hy,14.2,Math.PI*.15,Math.PI*.85);g.lineWidth=1;g.strokeStyle='rgba(255,255,255,.35)';g.stroke()}
 pl.img=c;pl.R=R}
const screwCache={};const SPR={};
function sprite(key,w,h,fn){let c=SPR[key];if(c)return c;const k=Math.min(2.5,S*DPR);c=document.createElement('canvas');c.width=Math.ceil(w*k);c.height=Math.ceil(h*k);const g=c.getContext('2d');g.scale(k,k);fn(g);c.lw=w;c.lh=h;return SPR[key]=c}
let SLOTG=null;
function screwImg(ci){const k=ci+'_'+S*DPR;if(screwCache[k])return screwCache[k];const res=Math.min(2.5,S*DPR*1.2),r=15,c=document.createElement('canvas');c.width=c.height=Math.ceil(44*res);const g=c.getContext('2d');g.scale(res,res);g.translate(22,22);const C=COLORS[ci];
 g.save();g.shadowColor=C.v||C.c;g.shadowBlur=C.rim?12:9;g.beginPath();g.arc(0,0,r,0,7);g.fillStyle=C.d;g.fill();g.restore();g.save();g.shadowColor='rgba(0,0,0,.7)';g.shadowBlur=5;g.shadowOffsetY=4;g.beginPath();g.arc(0,0,r,0,7);g.fillStyle=C.d;g.fill();g.restore();const mg=g.createLinearGradient(0,-r,0,r);mg.addColorStop(0,'#f4f7fb');mg.addColorStop(.5,'#8a93a6');mg.addColorStop(1,'#3a4152');g.beginPath();g.arc(0,0,r,0,7);g.fillStyle=mg;g.fill();
 const rg=g.createRadialGradient(-5,-6,1,0,0,r);rg.addColorStop(0,'#fff');rg.addColorStop(.18,C.l);rg.addColorStop(.55,C.c);rg.addColorStop(1,C.d);g.beginPath();g.arc(0,0,r-2.2,0,7);g.fillStyle=rg;g.fill();
 for(let k=0;k<4;k++){g.beginPath();g.arc(0,0,r-2.6-k*.9,0,7);g.lineWidth=.35;g.strokeStyle=k%2?'rgba(255,255,255,.18)':'rgba(0,0,0,.18)';g.stroke()}g.beginPath();g.arc(0,0,r-2.2,0,7);g.lineWidth=1.5;g.strokeStyle='rgba(0,0,0,.35)';g.stroke();g.beginPath();g.arc(0,0,r-3.5,Math.PI*1.05,Math.PI*1.75);g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=2;g.stroke();g.beginPath();g.ellipse(-4,-7,5,2.4,-.5,0,7);g.fillStyle='rgba(255,255,255,.85)';g.fill();
 if(C.rim){g.beginPath();g.arc(0,0,r-2.2,0,7);g.lineWidth=1.8;g.strokeStyle='#f2f6ff';g.stroke();g.beginPath();g.arc(0,0,r-.6,0,7);g.lineWidth=1;g.strokeStyle='rgba(220,235,255,.8)';g.stroke()}
 return screwCache[k]=c}
function drawScrew(x,y,ci,rot,sc=1,alpha=1){const im=screwImg(ci);ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,y);ctx.scale(sc,sc);ctx.drawImage(im,-22,-22,44,44);ctx.rotate(rot);if(!SLOTG){SLOTG=ctx.createLinearGradient(0,-8,0,8);SLOTG.addColorStop(0,'rgba(0,0,0,.85)');SLOTG.addColorStop(.6,'rgba(0,0,0,.55)');SLOTG.addColorStop(1,'rgba(0,0,0,.3)')}ctx.fillStyle=SLOTG;ctx.beginPath();ctx.roundRect(-8,-2.3,16,4.6,2);ctx.roundRect(-2.3,-8,4.6,16,2);ctx.fill();ctx.rotate(-rot);ctx.strokeStyle='rgba(255,255,255,.45)';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(-6.5,2.8);ctx.lineTo(6.5,2.8);ctx.stroke();ctx.restore()}
// ---------- background ----------
let bgCanvas=null,bgMenu=null;
const BGIMG=new Image();BGIMG.src='img/bg.jpg';BGIMG.onload=()=>{if(CW)buildBg()};
const GIMG=new Image();GIMG.src='img/game.jpg';GIMG.onload=()=>{if(CW)buildBg()};
function buildBg(){bgCanvas=document.createElement('canvas');bgCanvas.width=CW;bgCanvas.height=CH;const g=bgCanvas.getContext('2d');g.fillStyle='#030204';g.fillRect(0,0,CW,CH);
 if(GIMG.complete&&GIMG.naturalWidth){g.save();g.filter='blur(14px) brightness(.5)';const k=Math.max(CW/GIMG.width,CH/GIMG.height);g.drawImage(GIMG,(CW-GIMG.width*k)/2,(CH-GIMG.height*k)/2,GIMG.width*k,GIMG.height*k);g.restore();g.drawImage(GIMG,OX,OY,W*S,H*S)}}
function trayRect(){return {x:32,y:226,w:357,h:58}}
function resize(){DPR=Math.min(window.devicePixelRatio||1,2);CW=Math.round(innerWidth*DPR);CH=Math.round(innerHeight*DPR);cv.width=CW;cv.height=CH;const topPad=0,botPad=0;S=Math.min(CW/W,(CH)/H);OX=(CW-W*S)/2;OY=(CH-H*S)/2+topPad;for(const k in screwCache)delete screwCache[k];for(const k in SPR)delete SPR[k];buildBg();if(G)G.plates.forEach(renderPlate)}
// ---------- game state ----------
// ---------- game state ----------
let G=null,state='menu',fx=[],shake=0;
function levelParams(n){const P={colors:n<3?3:n<6?4:5,plates:Math.min(6+Math.floor(n*.7),20),types:['bar','disc','bar','cross','arc','L','tri','arc','cross','disc'].slice(0,Math.min(10,2+Math.floor(n/1.5))),tray:4,n,spread:Math.max(.42,.8-Math.max(0,n-2)*.04),extra:n>=5?Math.min(2,(n-3)/4):0,ice:n>=2?Math.min(.06+n*.035,.46):0,ice2:n>=5?Math.min(.12+(n-5)*.07,.6):0,ice3:n>=8?Math.min(.1+(n-8)*.06,.45):0,lockP:n>=3?Math.min(.1+n*.018,.3):0,lock:n>=3?Math.min(1+Math.floor(n/2.5),7):0,time:0,moves:0,rainbow:n>=3?Math.max(.012,.07-(n-3)*.007):0,bomb:n>=3?Math.min(.035+n*.004,.08):0,chain:n>=3?Math.min(.06+(n-3)*.03,.32):0};
 if(n>=12&&n%3===0)P.time=1;if(n>=16&&n%4===1)P.moves=1;return P}
function geomCovers(plates,s){const [wx,wy]=screwWorld(s);const out=[];const pts=[[0,0],[8,0],[-8,0],[0,8],[0,-8]];for(const p of plates){if(p.z<=s.plate.z||p.state!=='on')continue;hit.setTransform(1,0,0,1,0,0);hit.translate(p.x,p.y);hit.rotate(p.rot);let cov=false;for(const [dx,dy] of pts){const x=wx+dx,y=wy+dy;if(!hit.isPointInPath(p.path,x,y))continue;const c=Math.cos(-p.rot),n=Math.sin(-p.rot),lx=(x-p.x)*c-(y-p.y)*n,ly=(x-p.x)*n+(y-p.y)*c;const hole=p.shape.holes.find(([hx,hy])=>Math.hypot(hx-lx,hy-ly)<11);if(!hole||p.screws.some(q=>Math.hypot(q.lx-hole[0],q.ly-hole[1])<2)){cov=true;break}}if(cov)out.push(p.id)}return out}
function placePlates(r,P,count,all,live){const plates=[];
 for(let i=0;i<count;i++){let ok=false;for(let tries=0;tries<90&&!ok;tries++){const type=P.types[r()*P.types.length|0];const shape=makeShape(type,r);const rot=Math.round(r()*12)*Math.PI/12;
   const bb=aabb(shape,rot),m=6;if(bb[2]-bb[0]>BOARD.w-2*m||bb[3]-bb[1]>BOARD.h-2*m)continue;
   const cr=()=>.5+(r()+r()-1)*(P.spread||.8);const x=BOARD.x+m-bb[0]+cr()*(BOARD.w-2*m-(bb[2]-bb[0])),y=BOARD.y+m-bb[1]+cr()*(BOARD.h-2*m-(bb[3]-bb[1]));
   const pl={shape,x,y,rot,rot0:rot,metal:(r()*METALS.length)|0,z:0,state:'on',vx:0,vy:0,va:0,screws:[],wob:0,wobv:0,fade:0};
   const cands=shape.holes.map(([hx,hy])=>{const c=Math.cos(rot),s=Math.sin(rot);return [x+hx*c-hy*s,y+hx*s+hy*c,hx,hy]}).filter(([wx,wy])=>wx>BOARD.x+18&&wx<BOARD.x+BOARD.w-18&&wy>BOARD.y+18&&wy<BOARD.y+BOARD.h-18&&all.every(o=>Math.hypot(o[0]-wx,o[1]-wy)>34));
   if(cands.length<Math.min(2,shape.holes.length))continue;
   let want=Math.max(1,Math.min(cands.length,2+(r()*(cands.length-1)|0)+(P.extra&&r()<P.extra%1+Math.floor(P.extra)*.5?1:0)));
   shuffle(cands,r).slice(0,want).forEach(c=>{pl.screws.push({lx:c[2],ly:c[3],ci:0,state:'board',rot:r()*6,plate:pl,ice:0,lock:0});all.push(c)});
   pl.spare=cands.slice(want);plates.push(pl);ok=true}}
 let tot=plates.reduce((a,p)=>a+p.screws.length,0),guard=0;
 while(tot%3&&guard++<60){const p=plates.find(p=>p.spare.length&&r()<.5);if(p){const c=p.spare.pop();p.screws.push({lx:c[2],ly:c[3],ci:0,state:'board',rot:r()*6,plate:p,ice:0,lock:0});tot++}else{const q=plates.find(p=>p.screws.length>1);if(q){q.screws.pop();tot--}else break}}
 while(tot%3&&plates.length){const p=plates.pop();tot-=p.screws.length}
 const k=Math.min(P.colors,Math.max(2,tot/3|0));const cols=[];for(let g=0;g<tot/3;g++){const ci=(g+(r()*8|0))%P.colors;cols.push(ci,ci,ci)}shuffle(cols,r);let ix=0;
 plates.forEach(p=>{p.path=shapePath(p.shape);p.left=p.screws.length;p.screws.forEach(s=>{s.ci=cols[ix++];const q=r();if(q<P.rainbow)s.rainbow=1;else if(q<P.rainbow+P.bomb)s.bomb=1;else if(r()<P.ice)s.ice=r()<P.ice2?(r()<P.ice3?3:2):1;else if(P.lock&&r()<P.lockP)s.lock=1+Math.floor(Math.pow(r(),.7)*P.lock)})});
 if(P.chain){const pool=plates.flatMap(p=>p.screws).filter(s=>!s.ice&&!s.lock&&!s.rainbow&&!s.bomb);shuffle(pool,r);for(let i=0;i<pool.length;i++){const a=pool[i];if(a.chain||r()>P.chain)continue;const wa=[a.plate.x+a.lx,a.plate.y+a.ly];const b=pool.find(b=>b!==a&&!b.chain&&b.plate!==a.plate&&Math.hypot(b.plate.x+b.lx-wa[0],b.plate.y+b.ly-wa[1])<170);if(b){a.chain=b;b.chain=a}}}
 return plates}
// ---------- pure logic (shared by game + solver) ----------
function mkLogic(L,traySize){return {rem:L.screws.map(()=>1),left:L.plates.map(p=>p.screws.length),boxes:[],tray:[],reserve:[],done:0,traySize,lost:false}}
function accessible(L,st,s){if(!acc0(L,st,s))return false;if(s.chain&&st.rem[s.chain.id]&&!acc0(L,st,s.chain))return false;return true}
function acc0(L,st,s){if(!st.rem[s.id])return false;if(s.lock>st.done)return false;for(const z of s.cov)if(st.left[z]>0)return false;return true}
function pickColorL(L,st,skipIdx){let best=-1,bs=-1e9;for(let ci=0;ci<COLORS.length;ci++){let rem=0,acc=0;for(const s of L.screws)if(st.rem[s.id]&&s.ci===ci){rem++;if(accessible(L,st,s))acc++}const tr=st.tray.filter(c=>c===ci).length,rs=st.reserve.filter(c=>c===ci).length;rem+=tr+rs;let resv=0;st.boxes.forEach((b,i)=>{if(b&&i!==skipIdx&&b.ci===ci)resv+=3-b.n});if(rem-resv<=0)continue;const hz=((ci*73+st.done*31+(skipIdx|0)*17+L.n*7)%11);const sc=tr*10+rs*6+(L.n<3?acc*3:L.n<4?hz+acc:hz*.6-acc*Math.min(2.2,(L.n-3)*.35)+(rem-acc)*Math.min(1.2,(L.n-3)*.2))-(st.boxes.some((b,i)=>b&&i!==skipIdx&&b.ci===ci)?50:0)-ci*.01;if(sc>bs){bs=sc;best=ci}}return best}
function newBoxL(L,st,idx,ev){const ci=pickColorL(L,st,idx);st.boxes[idx]=ci<0?null:{ci,n:0};ev&&ev.push(['box',idx,ci]);if(ci<0)return;pullL(L,st,idx,ev)}
function pullL(L,st,idx,ev){const b=st.boxes[idx];for(let i=0;i<st.tray.length&&b.n<3;){if(st.tray[i]===b.ci){st.tray.splice(i,1);ev&&ev.push(['pullTray',i,idx,b.n]);addL(L,st,idx,ev,true)}else i++}
 for(let i=0;i<st.reserve.length&&st.boxes[idx]===b&&b.n<3;){if(st.reserve[i]===b.ci){st.reserve.splice(i,1);ev&&ev.push(['pullRes',i,idx,b.n]);addL(L,st,idx,ev,true)}else i++}}
function addL(L,st,idx,ev,nested){const b=st.boxes[idx];b.n++;if(b.n===3){st.done++;ev&&ev.push(['full',idx]);newBoxL(L,st,idx,ev)}}
function moveL(L,st,s,ev){st.rem[s.id]=0;st.left[s.plate.id]--;if(s.rainbow&&!st.boxes.some(b=>b&&b.ci===s.ci&&b.n<3)){const b=st.boxes.find(b=>b&&b.n<3);if(b){const o=L.screws.find(q=>st.rem[q.id]&&q.ci===b.ci&&!q.rainbow);if(o){o.ci=s.ci;s.ci=b.ci}}}const bi=st.boxes.findIndex(b=>b&&b.ci===s.ci&&b.n<3);if(bi>=0){ev&&ev.push(['toBox',bi,st.boxes[bi].n]);addL(L,st,bi,ev)}else{st.tray.push(s.ci);ev&&ev.push(['toTray',st.tray.length-1]);if(st.tray.length>=st.traySize)st.lost=true}}
function initBoxes(L,st,ev){st.boxes=[null,null];newBoxL(L,st,0,ev);newBoxL(L,st,1,ev)}
function solve(L,traySize,limit=25000){const st=mkLogic(L,traySize);initBoxes(L,st);let nodes=0;const seen=new Set();
 const clone=s=>({rem:s.rem.slice(),left:s.left.slice(),boxes:s.boxes.map(b=>b&&{ci:b.ci,n:b.n}),tray:s.tray.slice(),reserve:[],done:s.done,traySize,lost:false});
 function dfs(s){if(++nodes>limit)return null;if(s.rem.every(v=>!v))return true;const key=s.rem.join('')+'|'+s.tray.join(',')+'|'+s.boxes.map(b=>b?b.ci+':'+b.n:'-').join(',');if(seen.has(key))return false;seen.add(key);
  const acc=L.screws.filter(x=>accessible(L,s,x));const bc=new Set(s.boxes.filter(Boolean).map(b=>b.ci));acc.sort((a,b)=>(bc.has(b.ci)-bc.has(a.ci))||(b.plate.z-a.plate.z));
  for(const x of acc){const c=clone(s);moveL(L,c,x);if(c.lost)continue;const r=dfs(c);if(r)return true;if(r===null)return null}return false}
 const r=dfs(st);return r===true?1:r===null?0:-1}
// ---------- endless mode ----------
function diff(){const c=G.cleared;const d=Math.min(14,c<15?1+c/15:2+(c-15)/5);G.n=Math.floor(d);return d}
function newGame(){const P0=levelParams(1);G={plates:[],screws:[],tray:[],reserve:[],traySize:4,jokersUsed:0,over:false,t:0,done:0,moves:0,vboxes:[],leaving:[],score:0,combo:0,lastHit:-9,cleared:0,batch:0,batches:{},zTop:0,zBot:0,nextDrop:16,dropT:0,nextJoker:3000,jk:0,maxCombo:0,n:1};
 G.L={rem:[],left:[],boxes:[null,null],tray:[],reserve:[],done:0,traySize:4,lost:false};
 spawnBatch(9,'top',P0,true);const ev=[];initBoxes(G,G.L,ev);apply(ev);G.vboxes.forEach((b,i)=>b&&(b.oy=-260-i*40));G.dropT=G.nextDrop}
function liveScrewPts(){const o=[];for(const s of G.screws)if(s.state==='board'){const [x,y]=screwWorld(s);o.push([x,y])}return o}
function spawnBatch(count,where,P,initial){P=P||levelParams(Math.floor(diff()));const r=rnd((Math.random()*1e9)|0);const all=liveScrewPts();const ps=placePlates(r,P,count,all);if(!ps.length)return 0;const bid=++G.batch;G.batches[bid]=ps.length;
 const live=G.plates.filter(p=>p.state==='on');
 for(const p of ps){p.id=G.plates.length;p.batch=bid;p.z=where==='top'?++G.zTop:--G.zBot;if(where!=='top'||initial)p.fade=initial?1:0;else p.fade=0;p.dropIn=where==='top'&&!initial?1:0;G.plates.push(p);G.L.left[p.id]=p.screws.length;renderPlate(p);
  for(const s of p.screws){s.id=G.screws.length;G.screws.push(s);G.L.rem[s.id]=1;if(s.lock)s.lock+=G.L.done}}
 const cur=G.plates.filter(p=>p.state==='on');
 for(const p of ps)for(const s of p.screws)s.cov=geomCovers(cur,s);
 if(where==='top')for(const s of G.screws){if(s.state!=='board'||ps.includes(s.plate))continue;s.cov.push(...geomCovers(ps,s))}
 if(!initial){const ev=[];G.L.boxes.forEach((b,i)=>{if(!b)newBoxL(G,G.L,i,ev)});apply(ev)}
 return ps.length}
function addScore(v,x,y,c){v=Math.round(v);G.score+=v;if(x!==undefined)fx.push({k:'txt',x,y,t:0,life:.9,c:c||'#ffd76a',s:'+'+v});
 while(G.score>=G.nextJoker){const ks=['clear','shuffle','slot'],k=ks[(G.jk++)%3];save.jokers[k]++;toast('🎁 +1 '+({clear:'Temizle',shuffle:'Karıştır',slot:'Ekstra Slot'})[k]+' jokeri!');G.nextJoker+=3000+Math.floor(G.nextJoker/8000)*1500;persist()}
 const tot=save.total+G.score;for(let i=0;i<NLV;i++)if(!save.rescued.includes(i)&&tot>=animalTh(i)){save.rescued.push(i);persist();setTimeout(()=>{toast(ANIMALS[i][0]+' '+ANIMALS[i][1]+' kurtarıldı!');SFX.box()},600)}
 updateHud()}
function animalTh(i){return Math.round(1000*(i+1)*(1+i/10)/100)*100}
function endlessTick(dt){if(G.over)return;const D=diff();G.dropT-=dt;
 const live=G.plates.filter(p=>p.state==='on').length;const target=Math.min(8+Math.floor(D*1.2),24);
 if(live<target-1&&!G.spawnLock){G.spawnLock=1;setTimeout(()=>{if(G&&!G.over){spawnBatch(Math.min(D<3?3:D<7?4:5,target-live+1),'bottom');G.spawnLock=0}},400)}

 if(G.combo&&G.t-G.lastHit>2.4){G.combo=0;updateHud()}
 }
function screwWorld(s){const p=s.plate,c=Math.cos(p.rot),n=Math.sin(p.rot);return [p.x+s.lx*c-s.ly*n,p.y+s.lx*n+s.ly*c]}
// ---------- layout ----------
function boxPos(i){return {x:i?220.5:50,y:135,w:148.5,h:67}}
function trayPos(j){const T=trayRect(),n=G.traySize,sp=n<=4?60.7:Math.min(60.7,(T.w-24)/n);return [T.x+T.w/2+(j-(n-1)/2)*sp,T.y+T.h/2]}
function vslot(vb,j){const bp=boxPos(vb.idx);return [bp.x+bp.w/2+(j-1)*41+vb.ox,bp.y+bp.h/2+4+vb.oy]}
// ---------- applying logic events to visuals ----------
let curScrew=null;
function apply(ev){for(const e of ev){const k=e[0];
 if(k==='box'){const old=G.vboxes[e[1]];if(old){old.leaving=true;old.lt=-.35;G.leaving.push(old)}G.vboxes[e[1]]=e[2]<0?null:{idx:e[1],ci:e[2],slots:[null,null,null],ox:0,oy:-260,t:0}}
 else if(k==='toBox'){const vb=G.vboxes[e[1]],s=curScrew;vb.slots[e[2]]=s;s._slot=e[2];s._vb=vb;sendTo(s,()=>vslot(vb,s._slot),'box')}
 else if(k==='toTray'){G.tray.push(curScrew);sendTo(curScrew,null,'tray')}
 else if(k==='pullTray'){const s=G.tray.splice(e[1],1)[0];const vb=G.vboxes[e[2]];vb.slots[e[3]]=s;s._slot=e[3];s._vb=vb;sendTo(s,()=>vslot(vb,s._slot),'box',.18)}
 else if(k==='pullRes'){const s=G.reserve.splice(e[1],1)[0];const vb=G.vboxes[e[2]];vb.slots[e[3]]=s;s._slot=e[3];s._vb=vb;s.vx=W/2;s.vy=BOARD.y+BOARD.h+20;sendTo(s,()=>vslot(vb,s._slot),'box',.25)}
 else if(k==='full'){const vb=G.vboxes[e[1]];vb.full=true}}}
function sendTo(s,fn,kind,delay=0){s.state='fly';s.kind=kind;s.tfn=fn;s.ft=-delay;s.sx=s.vx;s.sy=s.vy}
function targetOf(s){if(s.kind==='tray'){const i=G.tray.indexOf(s);return trayPos(Math.max(0,i))}return s.tfn()}
// ---------- input ----------
function onTap(px,py){if(state!=='play'||G.over)return;const x=(px*DPR-OX)/S,y=(py*DPR-OY)/S;if(inR(x,y,HUDZ.pause)){SFX.click();show('pause');return}if(inR(x,y,HUDZ.avatar)){pickAvatar();return}for(let i=0;i<3;i++)if(inR(x,y,HUDZ.j[i])){useJoker(['clear','shuffle','slot'][i]);return}let best=null,bd=22;
 for(const s of G.screws){if(s.state!=='board')continue;const [wx,wy]=screwWorld(s);const d=Math.hypot(wx-x,wy-y);if(d<bd||(best&&d<bd+6&&s.plate.z>best.plate.z)){bd=Math.min(bd,d);best=s}}
 if(!best)return;tapScrew(best)}
function tapScrew(s){const st=G.L;if(!accessible(G,st,s)){s.wig=.35;for(const id of s.cov){const q=G.plates[id];if(q&&q.state==='on'&&G.L.left[id]>0)q.shk=.35}SFX.block();vib([8,30,8]);if(s.lock>st.done)toast('🔒 '+s.lock+' kutu doldurunca açılır');countMove();return}
 if(s.ice>0){s.ice--;countMove();SFX.ice();vib([14,20,6]);const [x,y]=screwWorld(s);shards(x,y);return}
 unscrew(s)}
function countMove(){G.moves++;updateHud();if(G.moveLimit&&G.moves>=G.moveLimit&&!G.over){setTimeout(()=>{if(!G.over&&G.L.rem.some(v=>v))loseLevel('Hamle bitti!')},700)}}
function unscrew(s){const pc=s.chain&&s.chain.state==='board'?s.chain:null;const [wx,wy]=screwWorld(s);s.vx=wx;s.vy=wy;s.vrot=s.rot+s.plate.rot;s.state='lift';s.lt=0;
 SFX.unscrew();vib(12);if(pc){s.chain=null;pc.chain=null;setTimeout(()=>{if(G&&!G.over&&pc.state==='board'){const [ax,ay]=screwWorld(pc);fx.push({k:'ring',x:ax,y:ay,t:0,life:.45,c:'#ffd76a'});vib([8,15,8]);unscrew(pc)}},140)}if(s.bomb)setTimeout(()=>bomb(s,wx,wy),60);G.done++;sparks(wx,wy,CV(s.ci));
 const ev=[];curScrew=s;moveL(G,G.L,s,ev);apply(ev);const direct=ev.some(e=>e[0]==='toBox');if(direct){G.combo=(G.t-G.lastHit<2.4)?G.combo+1:1;G.lastHit=G.t;G.maxCombo=Math.max(G.maxCombo,G.combo);const m=1+(Math.min(G.combo,12)-1)*.25;addScore(10*m,wx,wy-20,G.combo>2?'#5ff07c':null);if(G.combo>=3){tone(600+G.combo*80,.12,'triangle',.08);if(G.combo%3===0){vib([6,25,6,25,12])}if(G.combo%3===0)fx.push({k:'big',x:W/2,y:BOARD.y+60,t:0,life:1.1,s:G.combo>=9?'MUHTEŞEM! x'+G.combo:G.combo>=6?'SÜPER KOMBO x'+G.combo:'KOMBO x'+G.combo,c:'#5ff07c'})}}else{G.combo=0;addScore(5,wx,wy-20,'#9fe6ff')}const nf=ev.filter(e=>e[0]==='full').length;if(nf)setTimeout(()=>{if(G)addScore(100*nf*(1+Math.min(G.combo,12)*.1),W/2,150,'#ff9be0')},400);
 const p=s.plate;p.left--;if(p.left===0){releasePlate(p);G.cleared++;addScore(40,p.x,p.y,'#ffd02e');if(--G.batches[p.batch]===0){setTimeout(()=>{if(G&&!G.over){addScore(150+15*diff(),W/2,BOARD.y+BOARD.h/2,'#ff5fb4');fx.push({k:'big',x:W/2,y:BOARD.y+BOARD.h/2,t:0,life:1.4,s:'✨ KATMAN TEMİZ ✨',c:'#ffd76a'});fx.push({k:'wave',x:W/2,y:BOARD.y+BOARD.h/2,t:0,life:.8});confetti(W/2,BOARD.y+BOARD.h/2,'#ffd76a');shake=8;vib([20,40,20,40,60]);SFX.win()}},300)}}else{p.wobv+=(Math.random()<.5?-1:1)*2.2}
 countMove();
 if(G.L.lost){G.over=true;setTimeout(()=>loseLevel('Tepsi Doldu!'),750)}
}
function bomb(s,x,y){if(!G||G.over)return;shake=12;vib([30,30,60]);noise(.5,300,1,.8);tone(90,.5,'sawtooth',.2,0,40);fx.push({k:'flash',x,y,t:0,life:.3,c:'#fff'});fx.push({k:'wave',x,y,t:0,life:.6});for(let i=0;i<40;i++){const a=Math.random()*7,v=150+Math.random()*420;fx.push({k:'spark',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.4+Math.random()*.5,t:0,c:i%2?'#ff8a00':'#ffe08a'})}
 const st=G.L;const near=G.screws.filter(q=>q.state==='board'&&!q.lock&&!q.chain&&(()=>{const [qx,qy]=screwWorld(q);return Math.hypot(qx-x,qy-y)<85})());let k=0;
 for(const q of near){const fits=st.boxes.some(b=>b&&b.ci===q.ci&&b.n<3)||q.rainbow;if(!fits&&st.tray.length>=st.traySize-1)continue;if(!fits)continue;setTimeout(()=>{if(G&&!G.over&&q.state==='board'){q.ice=0;q.cov=[];unscrew(q)}},90*++k)}}
function releasePlate(p){p.state='fall';p.vx=(Math.random()-.5)*80;p.vy=-60;p.va=(Math.random()-.5)*4;setTimeout(()=>{SFX.fall();vib(25);shake=6},300)}
function loseLevel(msg){gameOver(msg)}
// ---------- fx ----------
function sparks(x,y,col){if(!save.set.fx)return;for(let i=0;i<12;i++){const a=Math.random()*Math.PI*2,v=140+Math.random()*300;fx.push({k:'spark',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-90,life:.3+Math.random()*.4,t:0,c:i%3?'#ffe9a0':col})}fx.push({k:'flash',x,y,t:0,life:.18,c:col})}
function shards(x,y){for(let i=0;i<14;i++){const a=Math.random()*Math.PI*2,v=80+Math.random()*200;fx.push({k:'shard',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,life:.6,t:0,r:Math.random()*6,va:(Math.random()-.5)*14,c:'#d6f6ff'})}}
function ring(x,y,c){fx.push({k:'ring',x,y,t:0,life:.45,c})}
function confetti(x,y,c){if(!save.set.fx)return;for(let i=0;i<24;i++){const a=Math.random()*Math.PI*2,v=100+Math.random()*320;fx.push({k:'conf',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-200,life:1+Math.random()*.6,t:0,c:i%2?c:['#fff','#ffd02e','#5ff07c'][i%3],r:Math.random()*6,va:(Math.random()-.5)*12})}}
const dust=[];for(let i=0;i<16;i++)dust.push({x:BOARD.x+Math.random()*BOARD.w,y:BOARD.y+Math.random()*BOARD.h,v:3+Math.random()*9,s:.5+Math.random()*1.1,p:Math.random()*6,f:1+Math.random()*3,c:['#fff4d0','#cfe0ff','#ffd0f0'][i%3]});
let embers=[];for(let i=0;i<40;i++)embers.push({x:Math.random()*W,y:Math.random()*H,v:10+Math.random()*30,s:.5+Math.random()*1.8,p:Math.random()*6,h:Math.random()<.5?40:280});
// ---------- update/draw ----------
let last=performance.now();
function frame(now){const dt=Math.min(.033,(now-last)/1000);last=now;if(G&&state==='play')update(dt);else if(G&&(state==='win'||state==='lose'))update(dt*.6);if(state==='menu')menuFx(dt,now/1000);draw(now/1000);requestAnimationFrame(frame)}
function update(dt){G.t+=dt;endlessTick(dt);
 if(G.timeLimit&&!G.over){const left=G.timeLimit-G.t;if(left<=0)loseLevel('Süre doldu!');else if(Math.floor(left)!==G._ls){G._ls=Math.floor(left);updateHud();if(left<10)tone(1200,.05,'square',.04)}}
 for(const p of G.plates){if(p.state==='on'){p.wobv+=(-p.wob*40-p.wobv*3.2)*dt;p.wob+=p.wobv*dt;if(p.left===1){const s=p.screws.find(q=>q.state==='board');if(s){const [px,py]=screwWorld(s);const target=p.rot0+p.wob*.06;const da=target-p.rot;const c=Math.cos(da),n=Math.sin(da),rx=p.x-px,ry=p.y-py;p.x=px+rx*c-ry*n;p.y=py+rx*n+ry*c;p.rot=target}}}
  else if(p.state==='fall'){p.vy+=1500*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.va*dt;
   // cheap bounce off board bottom edge once, then drop
   if(!p.bounced&&p.y>BOARD.y+BOARD.h-20&&p.vy>0){p.bounced=1;p.vy*=-.32;p.va*=-.6;p.vx*=1.4;noise(.08,1800,6,.15)}
   if(p.y>H+p.R+60)p.state='gone'}}
 for(const s of G.screws){if(s.wig>0)s.wig-=dt;if(s.state==='lift'){s.lt+=dt;s.vrot+=dt*55;if(save.set.fx&&Math.random()<.5)fx.push({k:'spark',x:s.vx,y:s.vy,vx:(Math.random()-.5)*200,vy:-Math.random()*200,life:.25,t:0,c:'#fff3c0'});if(s.lt>.16)s.state='flyq'}
  if(s.state==='fly'||s.state==='flyq'){if(s.state==='flyq'){s.state='fly'}s.ft+=dt;s.vrot+=dt*26;if(s.ft>=.46){s.state=s.kind==='box'?'box':'tray';arrive(s)}}
  else if(s.state==='tray'){const [tx,ty]=trayPos(G.tray.indexOf(s));s.vx=lerp(s.vx,tx,1-Math.pow(.0001,dt));s.vy=lerp(s.vy,ty,1-Math.pow(.0001,dt))}}
 for(const vb of G.vboxes){if(!vb)continue;vb.t+=dt;vb.oy=lerp(vb.oy,0,1-Math.pow(.002,dt));vb.glow=Math.max(0,(vb.glow||0)-dt*2)}
 for(const vb of G.leaving){const ok=vb.slots.every(s=>s&&s.state==='box');if(!ok)continue;if(!vb.fired){vb.fired=1;SFX.box();vib([10,40,10]);const bp=boxPos(vb.idx);confetti(bp.x+bp.w/2,bp.y+bp.h/2,CV(vb.ci));G.vboxes[vb.idx]&&(G.vboxes[vb.idx].oy=Math.min(G.vboxes[vb.idx].oy,-260))}vb.lt+=dt;if(vb.lt>0){vb.ox=ease.inOut(Math.min(1,vb.lt/.45))*(vb.idx?280:-280);vb.oy=-Math.sin(Math.min(1,vb.lt/.45)*Math.PI)*20}}
 G.leaving=G.leaving.filter(vb=>vb.lt<.6);
 // hold incoming box above until outgoing one is gone
 for(const vb of G.leaving){const nb=G.vboxes[vb.idx];if(nb&&vb.lt<.25)nb.oy=-260}
 for(const f of fx){f.t+=dt;if(f.vx!==undefined&&f.k!=='txt'){f.vy+=(f.k==='conf'?500:900)*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;if(f.r!==undefined){f.vx*=.98;f.r+=f.va*dt}}}fx=fx.filter(f=>f.t<f.life);if(fx.length>60)fx.splice(0,fx.length-60);if(shake>0)shake=Math.max(0,shake-dt*30)}
function arrive(s){if(s.kind==='box'){SFX.drop();const vb=s._vb;vb.glow=1;const [x,y]=vslot(vb,s._slot);ring(x,y,CV(s.ci))}else{SFX.tray()}}
function sPos(s){if(s.state==='lift'){return [s.vx,s.vy-s.lt/.16*12,1+s.lt/.16*.35]}if(s.state==='fly'){if(s.ft<0)return [s.sx,s.sy-12,1.35];const q=ease.inOut(Math.min(1,s.ft/.46));const [tx,ty]=targetOf(s);return [lerp(s.sx,tx,q),lerp(s.sy-12,ty,q)-Math.sin(q*Math.PI)*70,1.35-q*.4]}if(s.state==='box'){const [x,y]=vslot(s._vb,s._slot);return [x,y,.95]}return [s.vx,s.vy,1]}
function boxSprite(ci){const bp=boxPos(0),C=Object.assign({},COLORS[ci],{c:CV(ci)});return sprite('box'+ci,bp.w+40,bp.h+40,g=>{g.translate(20,20);const x=0,y=0;g.beginPath();g.roundRect(x,y,bp.w,bp.h,16);const gr=g.createLinearGradient(0,y,0,y+bp.h);gr.addColorStop(0,'#1a1a22');gr.addColorStop(.5,'#07070b');gr.addColorStop(1,'#111118');g.fillStyle=gr;g.fill();
 g.shadowColor=C.c;g.shadowBlur=16;g.lineWidth=3;g.strokeStyle=C.c;g.stroke();g.stroke();g.shadowBlur=0;g.lineWidth=1;g.strokeStyle='rgba(255,255,255,.7)';g.beginPath();g.roundRect(x+3,y+3,bp.w-6,bp.h-6,13);g.stroke();
 g.save();g.beginPath();g.roundRect(x,y,bp.w,bp.h,16);g.clip();const gl=g.createLinearGradient(x,y,x+bp.w*.6,y+bp.h);gl.addColorStop(0,'rgba(255,255,255,.28)');gl.addColorStop(.35,'rgba(255,255,255,.04)');gl.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gl;g.fillRect(x,y,bp.w,bp.h*.5);g.restore();
 for(let j=0;j<3;j++){const sx=bp.w/2+(j-1)*41,sy=bp.h/2+4;g.beginPath();g.arc(sx,sy,18,0,7);g.fillStyle='rgba(0,0,0,.55)';g.fill();g.lineWidth=1.2;g.strokeStyle='rgba(200,210,255,.35)';g.stroke()}})}
function drawBox(vb){const bp=boxPos(vb.idx);const x=bp.x+vb.ox,y=bp.y+vb.oy;const sp=boxSprite(vb.ci);ctx.drawImage(sp,x-20,y-20,sp.lw,sp.lh);if(vb.glow>0){ctx.globalAlpha=vb.glow*.6;ctx.globalCompositeOperation='lighter';ctx.drawImage(sp,x-20,y-20,sp.lw,sp.lh);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1}
 for(let j=0;j<3;j++){const s=vb.slots[j];if(s&&s.state==='box')drawScrew(x+bp.w/2+(j-1)*41,y+bp.h/2+4,s.ci,s.vrot,.95)}}
// ---------- canvas HUD (matches reference) ----------
let avatarImg=null;function loadAvatar(){if(save.avatar){avatarImg=new Image();avatarImg.onload=()=>{hudKey=''};avatarImg.src=save.avatar}else avatarImg=null;hudKey=''}
const HUDZ={pause:[14,25,50,50],avatar:[330,12,80,80],j:[[14,740,125,112],[148,740,124,112],[281,740,125,112]]};
function drawAvatar(c,x,y,r,ring){c.save();c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.closePath();c.clip();if(avatarImg&&avatarImg.complete&&avatarImg.naturalWidth){const iw=avatarImg.naturalWidth,ih=avatarImg.naturalHeight,m=Math.min(iw,ih);c.drawImage(avatarImg,(iw-m)/2,(ih-m)/2,m,m,x-r,y-r,r*2,r*2)}else{const g=c.createRadialGradient(x,y-r*.3,1,x,y,r);g.addColorStop(0,'#3fbf5f');g.addColorStop(1,'#0b4a1c');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.font=Math.round(r*1.25)+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('🐿️',x,y+r*.08)}
 const ig=c.createRadialGradient(x,y,r*.6,x,y,r);ig.addColorStop(0,'rgba(0,0,0,0)');ig.addColorStop(1,'rgba(0,0,0,.45)');c.fillStyle=ig;c.fillRect(x-r,y-r,r*2,r*2);c.restore();
 if(ring===false)return;const t=performance.now()/1000;c.save();c.shadowColor='rgba(255,190,60,'+(.5+.25*Math.sin(t*2))+')';c.shadowBlur=14;c.lineWidth=r*.26;const rg=c.createLinearGradient(x-r,y-r,x+r,y+r);rg.addColorStop(0,'#fff6c8');rg.addColorStop(.3,'#ffc94a');rg.addColorStop(.5,'#8a5a0e');rg.addColorStop(.7,'#ffd76a');rg.addColorStop(1,'#a8700e');c.strokeStyle=rg;c.beginPath();c.arc(x,y,r+r*.13,0,Math.PI*2);c.stroke();c.restore();
 c.save();c.lineWidth=1;c.strokeStyle='rgba(255,255,255,.75)';c.beginPath();c.arc(x,y,r+r*.26,Math.PI*1.05,Math.PI*1.75);c.stroke();c.strokeStyle='rgba(60,30,0,.8)';c.beginPath();c.arc(x,y,r+.5,0,Math.PI*2);c.stroke();c.strokeStyle='rgba(255,240,200,.6)';c.beginPath();c.arc(x,y,r+r*.26,Math.PI*.1,Math.PI*.6);c.stroke();
 for(let k=0;k<4;k++){const a=k*Math.PI/2+Math.PI/4,gx=x+Math.cos(a)*(r+r*.13),gy=y+Math.sin(a)*(r+r*.13);const gg=c.createRadialGradient(gx-1,gy-1,.3,gx,gy,3);gg.addColorStop(0,'#fff');gg.addColorStop(.4,['#7fd0ff','#ff6a7a','#7fffa0','#ffe08a'][k]);gg.addColorStop(1,'#222');c.fillStyle=gg;c.beginPath();c.arc(gx,gy,2.8,0,7);c.fill()}c.restore()}
let hudKey='',hudC=null;
function drawHud(t){const best=Math.max(save.best,G.score);const key=G.score+'|'+best+'|'+save.jokers.clear+save.jokers.shuffle+save.jokers.slot+'|'+(save.avatar?save.avatar.length:0)+'|'+(avatarImg&&avatarImg.complete);
 if(key!==hudKey||!hudC){hudKey=key;const k=Math.min(2,S*DPR);if(!hudC){hudC=document.createElement('canvas')}hudC.width=Math.ceil(W*k);hudC.height=Math.ceil(H*k);const c=hudC.getContext('2d');c.scale(k,k);c.textAlign='center';c.font='900 36px Arial Black,Arial,sans-serif';const g=c.createLinearGradient(0,8,0,46);g.addColorStop(0,'#fff6c8');g.addColorStop(.45,'#ffc94a');g.addColorStop(.6,'#c8800e');g.addColorStop(1,'#ffe08a');c.shadowColor='#ff9a2a';c.shadowBlur=12;c.fillStyle=g;c.fillText(G.score.toLocaleString('tr-TR'),210,44);c.shadowBlur=0;
  c.font='800 12px Trebuchet MS,sans-serif';c.fillStyle='#8fb4ff';c.fillText('🏆 Rekor '+best.toLocaleString('tr-TR'),210,62);drawAvatar(c,370,52,30);
  ['clear','shuffle','slot'].forEach((kk,i)=>{const [x,y,w]=HUDZ.j[i];const n=save.jokers[kk];const cx=x+w-14,cy=y+14;c.beginPath();c.arc(cx,cy,12,0,7);const bg=c.createLinearGradient(0,cy-12,0,cy+12);bg.addColorStop(0,n?'#ff6a7a':'#666');bg.addColorStop(1,n?'#a3122a':'#333');c.fillStyle=bg;c.fill();c.lineWidth=2;c.strokeStyle='#ffd76a';c.stroke();c.fillStyle='#fff';c.font='900 12px Arial,sans-serif';c.textBaseline='middle';c.fillText(n,cx,cy+1);c.textBaseline='alphabetic';if(!n){c.fillStyle='rgba(0,0,0,.45)';c.beginPath();c.roundRect(x+4,y+4,w-8,104,16);c.fill()}})}
 ctx.drawImage(hudC,0,0,W,H);
 const lv=G.plates.filter(q=>q.state==='on').length,tg=Math.min(8+Math.floor(diff()*1.2),24);G._bp=lerp(G._bp||0,Math.max(0,Math.min(1,1-(lv-(tg-1))/Math.max(1,tg*.5))),.08);const p=G._bp,bx=91,bw=223,by=80,bh=16;ctx.fillStyle='rgba(0,0,0,.62)';ctx.fillRect(bx+bw*p,by,bw*(1-p),bh);
 const gs=sprite('glowdot',36,32,g=>{const rg=g.createRadialGradient(18,16,0,18,16,18);rg.addColorStop(0,'rgba(255,220,200,.95)');rg.addColorStop(1,'rgba(255,40,60,0)');g.fillStyle=rg;g.fillRect(0,0,36,32)});ctx.globalCompositeOperation='lighter';ctx.drawImage(gs,bx+bw*p-18,by-8,36,32);ctx.globalCompositeOperation='source-over';
 if(G.combo>=2){ctx.textAlign='center';ctx.font='900 '+(15+Math.min(G.combo,10))+'px Arial Black,sans-serif';ctx.fillStyle='#5ff07c';ctx.fillText('🔥 x'+G.combo+' KOMBO',210,302)}}
const inR=(x,y,r)=>x>=r[0]&&y>=r[1]&&x<=r[0]+r[2]&&y<=r[1]+r[3];
const SPRF={
 ice:g=>{g.translate(20,20);g.beginPath();for(let k=0;k<6;k++){const a=k*Math.PI/3+.3,r=k%2?17:19;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();const gr=g.createLinearGradient(-15,-15,15,15);gr.addColorStop(0,'rgba(230,250,255,.85)');gr.addColorStop(.5,'rgba(140,210,255,.45)');gr.addColorStop(1,'rgba(90,170,255,.75)');g.fillStyle=gr;g.fill();g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=1.5;g.stroke();g.strokeStyle='rgba(255,255,255,.6)';g.beginPath();g.moveTo(-8,-10);g.lineTo(-2,-2);g.lineTo(-6,6);g.moveTo(4,-12);g.lineTo(8,0);g.stroke()},
 lock:g=>{g.translate(20,21);g.fillStyle='rgba(0,0,0,.45)';g.beginPath();g.arc(0,0,16,0,7);g.fill();g.strokeStyle='#ffd25a';g.lineWidth=3;g.beginPath();g.arc(0,-5,6,Math.PI,0);g.stroke();const gr=g.createLinearGradient(0,-4,0,10);gr.addColorStop(0,'#ffe58a');gr.addColorStop(1,'#c07a10');g.fillStyle=gr;g.beginPath();g.roundRect(-9,-4,18,14,3);g.fill()},
 rainbow:g=>{g.translate(20,20);const cg=g.createConicGradient?g.createConicGradient(0,0,0):null;if(cg){['#ff2a2a','#ffd400','#22dd44','#00e5ff','#1e6bff','#ff3fc8','#ff2a2a'].forEach((c,i)=>cg.addColorStop(i/6,c));g.fillStyle=cg}else g.fillStyle='#fff';g.globalAlpha=.85;g.beginPath();g.arc(0,0,13,0,7);g.fill()},
 star:g=>{g.translate(20,20);g.fillStyle='rgba(255,255,255,.9)';g.font='900 12px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('★',0,1)},
 bomb:g=>{g.translate(20,20);const bg=g.createRadialGradient(-4,-4,1,0,0,13);bg.addColorStop(0,'#666');bg.addColorStop(1,'#0a0a0a');g.fillStyle=bg;g.beginPath();g.arc(0,0,12,0,7);g.fill();g.font='11px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('💣',0,1)},
 fuse:g=>{const rg=g.createRadialGradient(10,10,0,10,10,10);rg.addColorStop(0,'#fff6c0');rg.addColorStop(.35,'#ffa020');rg.addColorStop(1,'rgba(255,120,0,0)');g.fillStyle=rg;g.fillRect(0,0,20,20)},
 ring:g=>{g.strokeStyle='#ffd76a';g.lineWidth=2;g.beginPath();g.arc(20,20,17,0,7);g.stroke()},
 link:g=>{g.strokeStyle='#ffe08a';g.lineWidth=3;g.beginPath();g.ellipse(7,5,5,3,0,0,7);g.stroke()}};
const sp=(k)=>sprite(k,k==='fuse'?20:k==='link'?14:40,k==='fuse'?20:k==='link'?10:40,SPRF[k]);
function drawObstacle(s,x,y,t){
 if(s.chain&&s.id<s.chain.id&&s.chain.state==='board'){const [bx,by]=screwWorld(s.chain);const n=Math.max(3,Math.floor(Math.hypot(bx-x,by-y)/11)),an=Math.atan2(by-y,bx-x),L=sp('link');for(let i=0;i<n;i++){const u=(i+.5)/n,cx=lerp(x,bx,u),cy=lerp(y,by,u)+Math.sin(u*Math.PI)*10;ctx.save();ctx.translate(cx,cy);ctx.rotate(an+(i%2?.9:0));ctx.drawImage(L,-7,-5,14,10);ctx.restore()}}
 if(s.chain&&s.chain.state==='board')ctx.drawImage(sp('ring'),x-20,y-20,40,40);
 if(s.rainbow){ctx.save();ctx.translate(x,y);ctx.rotate(t*1.5);ctx.drawImage(sp('rainbow'),-20,-20,40,40);ctx.restore();ctx.drawImage(sp('star'),x-20,y-20,40,40)}
 if(s.bomb){ctx.drawImage(sp('bomb'),x-20,y-20,40,40);const fl=.6+.4*Math.sin(t*12),z=10+fl*6;ctx.globalCompositeOperation='lighter';ctx.drawImage(sp('fuse'),x+7-z/2,y-9-z/2,z,z);ctx.globalCompositeOperation='source-over'}
 if(s.ice){ctx.drawImage(sp('ice'),x-20,y-20,40,40);if(s.ice>1){ctx.fillStyle='#063a6a';ctx.font='900 12px sans-serif';ctx.textAlign='center';ctx.fillText(s.ice,x,y+5)}}
 else if(s.lock>G.L.done){ctx.drawImage(sp('lock'),x-20,y-20,40,40);ctx.fillStyle='#3a2200';ctx.font='900 10px sans-serif';ctx.textAlign='center';ctx.fillText(s.lock-G.L.done,x,y+8)}}
function draw(t){ctx.setTransform(1,0,0,1,0,0);if(state==='menu'||!G){ctx.fillStyle='#000';ctx.fillRect(0,0,CW,CH);return}
 if(bgCanvas)ctx.drawImage(bgCanvas,0,0);
 const sx=shake?(Math.random()-.5)*shake:0,sy=shake?(Math.random()-.5)*shake:0;ctx.setTransform(S,0,0,S,OX+sx*S,OY+sy*S);
 // embers
 ctx.save();ctx.globalCompositeOperation='lighter';if(0)for(const e of embers){e.y-=e.v*.016;if(e.y<-10){e.y=H+10;e.x=Math.random()*W}ctx.fillStyle=`hsla(${e.h},100%,65%,${.25+.25*Math.sin(t*2+e.p)})`;ctx.beginPath();ctx.arc(e.x+Math.sin(t+e.p)*8,e.y,e.s,0,7);ctx.fill()}ctx.restore();
 drawHud(t);ctx.save();ctx.font='800 12px Trebuchet MS,sans-serif';ctx.fillStyle='#e8b45a';ctx.textAlign='center';ctx.fillText('TEPSİ  '+G.tray.length+' / '+G.traySize,W/2,219);ctx.restore();
 ctx.save();ctx.beginPath();ctx.rect(-50,106,W+100,200);ctx.clip();G.leaving.forEach(drawBox);G.vboxes.forEach(b=>b&&drawBox(b));ctx.restore();
 for(let i=0;i<G.traySize;i++){const [x,y]=trayPos(i);ctx.beginPath();ctx.arc(x,y,20,0,7);const g=ctx.createLinearGradient(0,y-20,0,y+20);g.addColorStop(0,'#020308');g.addColorStop(1,'#1e2440');ctx.fillStyle=g;ctx.fill();ctx.strokeStyle=i>=G.tray.length?'rgba(90,180,255,.35)':'rgba(255,90,90,.6)';ctx.lineWidth=1.5;ctx.stroke()}
 if(G.traySize-G.tray.length<=1&&G.tray.length){ctx.save();const T=trayRect();ctx.strokeStyle=`rgba(255,60,60,${.4+.4*Math.sin(t*8)})`;ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(T.x,T.y,T.w,T.h,20);ctx.stroke();ctx.restore()}
 for(const s of G.tray)if(s.state==='tray')drawScrew(s.vx,s.vy,s.ci,s.vrot);
 if(G.reserve.length){ctx.font='800 12px sans-serif';ctx.fillStyle='#9fe6ff';ctx.textAlign='center';ctx.fillText('Bekleyen: '+G.reserve.length,W/2,BOARD.y+BOARD.h+28)}
 ctx.save();ctx.beginPath();ctx.rect(-500,BOARD.y-10,W+1000,H+500);ctx.clip();
 const ps=G.plates.filter(p=>p.state!=='gone').sort((a,b)=>a.z-b.z);
 for(const p of ps){if(p.shk>0){p.shk-=.016;p._sx=Math.sin(p.shk*70)*3*p.shk/.35}else p._sx=0;if(p.state==='fall'&&save.set.fx){ctx.save();ctx.globalCompositeOperation='lighter';for(let k=1;k<=1;k++){ctx.globalAlpha=.14;ctx.save();ctx.translate(p.x-p.vx*.02*k,p.y-p.vy*.02*k);ctx.rotate(p.rot-p.va*.02*k);ctx.drawImage(p.img,-p.R,-p.R,p.R*2,p.R*2);ctx.restore()}ctx.restore()}if(p.fade<1)p.fade=Math.min(1,p.fade+.03);ctx.save();ctx.translate(p.x+p._sx,p.y-(1-ease.outCubic(p.fade))*(p.dropIn?220:0));ctx.rotate(p.rot);ctx.globalAlpha=.94*p.fade;const _sc=p.dropIn?1:.85+.15*p.fade;ctx.scale(_sc,_sc);ctx.drawImage(p.img,-p.R,-p.R,p.R*2,p.R*2);ctx.restore();
  for(const s of p.screws){if(s.state!=='board')continue;const [x,y]=screwWorld(s);const w=s.wig>0?Math.sin(s.wig*60)*3:0;const dy=-(1-ease.outCubic(p.fade))*(p.dropIn?220:0);ctx.globalAlpha=p.fade;drawScrew(x+w,y+dy,s.ci,s.rot+p.rot);drawObstacle(s,x+w,y+dy,t);ctx.globalAlpha=1}}
 ctx.restore();
 {ctx.save();ctx.beginPath();ctx.roundRect(BOARD.x,BOARD.y,BOARD.w,BOARD.h,22);ctx.clip();ctx.globalCompositeOperation='lighter';const ph=(t%7)/7,sx=BOARD.x-200+ph*(BOARD.w+400);const swp=sprite('sweep',120,8,g=>{const sg=g.createLinearGradient(0,0,120,0);sg.addColorStop(0,'rgba(255,255,255,0)');sg.addColorStop(.5,'rgba(255,245,220,.10)');sg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=sg;g.fillRect(0,0,120,8)});ctx.save();ctx.transform(1,0,-.35,1,0,0);ctx.drawImage(swp,sx-60+BOARD.y*.35,BOARD.y,120,BOARD.h);ctx.restore();
  if(save.set.fx)for(const d of dust){d.y-=d.v*.016;d.x+=Math.sin(t*.7+d.p)*.15;if(d.y<BOARD.y){d.y=BOARD.y+BOARD.h;d.x=BOARD.x+Math.random()*BOARD.w}const tw=Math.max(0,Math.sin(t*d.f+d.p));ctx.globalAlpha=.15+.6*tw*tw;ctx.fillStyle=d.c;ctx.fillRect(d.x-d.s,d.y-d.s,d.s*2,d.s*2);if(tw>.97){ctx.globalAlpha=.6;ctx.fillRect(d.x-4,d.y-.4,8,.8);ctx.fillRect(d.x-.4,d.y-4,.8,8)}}
  ctx.restore()}
 for(const s of G.screws){if(s.state!=='lift'&&s.state!=='fly')continue;const [x,y,sc]=sPos(s);ctx.save();ctx.globalAlpha=.25;ctx.beginPath();ctx.ellipse(x,y+22,12*sc,5,0,0,7);ctx.fillStyle='#000';ctx.fill();ctx.restore();
  if(save.set.fx&&s.state==='fly'){const gw=sprite('fg'+s.ci,48,48,g=>{const rg=g.createRadialGradient(24,24,0,24,24,24);rg.addColorStop(0,CV(s.ci));rg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=rg;g.fillRect(0,0,48,48)});ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.5;ctx.drawImage(gw,x-24*sc,y-24*sc,48*sc,48*sc);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}drawScrew(x,y,s.ci,s.vrot,sc)}
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(const f of fx){const q=f.t/f.life;if(f.k==='spark'){ctx.strokeStyle=f.c;ctx.globalAlpha=1-q;ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(f.x,f.y);ctx.lineTo(f.x-f.vx*.035,f.y-f.vy*.035);ctx.stroke()}else if(f.k==='flash'){const fl=sprite('flash',80,80,g=>{const rg=g.createRadialGradient(40,40,0,40,40,40);rg.addColorStop(0,'rgba(255,255,255,1)');rg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=rg;g.fillRect(0,0,80,80)});ctx.globalAlpha=1-q;ctx.drawImage(fl,f.x-40,f.y-40,80,80)}else if(f.k==='ring'){ctx.globalAlpha=1-q;ctx.strokeStyle=f.c;ctx.lineWidth=4*(1-q);ctx.beginPath();ctx.arc(f.x,f.y,16+q*26,0,7);ctx.stroke()}}
 ctx.restore();
 for(const f of fx){if(f.k==='big'){const q=f.t/f.life;const sc=q<.15?ease.outBack(q/.15):1;ctx.save();ctx.globalAlpha=q>.7?(1-q)/.3:1;ctx.translate(f.x,f.y-q*20);ctx.scale(sc,sc);ctx.font='900 30px Arial Black,sans-serif';ctx.textAlign='center';ctx.lineWidth=7;ctx.strokeStyle='rgba(0,0,0,.85)';ctx.strokeText(f.s,0,0);ctx.fillStyle=f.c;ctx.fillText(f.s,0,0);ctx.restore();continue}if(f.k==='wave'){const q=f.t/f.life;ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=1-q;ctx.lineWidth=14*(1-q);ctx.strokeStyle='#ffd76a';ctx.beginPath();ctx.arc(f.x,f.y,20+q*260,0,7);ctx.stroke();ctx.restore();continue}if(f.k==='txt'){const q=f.t/f.life;ctx.save();ctx.globalAlpha=1-q*q;ctx.font='900 '+(16+(1-q)*4)+'px Arial Black,sans-serif';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='rgba(0,0,0,.8)';ctx.strokeText(f.s,f.x,f.y-q*40);ctx.fillStyle=f.c;ctx.fillText(f.s,f.x,f.y-q*40);ctx.restore();continue}if(f.k!=='conf'&&f.k!=='shard')continue;const q=f.t/f.life;ctx.save();ctx.globalAlpha=1-q*q;ctx.translate(f.x,f.y);ctx.rotate(f.r);ctx.fillStyle=f.c;if(f.k==='shard'){ctx.beginPath();ctx.moveTo(0,-5);ctx.lineTo(3,0);ctx.lineTo(0,5);ctx.lineTo(-3,0);ctx.fill()}else ctx.fillRect(-4,-2.5,8,5);ctx.restore()}ctx.globalAlpha=1}
// ---------- menu fx (particle canvas over art) ----------
const mc=$('#mfx'),mctx=mc.getContext('2d');let mparts=[];
function menuFx(dt,t){const r=mc.getBoundingClientRect();if(mc.width!==Math.round(r.width*DPR)){mc.width=Math.round(r.width*DPR);mc.height=Math.round(r.height*DPR)}const w=mc.width,h=mc.height;mctx.clearRect(0,0,w,h);
 if(mparts.length<70)mparts.push({x:Math.random()*w,y:h*(.3+Math.random()*.75),vy:-(15+Math.random()*50)*DPR,vx:(Math.random()-.5)*10*DPR,s:(0.6+Math.random()*1.8)*DPR,l:0,L:2+Math.random()*3,h:[42,45,280,200][Math.random()*4|0]});
 mctx.globalCompositeOperation='lighter';for(const p of mparts){p.l+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const a=Math.sin(p.l/p.L*Math.PI);mctx.fillStyle=`hsla(${p.h},100%,65%,${a*.8})`;mctx.beginPath();mctx.arc(p.x,p.y,p.s,0,7);mctx.fill()}mparts=mparts.filter(p=>p.l<p.L);
 // lightning flicker
 const fl=$('#mflash');if(Math.random()<dt*.7&&!fl._on){fl._on=1;fl.style.opacity=.55+Math.random()*.4;setTimeout(()=>{fl.style.opacity=0;setTimeout(()=>{fl.style.opacity=.4;setTimeout(()=>{fl.style.opacity=0;fl._on=0},70)},60)},60)}}
// ---------- music (user MP3, seamless WebAudio loop) ----------
const MVOL=.55;let mBuf=null,mSrc=null,mGain=null,mLoading=false;
function musicTick(){const a=AC;if(!a)return;if(!mGain){mGain=a.createGain();mGain.gain.value=0;mGain.connect(a.destination)}
 const want=save.set.music?MVOL:0;mGain.gain.setTargetAtTime(want,a.currentTime,.15);
 if(!mBuf){if(!mLoading){mLoading=true;fetch('audio/music.mp3').then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>a.decodeAudioData(b,ok,no))).then(b=>{mBuf=b}).catch(()=>{mLoading=false})}return}
 if(!mSrc&&save.set.music){mSrc=a.createBufferSource();mSrc.buffer=mBuf;mSrc.loop=true;mSrc.connect(mGain);mSrc.start()}}
setInterval(()=>{if(AC&&!document.hidden)musicTick()},200);
['pointerdown','touchstart','keydown'].forEach(ev=>document.addEventListener(ev,()=>{ac();musicTick()},{passive:true}));
document.addEventListener('visibilitychange',()=>{if(AC){document.hidden?AC.suspend():AC.resume()}});
// ---------- online leaderboard (pluggable) ----------
const LBC=window.VK_LB||{provider:'none'};
const LB={
 enabled(){return LBC.provider==='firebase'&&!!(window.VKO&&VKO.db)||LBC.provider==='dreamlo'&&LBC.publicCode&&LBC.privateCode||LBC.provider==='rest'&&LBC.url},
 async get(url){const c=new AbortController();const t=setTimeout(()=>c.abort(),7000);try{const r=await fetch(url,{signal:c.signal,cache:'no-store'});if(!r.ok)throw new Error(r.status);return await r.text()}finally{clearTimeout(t)}},
 async top(){if(LBC.provider==='firebase')return VKO.top();if(LBC.provider==='dreamlo'){const j=JSON.parse(await LB.get(`${LBC.base||'https://www.dreamlo.com/lb/'}${LBC.publicCode}/json`));let e=j&&j.dreamlo&&j.dreamlo.leaderboard&&j.dreamlo.leaderboard.entry;e=!e?[]:Array.isArray(e)?e:[e];return e.map(x=>({name:String(x.name),score:+x.score,uid:x.text||''})).sort((a,b)=>b.score-a.score)}
  if(LBC.provider==='rest'){return JSON.parse(await LB.get(LBC.url.replace(/\/$/,'')+'/top?n=500'))}return []},
 async submit(name,score,secs){if(LBC.provider==='firebase')return VKO.submit(name,score,secs);if(LBC.provider==='dreamlo'){await LB.get(`${LBC.base||'https://www.dreamlo.com/lb/'}${LBC.privateCode}/add/${encodeURIComponent(name)}/${score}/${Math.round(secs)}/${encodeURIComponent(save.uid)}`);return}
  if(LBC.provider==='rest'){await fetch(LBC.url.replace(/\/$/,'')+'/submit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,score,secs,uid:save.uid})})}}};
if(!save.uid){save.uid=Math.random().toString(36).slice(2,10);persist()}
if(!save.scores)save.scores=[];if(save.best===undefined)save.best=0;if(save.total===undefined)save.total=0;
const validScore=(sc,t)=>sc>=0&&sc<=200+t*400;
async function flushPending(){if(!LB.enabled()||!save.pending||!save.name)return;try{await LB.submit(save.name,save.pending.s,save.pending.t);save.pending=null;persist()}catch(e){}}
// ---------- UI ----------
const screens=['menu','levels','gallery','settings','pause','win','lose','namescr'];
function show(id){screens.forEach(s=>$('#'+s).classList.toggle('hidden',s!==id));const inGame=['play','pause','lose'].includes(id);$('#hud').classList.add('hidden');$('#jokers').classList.add('hidden');state=['levels','gallery','settings','namescr'].includes(id)?'menu':id;if(['levels','gallery','settings','namescr'].includes(id))$('#menu').classList.remove('hidden')}
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),1500)}
function updateHud(){if(!G)return;$('#lvlTitle').textContent=G.score.toLocaleString('tr-TR');$('#limits').innerHTML=`<span>🏆 Rekor ${Math.max(save.best,G.score).toLocaleString('tr-TR')}</span>`+(G.combo>=2?`<span class="combo">🔥 x${G.combo} KOMBO</span>`:'');$('#ptext').textContent='⚠ YENİ KATMAN';
 $('#rescueChip').innerHTML=animalHTML(save.rescued.length?save.rescued[save.rescued.length-1]:0,true);
 document.querySelectorAll('.joker').forEach(b=>{const n=save.jokers[b.dataset.j];b.querySelector('.jc').textContent=n;b.classList.toggle('off',n<=0)})}
function startGame(){fx=[];newGame();G.wall=performance.now();show('play');updateHud();setTimeout(()=>toast('Sonsuz mod! En yüksek skoru yap'),300)}
function animalHTML(i,small){return `<span class="med${small?' sm':''}" style="--h:${(i*47)%360}"><span>${ANIMALS[i][0]}</span></span>`}
function gameOver(msg){if(G.overShown)return;G.over=true;G.overShown=1;const sc=G.score,t=(performance.now()-G.wall)/1000;const nb=sc>save.best&&sc>0;
 if(validScore(sc,t)){if(nb)save.best=sc;save.total+=sc;save.scores.push({s:sc,d:Date.now(),c:G.maxCombo});save.scores.sort((a,b)=>b.s-a.s);save.scores=save.scores.slice(0,10);if(nb){save.pending={s:sc,t};}}persist();flushPending();
 $('#loseTitle').textContent=msg||'Tepsi Doldu!';$('#goScore').textContent=sc.toLocaleString('tr-TR');$('#goBest').textContent='Rekor: '+save.best.toLocaleString('tr-TR');$('#goStats').textContent=`${G.cleared} plaka · ${G.L.done} kutu · en iyi kombo x${G.maxCombo} · ${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;
 $('#newRec').classList.toggle('hidden',!nb);$('#lContinue').style.display=save.jokers.clear>0&&!G.continued?'':'none';
 SFX.lose();vib([60,60,60]);show('lose');if(nb){setTimeout(()=>{SFX.win();confetti(W/2,250,'#ffd02e');confetti(W/2,250,'#ff5fb4');vib([30,50,30,50,80])},500)}}
function useJoker(k){if(state!=='play'||!G||G.over)return;if(save.jokers[k]<=0){toast('Joker kalmadı! Puan topladıkça yeni joker kazanırsın.');return}
 if(k==='clear'){if(!G.tray.length){toast('Tepsi zaten boş');return}G.tray.forEach((s,i)=>{const [x,y]=trayPos(i);sparks(x,y,'#9fe6ff');s.state='reserve'});G.reserve.push(...G.tray);G.L.reserve.push(...G.L.tray);G.tray=[];G.L.tray=[];toast('Tepsi temizlendi!')}
 else if(k==='shuffle'){const ss=G.screws.filter(s=>s.state==='board');if(ss.length<2){toast('Karıştıracak vida yok');return}const cs=shuffle(ss.map(s=>s.ci));ss.forEach((s,i)=>{s.ci=cs[i];s.wig=.4;const [x,y]=screwWorld(s);ring(x,y,CV(s.ci))});toast('Renkler karıştı!')}
 else if(k==='slot'){if(G.traySize>=6){toast('Maksimum slot');return}G.traySize++;G.L.traySize++;toast('+1 Tepsi slotu!')}
 save.jokers[k]--;G.jokersUsed++;persist();SFX.joker();vib(30);updateHud()}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
function rowHTML(i,name,score,me){return `<div class="srow${me?' me':''}${i<3?' top'+i:''}"><b>${i+1}</b>${me&&save.avatar?`<img class="rav" src="${save.avatar}">`:''}<span>${esc(name)}</span><em>${(+score).toLocaleString('tr-TR')}</em></div>`}
function localList(){return save.scores.map(x=>({name:save.name||'Sen',score:x.s}))}
async function buildScores(tab){tab=tab||'world';document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('on',t.dataset.t===tab));const box=$('#scoreList'),me=$('#myRank');
 if(tab==='local'){const l=localList();box.innerHTML=l.length?l.map((x,i)=>rowHTML(i,new Date(save.scores[i].d).toLocaleDateString('tr-TR'),x.score,false)).join(''):'<p class="sub">Henüz skor yok. Hadi oyna!</p>';me.textContent='En iyi: '+save.best.toLocaleString('tr-TR');return}
 if(!LB.enabled()){box.innerHTML='<p class="sub">🌐 Çevrimiçi sıralama henüz yapılandırılmadı.<br>Yerel skorların gösteriliyor.</p>'+localList().map((x,i)=>rowHTML(i,x.name,x.score,true)).join('');me.textContent='';return}
 box.innerHTML='<p class="sub">Yükleniyor…</p>';await flushPending();
 try{const all=await LB.top();const i=all.findIndex(x=>x.name===save.name);box.innerHTML=all.slice(0,50).map((x,k)=>rowHTML(k,x.name,x.score,x.name===save.name)).join('')||'<p class="sub">İlk sen ol!</p>';me.textContent=i>=0?`Senin sıran: #${i+1} / ${all.length} · ${all[i].score.toLocaleString('tr-TR')}`:'Henüz sıralamada değilsin'}
 catch(e){box.innerHTML='<p class="sub">⚠ Bağlantı yok — yerel skorlar:</p>'+localList().map((x,i)=>rowHTML(i,x.name,x.score,true)).join('');me.textContent=''}}
function buildGallery(){const g=$('#galGrid');g.innerHTML='';const tot=save.total;ANIMALS.forEach(([e,n],i)=>{const d=document.createElement('div');const ok=save.rescued.includes(i);d.className='gcell'+(ok?'':' lock');d.innerHTML=animalHTML(i,true)+`<span class="gn">${ok?n:animalTh(i).toLocaleString('tr-TR')+' puan'}</span>`;g.appendChild(d)});$('#galSub').textContent=`${save.rescued.length} / ${NLV} minik kurtarıldı · Toplam puan: ${tot.toLocaleString('tr-TR')}`}
function menu(){$('#mLvl').textContent='Rekor: '+save.best.toLocaleString('tr-TR');$('#mGal').textContent=save.rescued.length+'/'+NLV;G=null;show('menu');if(!save.name)setTimeout(()=>askName(true),400)}
function askName(first){$('#nameIn').value=save.name||'';$('#nameErr').textContent='';$('#nameCancel').style.display=first?'none':'';show('namescr');setTimeout(()=>$('#nameIn').focus(),200)}
async function setName(){const v=$('#nameIn').value.trim().replace(/\s+/g,' ');if(!/^[\p{L}\p{N}_ .-]{3,16}$/u.test(v)){$('#nameErr').textContent='3-16 karakter: harf, rakam, _ . -';return}
 if(LB.enabled()){$('#nameErr').textContent='Kontrol ediliyor…';try{const all=await LB.top();const hit=all.find(x=>x.name.toLowerCase()===v.toLowerCase()&&x.uid&&x.uid!==save.uid);if(hit){$('#nameErr').textContent='Bu isim alınmış, başka bir tane dene';return}}catch(e){}}
 const changed=save.name&&save.name!==v;save.name=v;if(changed&&save.best)save.pending={s:save.best,t:save.best/60+60};persist();flushPending();toast('Hoş geldin, '+v+'!');menu()}
function pickAvatar(){const i=$('#avIn');i.value='';i.click()}
$('#avIn')&&$('#avIn').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];if(!f)return;const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=192;const m=Math.min(im.width,im.height);c.getContext('2d').drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,192,192);save.avatar=c.toDataURL('image/jpeg',.82);persist();loadAvatar();refreshAv();toast('Profil fotoğrafı güncellendi!');URL.revokeObjectURL(im.src)};im.src=URL.createObjectURL(f)});
function refreshAv(){document.querySelectorAll('.avimg').forEach(c=>{const x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);drawAvatar(x,c.width/2,c.height/2,c.width/2-2,false)})}
loadAvatar();if(avatarImg)avatarImg.onload=refreshAv;
function bind(id,f){$(id).addEventListener('click',()=>{ac();SFX.click();f()})}
bind('#mPlay',startGame);bind('#mLevels',()=>{show('levels');buildScores('world')});bind('#mGallery',()=>{buildGallery();show('gallery')});
bind('#mSettings',()=>{$('#sSound').checked=save.set.sound;$('#sMusic').checked=save.set.music;$('#sVib').checked=save.set.vib;$('#sFx').checked=save.set.fx;$('#sName').textContent=save.name||'-';show('settings');refreshAv()});
document.querySelectorAll('.tab').forEach(t=>t.addEventListener('click',()=>{SFX.click();buildScores(t.dataset.t)}));
document.querySelectorAll('.back').forEach(b=>b.addEventListener('click',()=>{SFX.click();menu()}));
[['sound','#sSound'],['music','#sMusic'],['vib','#sVib'],['fx','#sFx']].forEach(([k,id])=>{const el=$(id);el.addEventListener('change',()=>{save.set[k]=el.checked;persist();ac()})});
bind('#sReset',()=>{if(confirm('Tüm ilerleme silinsin mi?')){const n=save.name,u=save.uid;localStorage.removeItem(SKEY);localStorage.setItem(SKEY,JSON.stringify({name:n,uid:u}));location.reload()}});
bind('#sNameBtn',()=>askName(false));bind('#sAvBtn',pickAvatar);bind('#nameOk',setName);bind('#nameCancel',menu);$('#nameIn').addEventListener('keydown',e=>{if(e.key==='Enter')setName()});
bind('#btnPause',()=>{if(state==='play')show('pause')});bind('#pResume',()=>show('play'));bind('#pRestart',()=>{if(G&&G.score>0&&!G.over)gameOver('Yeniden başlatıldı');startGame()});bind('#pMenu',()=>{if(G&&!G.over&&G.score>0){gameOver('Oyun bitti')}else menu()});
bind('#lRetry',startGame);bind('#lMenu',menu);
bind('#lContinue',()=>{if(save.jokers.clear<=0){toast('Temizle jokeri yok');return}G.over=false;G.overShown=0;G.continued=1;G.L.lost=false;
 // revert stats recorded at game over so final score counts once
 const i=save.scores.findIndex(x=>x.s===G.score);if(i>=0)save.scores.splice(i,1);save.total-=G.score;persist();show('play');useJoker('clear')});
document.querySelectorAll('.joker').forEach(b=>b.addEventListener('click',()=>{ac();useJoker(b.dataset.j)}));
cv.addEventListener('pointerdown',e=>{ac();onTap(e.clientX,e.clientY)});
document.addEventListener('pointerdown',()=>ac(),{once:true});
addEventListener('resize',resize);
try{const A=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.App;if(A)A.addListener('backButton',()=>{if(state==='play')show('pause');else if(state==='pause')show('play');else if(['levels','gallery','settings','namescr'].some(x=>!$('#'+x).classList.contains('hidden'))){if(save.name)menu()}else if(state==='menu')A.exitApp();else menu()})}catch(e){}
window.__VKI={get save(){return save},get G(){return G},get state(){return state},toast,SFX,vib};window.__VK={startGame,get G(){return G},tapScrew,useJoker,accessible,menu,show,gameOver,LB,buildScores};
resize();menu();requestAnimationFrame(frame);
})();
