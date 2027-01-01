'use strict';
// Hayvanları Kurtar 3 — portrait board: rigid-body plates (planck.js), level generator, physics-verified solution order.
// Shared by the game (browser), the level worker and the node validator. Units: stage px (1080x2411); physics works in px/PPM.
(function(root){
const planck=root.planck||(typeof require!=='undefined'?require('./lib/planck.min.js'):null);
const V=planck.Vec2;
const PPM=100,G=28;                       // gravity in m/s^2 (1m = 100 stage px) – snappy but readable falls
const SR=50;                              // screw head radius (100px ≈ 33dp on a 360dp-wide phone)
const HIT=76;                             // tap radius (152px ≈ 50dp target)
const PW_=124;                            // bar width (thick)
const BOARD={x0:252,x1:827,y0:616,y1:1740};   // inner metal plate (stage px)
const WALL={x0:240,x1:839,y0:520,y1:1768};    // side walls of the frame, bottom is open
const COVER=SR*0.72;                      // a screw is blocked if a higher bar reaches this close to its centre
const rot=(x,y,a)=>{const c=Math.cos(a),s=Math.sin(a);return[x*c-y*s,x*s+y*c]};
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// ---------- geometry (capsules) ----------
function seg(p){const hl=(p.L-p.W)/2,c=Math.cos(p.a),s=Math.sin(p.a);return[p.x-c*hl,p.y-s*hl,p.x+c*hl,p.y+s*hl]}
function ptSegD2(px,py,x0,y0,x1,y1){const dx=x1-x0,dy=y1-y0,l=dx*dx+dy*dy;let t=l?((px-x0)*dx+(py-y0)*dy)/l:0;t=t<0?0:t>1?1:t;const ex=x0+dx*t-px,ey=y0+dy*t-py;return ex*ex+ey*ey}
function segSegD(a,b){// distance between two segments
 const d=Math.min(ptSegD2(a[0],a[1],b[0],b[1],b[2],b[3]),ptSegD2(a[2],a[3],b[0],b[1],b[2],b[3]),ptSegD2(b[0],b[1],a[0],a[1],a[2],a[3]),ptSegD2(b[2],b[3],a[0],a[1],a[2],a[3]));
 // proper intersection -> 0
 const o=(ax,ay,bx,by,cx,cy)=>Math.sign((bx-ax)*(cy-ay)-(by-ay)*(cx-ax));
 if(o(a[0],a[1],a[2],a[3],b[0],b[1])*o(a[0],a[1],a[2],a[3],b[2],b[3])<0&&o(b[0],b[1],b[2],b[3],a[0],a[1])*o(b[0],b[1],b[2],b[3],a[2],a[3])<0)return 0;
 return Math.sqrt(d)}
const overlapD=(p,q)=>segSegD(seg(p),seg(q))-(p.W/2+q.W/2);   // <0 : the two bars overlap
function coversPt(p,x,y,r){const s=seg(p);return ptSegD2(x,y,s[0],s[1],s[2],s[3])<(p.W/2+r)*(p.W/2+r)}
function screwXY(p,s){const[rx,ry]=rot(s.lx,s.ly||0,p.a);return[p.x+rx,p.y+ry]}
// ---------- the physical board ----------
// Rule set (2.5D): every bar has its own layer. Bars collide with each other in the board plane, EXCEPT pairs that
// already overlap (one is in front of the other) when one of them gets loose – those pass through each other until they
// separate, after which they are solid to each other too. So a released bar slides down and comes to rest on the bars it
// meets, can wedge against the frame, and can come to lie over other screws (blocking them until it moves again).
class Board{
 constructor(L){this.L=L;const w=this.w=new planck.World({gravity:V(0,G)});this.ign=new Set();this.t=0;this.events=[];
  this.ground=w.createBody();
  const wall=(x0,x1)=>{const b=w.createBody({position:V((x0+x1)/2/PPM,(WALL.y0+WALL.y1)/2/PPM)});b.createFixture(new planck.Box((x1-x0)/2/PPM,(WALL.y1-WALL.y0)/2/PPM),{friction:.4});b.setUserData({wall:1})};
  wall(WALL.x0-60,WALL.x0);wall(WALL.x1,WALL.x1+60);
  this.sheetGap=L.sheetGap==null?99:L.sheetGap;this.uq=[];this.ver=0;this.plates=L.plates.map((q,i)=>({id:i,layer:i,sheet:q.sheet==null?0:q.sheet,x:q.x,y:q.y,a:q.a,L:q.L,W:q.W||PW_,state:'fixed',joint:null,body:null,calm:0,
   screws:q.screws.map(s=>({id:s.id,lx:s.lx,ly:0,alive:true,color:s.color,plate:i}))}));
  this.screws=[];for(const p of this.plates)for(const s of p.screws)this.screws[s.id]=s;this.drawList=this.plates.slice();this.minLayer=0;
  for(const p of this.plates){const b=w.createBody({type:'static',position:V(p.x/PPM,p.y/PPM),angle:p.a,angularDamping:.9,linearDamping:.05});
   const hl=(p.L-p.W)/2/PPM,r=p.W/2/PPM,fd={density:1,friction:.55,restitution:.04};
   if(L.sheetGap!=null){const k=p.sheet;let m=1;for(let j=k-L.sheetGap;j<=k+L.sheetGap;j++)if(j>=0&&j<14)m|=1<<(j+1);fd.filterCategoryBits=1<<(k+1);fd.filterMaskBits=m}
   b.createFixture(new planck.Box(hl,r*.98),fd);b.createFixture(new planck.Circle(V(-hl,0),r),fd);b.createFixture(new planck.Circle(V(hl,0),r),fd);b.setUserData(p);p.body=b}
  w.on('pre-solve',c=>{const a=c.getFixtureA().getBody().getUserData(),b=c.getFixtureB().getBody().getUserData();if(!a||!b||a.wall||b.wall)return;if(Math.abs(a.sheet-b.sheet)>this.sheetGap){c.setEnabled(false);return}
   if(this.ign.has(a.id<b.id?a.id*1000+b.id:b.id*1000+a.id))c.setEnabled(false)});
  w.on('begin-contact',c=>{const a=c.getFixtureA().getBody(),b=c.getFixtureB().getBody();const va=a.getLinearVelocity(),vb=b.getLinearVelocity();const v=Math.hypot(va.x-vb.x,va.y-vb.y);if(v>1.2)this.events.push({k:'hit',v,p:a.getUserData()});
   const pa=a.getUserData(),pb=b.getUserData();if(v>.35){}else return;if(pa&&pa.frozen&&b.isAwake()&&b.isDynamic())this.uq.push(pa);if(pb&&pb.frozen&&a.isAwake()&&a.isDynamic())this.uq.push(pb)})}
 // ---- hidden bottom inserts (endless): a new bar slides in under everything, only where existing static bars fully hide it.
 // Inserts collide only with the frame walls, so they never change how the original bars move.
 hiddenSpot(q){const S=seg(q),rr=q.W/2+5,occ=this.plates.filter(o=>o.state==='fixed'&&o.body);if(!occ.length)return false;
  const x0=Math.min(S[0],S[2])-rr,x1=Math.max(S[0],S[2])+rr,y0=Math.min(S[1],S[3])-rr,y1=Math.max(S[1],S[3])+rr;
  for(let y=y0;y<=y1;y+=13)for(let x=x0;x<=x1;x+=13){if(ptSegD2(x,y,S[0],S[1],S[2],S[3])>rr*rr)continue;let ok=false;
   for(const o of occ){const T=seg(o),r=o.W/2-4;if(ptSegD2(x,y,T[0],T[1],T[2],T[3])<r*r){ok=true;break}}if(!ok)return false}
  return true}
 canInsert(q){const MIN2=(SR*2.25)*(SR*2.25);for(const sc of q.screws){const[sx,sy]=screwXY(q,sc);
   if(!(sx>BOARD.x0+SR+6&&sx<BOARD.x1-SR-6&&sy>BOARD.y0+SR+6&&sy<BOARD.y1-SR-6))return false;
   for(const s of this.screws){if(!s||!s.alive)continue;const Q=this.plates[s.plate];const[u,v]=screwXY(Q,s);if((sx-u)*(sx-u)+(sy-v)*(sy-v)<MIN2&&!coversPt(Q,sx,sy,COVER-6))return false}}
  return this.hiddenSpot(q)}
 addPlate(q){const i=this.plates.length;const p={id:i,layer:--this.minLayer,sheet:-1,insert:true,x:q.x,y:q.y,a:q.a,L:q.L,W:q.W||PW_,state:'fixed',joint:null,body:null,calm:0,
   screws:q.screws.map(s=>({id:s.id,lx:s.lx,ly:0,alive:true,color:s.color,plate:i}))};
  const b=this.w.createBody({type:'static',position:V(p.x/PPM,p.y/PPM),angle:p.a,angularDamping:2.2,linearDamping:.05});
  const hl=(p.L-p.W)/2/PPM,r=p.W/2/PPM,fd={density:1,friction:.55,restitution:.04,filterCategoryBits:1<<15,filterMaskBits:1};
  b.createFixture(new planck.Box(hl,r*.98),fd);b.createFixture(new planck.Circle(V(-hl,0),r),fd);b.createFixture(new planck.Circle(V(hl,0),r),fd);b.setUserData(p);p.body=b;
  this.plates.push(p);for(const s of p.screws)this.screws[s.id]=s;this.drawList.unshift(p);this.ver++;return p}
 unfreeze(p){if(p.frozen&&p.body){p.frozen=false;this.ver++;p.calm=0;p.body.setDynamic();p.body.setAwake(true)}}
 key(a,b){return a<b?a*1000+b:b*1000+a}
 loosen(p){for(const q of this.plates)if(q!==p&&q.state!=='gone'&&!q.insert&&!p.insert&&Math.abs(q.sheet-p.sheet)<=this.sheetGap&&overlapD(p,q)<-.5)this.ign.add(this.key(p.id,q.id))}
 removeScrew(id){const s=this.screws[id];if(!s||!s.alive)return;this.ver++;if(this.sheetGap<99)for(const q of this.plates)if(q.frozen)this.unfreeze(q);s.alive=false;const p=this.plates[s.plate];const left=p.screws.filter(q=>q.alive);
  if(left.length>=2)return;
  if(p.joint){this.w.destroyJoint(p.joint);p.joint=null}
  if(p.state==='fixed'){p.body.setDynamic();if(this.sheetGap<99)p.body.setAngularDamping(2.2);this.loosen(p)}
  if(left.length===1){const[wx,wy]=screwXY(p,left[0]);p.joint=this.w.createJoint(new planck.RevoluteJoint({},this.ground,p.body,V(wx/PPM,wy/PPM)));p.state='pivot';p.pin=[wx,wy]}
  else{p.state='free';p.pin=null}
  p.body.setAwake(true)}
 step(dt){this.w.step(dt||1/60,8,3);this.t++;
  for(const p of this.plates){if(p.state!=='pivot'&&p.state!=='free')continue;const b=p.body,q=b.getPosition();p.x=q.x*PPM;p.y=q.y*PPM;p.a=b.getAngle();
   if(p.state==='free'){const s=seg(p);if(Math.min(s[1],s[3])-p.W/2>WALL.y1+10){const v=b.getLinearVelocity();p.vx=v.x*PPM;p.vy=v.y*PPM;p.va=b.getAngularVelocity();this.w.destroyBody(b);p.body=null;p.state='gone';this.events.push({k:'out',p})}}}
  // endless boards: put nearly-still bars to sleep quickly (a pendulum would otherwise creep for many seconds)
  // (they are frozen as static bodies; any screw removal or a hit from a moving bar wakes them again)
  if(this.sheetGap<99){if(this.uq.length){for(const p of this.uq)this.unfreeze(p);this.uq.length=0}
   for(const p of this.plates){if((p.state!=='pivot'&&p.state!=='free')||!p.body||p.frozen||!p.body.isAwake())continue;const v=p.body.getLinearVelocity();
    if(v.x*v.x+v.y*v.y<.0016&&Math.abs(p.body.getAngularVelocity())<.04){if(++p.calm>=12){p.body.setStatic();p.frozen=true;p.calm=0;this.ver++}}else p.calm=0}}
  if(this.t%3===0&&this.ign.size){for(const k of[...this.ign]){const a=this.plates[(k/1000)|0],b=this.plates[k%1000];if(a.state==='gone'||b.state==='gone'||overlapD(a,b)>1.5)this.ign.delete(k)}}}
 moving(){for(const p of this.plates)if((p.state==='pivot'||p.state==='free')&&p.body&&!p.frozen&&p.body.isAwake())return true;return false}
 covered(s){const p=this.plates[s.plate];const[x,y]=screwXY(p,s);for(const q of this.plates){if(q.layer<=p.layer||q.state==='gone')continue;if(coversPt(q,x,y,COVER))return true}return false}
 exposed(){const out=[];for(const s of this.screws)if(s&&s.alive&&!this.covered(s))out.push(s);return out}
 alive(){let n=0;for(const s of this.screws)if(s&&s.alive)n++;return n}
 done(){return this.plates.every(p=>p.state==='gone')}
 settle(max){let n=0;do{this.step();n++}while(this.moving()&&n<(max||900));return n}
}
// ---------- difficulty ----------
const PALETTE=['red','blue','green','yellow','brown','pink','white','black'];
const PATTERNS=['candy','hazard','polka','checker'];
function diff(D){return{
 plates:Math.min(17,3+Math.round(D*.55)),
 colors:Math.min(8,2+Math.floor((D+1)/3)),
 depth:D<3?1:D<8?2:D<16?3:4,
 openBias:Math.min(.8,.35+D*.02),
 overlap:Math.min(1,.15+D*.05),          // how strongly the layout prefers bars lying over other bars/screws
 patterns:D<18?0:Math.min(4,1+Math.floor((D-18)/6))}}
const advD=lv=>lv<=12?lv:12+(lv-12)*.35;
const endD=n=>4+3*n;
// ---------- layout ----------
function layout(D,R){const P=diff(D);const plates=[],pts=[];const GS=40,gx=Math.ceil((BOARD.x1-BOARD.x0)/GS),gy=Math.ceil((BOARD.y1-BOARD.y0)/GS),cov=new Uint8Array(gx*gy);
 const inside=(x,y,m)=>x>BOARD.x0+m&&x<BOARD.x1-m&&y>BOARD.y0+m&&y<BOARD.y1-m;
 const ANG=[0,Math.PI/2,Math.PI/4,-Math.PI/4,.32,-.32,Math.PI/2-.3,-Math.PI/2+.3];
 for(let i=0;i<P.plates;i++){let best=null,bs=-1e9;
  for(let t=0;t<90;t++){const a=ANG[Math.floor(R()*ANG.length)]+(R()-.5)*.12;const W=PW_;
   const L=[300,340,380,430,480,540,600][Math.floor(R()*7)];const hl=(L-W)/2;
   const c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a));const ex=c*hl+W/2,ey=s*hl+W/2;
   if(2*ex>BOARD.x1-BOARD.x0-6||2*ey>BOARD.y1-BOARD.y0-6)continue;
   const x=BOARD.x0+ex+3+R()*(BOARD.x1-BOARD.x0-2*ex-6),y=BOARD.y0+ey+3+R()*(BOARD.y1-BOARD.y0-2*ey-6);
   const p={x,y,a,L,W,screws:[]};const lxs=[-hl,hl];if(L>=480&&R()<.55)lxs.splice(1,0,0);
   const sp=lxs.map(lx=>{const[rx,ry]=rot(lx,0,a);return[x+rx,y+ry,lx]});
   if(sp.some(([sx,sy])=>!inside(sx,sy,SR+6)))continue;
   if(sp.some(([sx,sy])=>pts.some(([u,v])=>(sx-u)*(sx-u)+(sy-v)*(sy-v)<(SR*2.25)*(SR*2.25))))continue;
   // a new screw must not sit on the rim of a lower bar's screw hole region in a way that hides it fully (keep readable)
   let sc=0;const S=seg(p);let fresh=0,tot=0;
   for(let iy=0;iy<gy;iy++)for(let ix=0;ix<gx;ix++){const px=BOARD.x0+ix*GS+GS/2,py=BOARD.y0+iy*GS+GS/2;if(ptSegD2(px,py,S[0],S[1],S[2],S[3])<(W/2)*(W/2)){tot++;if(!cov[iy*gx+ix])fresh++}}
   if(!tot)continue;
   sc+=fresh*(1.2-P.overlap*.7)+(tot-fresh)*P.overlap*.5;
   let blocks=0;for(const q of plates)for(const qs of q.screws){const[u,v]=screwXY(q,qs);if(coversPt(p,u,v,COVER))blocks++}
   const wantB=i<2?0:P.overlap*1.6;sc-=Math.abs(blocks-wantB)*6;
   if(plates.some(q=>Math.abs(q.x-x)<30&&Math.abs(q.y-y)<30))sc-=40;
   sc+=R()*4;if(sc>bs){bs=sc;best={p,sp}}}
  if(!best)continue;const p=best.p;p.screws=best.sp.map(([sx,sy,lx])=>({lx}));best.sp.forEach(([sx,sy])=>pts.push([sx,sy]));
  const S=seg(p);for(let iy=0;iy<gy;iy++)for(let ix=0;ix<gx;ix++){const px=BOARD.x0+ix*GS+GS/2,py=BOARD.y0+iy*GS+GS/2;if(ptSegD2(px,py,S[0],S[1],S[2],S[3])<(p.W/2)*(p.W/2))cov[iy*gx+ix]=1}
  plates.push(p)}
 // even screw count (pairs): drop a middle screw or remove the last bar's 3rd screw
 let n=plates.reduce((a,p)=>a+p.screws.length,0);
 if(n%2){const q=plates.find(p=>p.screws.length===3);if(q)q.screws.splice(1,1);else{const p=plates.pop();n-=p.screws.length;if(n%2){const q2=plates.find(p=>p.screws.length===3);if(q2)q2.screws.splice(1,1);else plates.pop()}}}
 let id=0;for(const p of plates)for(const s of p.screws)s.id=id++;
 return plates}
// ---------- colours along a physics-verified removal order ----------
// The tube is a stack: a screw clears with the one below it if they match. A colour sequence where every pair is
// properly nested (like brackets) with nesting depth <= 4 is therefore always playable in that order.
function colourOrder(n,P,R){const pal=PALETTE.slice();for(let i=pal.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[pal[i],pal[j]]=[pal[j],pal[i]]}
 let use=pal.slice(0,Math.min(P.colors,n/2));if(P.extra)use=use.concat(PATTERNS.slice(0,P.extra)).slice(0,n/2);
 for(let attempt=0;attempt<40;attempt++){const seq=[],st=[];let opens=n/2;
  for(let i=0;i<n;i++){const rem=n-i;const canOpen=opens>0&&st.length<P.depth&&st.length+1<=rem-1;const mustOpen=!st.length;
   if(mustOpen||(canOpen&&R()<P.openBias)){const top=st[st.length-1];const ch=use.filter(c=>c!==top&&!(st.length>=2&&c===st[st.length-2]&&R()<.7));const c=ch[Math.floor(R()*ch.length)]||use[0];st.push(c);seq.push(c);opens--}
   else{seq.push(st.pop())}}
  if(new Set(seq).size>=use.length||attempt===39)return seq}}
function patterns(seq,P,R){if(!P.patterns)return seq;const used=[...new Set(seq)];for(let i=used.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[used[i],used[j]]=[used[j],used[i]]}
 const m=new Map();used.slice(0,P.patterns).forEach((c,i)=>m.set(c,PATTERNS[i]));return seq.map(c=>m.get(c)||c)}
// ---------- full generator: layout -> simulate a removal order with real physics -> colour it ----------
function generate(D,seed,opt){opt=opt||{};const P=diff(D);let tries=0;const until=opt.until||0;
 for(let lay=0;lay<12;lay++){if(until&&Date.now()>until)return null;const R=rng(seed*7919+lay*104729+13);const plates=layout(D,R);
  const L={plates:plates.map(p=>({x:p.x,y:p.y,a:p.a,L:p.L,W:p.W,screws:p.screws.map(s=>({id:s.id,lx:s.lx}))}))};
  const n=plates.reduce((a,p)=>a+p.screws.length,0);if(n<4)continue;
  for(let ord=0;ord<5;ord++){tries++;const B=new Board(L);const order=[];const R2=rng(seed*31+lay*977+ord*7+1);let steps=0,ok=true;
   while(B.alive()){const ex=B.exposed();if(!ex.length){ok=false;break}
    // policy: mostly the top-most bars first (like a careful player), sometimes any exposed screw
    ex.sort((a,b)=>B.plates[b.plate].layer-B.plates[a.plate].layer);const s=R2()<.6?ex[Math.floor(R2()*Math.min(3,ex.length))]:ex[Math.floor(R2()*ex.length)];
    order.push(s.id);B.removeScrew(s.id);steps+=B.settle(900)}
   if(ok){steps+=B.settle(1500);if(!B.done()){ok=false}}
   if(!ok)continue;
   const seq=patterns(colourOrder(n,P,R2),P,R2);const colors=[];order.forEach((id,i)=>colors[id]=seq[i]);
   L.plates.forEach(p=>p.screws.forEach(s=>s.color=colors[s.id]));
   return{D,seed,L,order,colors,diff:P,tries,steps}}}
 return null}
// ---------- ENDLESS (3.0.2): crowded, layered boards ----------
// Crowding comes from LAYERS, not smaller pieces: every layer is a full sheet of big bars; screws of lower layers may sit
// under upper bars (hidden, revealed while digging). Two screws closer than 2.25*SR are only allowed when the upper bar
// clearly covers the lower screw, so visible screws never overlap.
function endDiff(n){
 if(n<=1)return{target:16,perLayer:12,colors:3,depth:2,openBias:.45,patterns:0};
 if(n===2)return{target:26,perLayer:14,colors:4,depth:3,openBias:.5,patterns:0};
 return{target:Math.min(140,2*Math.round((44+(n-3)*3.6)/2)),perLayer:18,
  colors:Math.min(8,4+Math.floor((n-3)/3)),depth:n<5?3:4,openBias:Math.min(.88,.55+n*.015),
  patterns:n<10?0:Math.min(4,1+Math.floor((n-10)/4)),inserts:Math.min(18,3+Math.round((n-3)*.6))}}
function layoutLayers(P,R){const plates=[],layerOf=[];const K=Math.max(2,Math.ceil(P.target/P.perLayer));const quota=Math.ceil(P.target/K);
 const inside=(x,y,m)=>x>BOARD.x0+m&&x<BOARD.x1-m&&y>BOARD.y0+m&&y<BOARD.y1-m;
 const SETS=[[0,Math.PI/2],[Math.PI/4,-Math.PI/4],[Math.PI/2,.35,-.35],[-Math.PI/4,Math.PI/4,0],[Math.PI/2-.3,-Math.PI/2+.3,0]];
 let total=0;const MIN2=(SR*2.25)*(SR*2.25);
 for(let k=0;k<14&&total<P.target;k++){const ang=SETS[(k+Math.floor(R()*SETS.length))%SETS.length];const mine=[];let got=0,fails=0;
  const want=Math.min(quota,P.target-total);
  while(got<want&&fails<260){let best=null,bs=-1e9;
   for(let t=0;t<36;t++){const a=ang[Math.floor(R()*ang.length)]+(R()-.5)*.14;const W=PW_;
    const L=[300,330,370,420,480,540][Math.floor(R()*6)];const hl=(L-W)/2;
    const c=Math.abs(Math.cos(a)),sn=Math.abs(Math.sin(a));const ex=c*hl+W/2,ey=sn*hl+W/2;
    if(2*ex>BOARD.x1-BOARD.x0-6||2*ey>BOARD.y1-BOARD.y0-6)continue;
    const x=BOARD.x0+ex+3+R()*(BOARD.x1-BOARD.x0-2*ex-6),y=BOARD.y0+ey+3+R()*(BOARD.y1-BOARD.y0-2*ey-6);
    const p={x,y,a,L,W,screws:[]};const lxs=[-hl,hl];if(L>=480&&R()<.5)lxs.splice(1,0,0);
    if(got+lxs.length>want+1)continue;
    const sp=lxs.map(lx=>{const[rx,ry]=rot(lx,0,a);return[x+rx,y+ry,lx]});
    if(sp.some(([sx,sy])=>!inside(sx,sy,SR+6)))continue;
    // same layer: bars must not overlap
    if(mine.some(q=>overlapD(p,q)<4))continue;
    let bad=false,hides=0;
    for(let i=0;i<plates.length&&!bad;i++){const q=plates[i];for(const qs of q.screws){const[u,v]=screwXY(q,qs);
      const near=sp.some(([sx,sy])=>(sx-u)*(sx-u)+(sy-v)*(sy-v)<MIN2);
      const cov=coversPt(p,u,v,COVER-6);
      if(near&&!cov){bad=true;break}if(cov)hides++}}
    if(bad)continue;
    // prefer hiding lower screws (occlusion) and lying across lower bars; tight packing within the layer
    let sc=hides*(k?3:0)+R()*3;for(const q of mine){const d=overlapD(p,q);if(d<60)sc+=1.5}
    if(sc>bs){bs=sc;best={p,sp}}}
   if(!best){fails+=12;continue}
   const p=best.p;p.screws=best.sp.map(([sx,sy,lx])=>({lx}));p.sheet=k;plates.push(p);mine.push(p);layerOf.push(k);got+=p.screws.length;total+=p.screws.length;fails=0}
 }
 let n=total;if(n%2){const q=plates.slice().reverse().find(p=>p.screws.length===3);if(q)q.screws.splice(1,1);else{plates.pop()}}
 let id=0;for(const p of plates)for(const s of p.screws)s.id=id++;
 return plates}
let SHEETGAP=1;
// 3.0.6 Macera after Lv10: same crowded layered engine as endless, ramped by level (1-10 untouched)
function macDiff(lv){lv=Math.min(lv,80);const r=(a,b,t)=>a+(b-a)*Math.max(0,Math.min(1,t));
 const target=2*Math.round((lv<=25?r(30,58,(lv-11)/14):lv<=50?r(60,100,(lv-26)/24):r(104,140,(lv-51)/29))/2);
 return{target,perLayer:lv<=25?14:lv<=50?16:18,colors:lv<15?5:lv<20?6:lv<30?7:8,depth:lv<=15?3:4,
  openBias:lv<=50?r(.6,.8,(lv-11)/39):r(.82,.9,(lv-51)/20),patterns:lv<20?0:lv<35?1:lv<50?2:lv<65?3:4,
  inserts:lv<16?0:lv<=25?Math.round(r(2,5,(lv-16)/9)):lv<=50?Math.round(r(6,12,(lv-26)/24)):Math.round(r(13,18,(lv-51)/29))}}
const boostersFor=lv=>2;   // 3.0.8: 2 Temizle + 2 Karıştır per level, every mode & band
// opt.P: difficulty override; opt.until: wall-clock deadline (ms) -> returns null instead of running long (3.0.6 hang fix)
function genEndless(nLv,seed,opt){opt=opt||{};const P=opt.P||endDiff(nLv);const until=opt.until||0;let tries=0;const NI=P.inserts||0;
 for(let lay=0;lay<8;lay++){if(until&&Date.now()>until)return null;const R=rng(seed*7919+lay*104729+29);const plates=layoutLayers(P,R);
  const L={sheetGap:SHEETGAP,plates:plates.map(p=>({x:p.x,y:p.y,a:p.a,L:p.L,W:p.W,sheet:p.sheet,screws:p.screws.map(s=>({id:s.id,lx:s.lx}))}))};
  const n0=plates.reduce((a,p)=>a+p.screws.length,0);if(n0<4||n0%2)continue;
  for(let ord=0;ord<3;ord++){tries++;const R2=rng(seed*31+lay*977+ord*7+3),R3=rng(seed*17+lay*131+ord*3+11);
   const base=colourOrder(n0,Object.assign({},P,{extra:P.patterns}),R2);const types=[...new Set(base)];
   const B=new Board(L);const order=[],colors=[];let bi=0,tube=[],steps=0,ok=true,nid=n0;const inserts=[];
   // insert schedule (by base removals): dense early, tapering off, none in the last ~40%
   const sched=[];for(let j=0;j<NI;j++)sched.push(Math.round(n0*(.08+.5*Math.pow((j+1)/NI,1.35))));let sj=0;
   L.plates.forEach(p=>p.screws.forEach(s=>s.color=null));
   const removeOne=(s)=>{let c=s.color;if(c==null){c=base[bi++];s.color=c;colors[s.id]=c}else colors[s.id]=c;
    const r=pushTube(tube,c);if(r.over)return false;tube=r.tube;order.push(s.id);B.removeScrew(s.id);steps+=B.settle(900);return true};
   while(B.alive()){if(until&&Date.now()>until)return null;
    // try the scheduled hidden inserts
    while(sj<sched.length&&bi>=sched[sj]){sj++;
     for(let t=0;t<120;t++){const a=[0,Math.PI/2,Math.PI/4,-Math.PI/4,.35,-.35][Math.floor(R3()*6)]+(R3()-.5)*.1;const Lq=[300,330,370,420][Math.floor(R3()*4)];const hl=(Lq-PW_)/2;
      const q={x:BOARD.x0+80+R3()*(BOARD.x1-BOARD.x0-160),y:BOARD.y0+80+R3()*(BOARD.y1-BOARD.y0-160),a,L:Lq,W:PW_,screws:[{lx:-hl},{lx:hl}]};
      if(!B.canInsert(q))continue;const c=types[Math.floor(R3()*types.length)];q.screws=q.screws.map(sc=>({id:nid++,lx:sc.lx,color:c}));
      B.addPlate(q);inserts.push({at:order.length,p:{x:q.x,y:q.y,a:q.a,L:q.L,W:q.W,screws:q.screws.map(sc=>({id:sc.id,lx:sc.lx,color:sc.color}))}});break}}
    const ex=B.exposed();const top=tube[tube.length-1];
    const allowed=ex.filter(s=>{const p=B.plates[s.plate];if(!p.insert)return true;const mate=p.screws.find(m=>m!==s&&m.alive);
     return tube.length<=3&&s.color!==top&&(!mate||ex.includes(mate))});
    if(!allowed.length){ok=false;break}
    allowed.sort((a,b)=>B.plates[b.plate].layer-B.plates[a.plate].layer);
    const s=R2()<.6?allowed[Math.floor(R2()*Math.min(3,allowed.length))]:allowed[Math.floor(R2()*allowed.length)];
    const p=B.plates[s.plate];if(!removeOne(s)){ok=false;break}
    if(p.insert){const mate=p.screws.find(m=>m.alive);if(mate){if(B.covered(mate)||!removeOne(mate)){ok=false;break}}}}
   if(ok){steps+=B.settle(1500);if(!B.done()||tube.length)ok=false}
   if(!ok)continue;
   L.plates.forEach(p=>p.screws.forEach(s=>s.color=colors[s.id]));
   return{D:opt.D!=null?opt.D:-nLv,endless:opt.P?0:nLv,seed,L,order,colors,inserts,diff:P,tries,steps,base:n0}}}
 return null}
// ---------- tube rule (stack, 4 slots; 5th only if it clears) ----------
function pushTube(tube,c){const t=tube.slice();if(t.length&&t[t.length-1]===c){t.pop();return{tube:t,clear:true,over:false}}t.push(c);return{tube:t,clear:false,over:t.length>4}}
// replay a level's solution order through the physics + tube rules (validator)
function verify(lv){const B=new Board(lv.L);let tube=[],k=0;const ins=lv.inserts||[];let ii=0;let hid=0;
 const addDue=()=>{while(ii<ins.length&&ins[ii].at<=k){const q=ins[ii++].p;if(B.canInsert(q))hid++;B.addPlate(q)}};addDue();
 for(const id of lv.order){const s=B.screws[id];if(!s||!s.alive||B.covered(s))return{ok:false,why:'blocked',id};const r=pushTube(tube,s.color);if(r.over)return{ok:false,why:'over',id};tube=r.tube;B.removeScrew(id);B.settle(900);k++;addDue()}
 B.settle(1500);return{ok:B.done()&&!tube.length&&hid===ins.length,why:B.done()?(tube.length?'tube':''):'left',inserts:ins.length,hidden:hid}}
const API={PPM,G,SR,HIT,PW:PW_,BOARD,WALL,COVER,rot,rng,seg,overlapD,coversPt,screwXY,Board,diff,advD,endD,layout,generate,gen:(D,seed,opt)=>{opt=opt||{};if(D<0)return genEndless(-D,seed,{until:opt.until});if(D>=1000)return genEndless(0,seed,{P:macDiff(D-1000),D,until:opt.until});return generate(D,seed,opt)},macDiff,boostersFor,setSheetGap:g=>{SHEETGAP=g},endDiff,layoutLayers,genEndless,pushTube,verify,PALETTE,PATTERNS};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.HK3=API;
})(typeof self!=='undefined'?self:this);
