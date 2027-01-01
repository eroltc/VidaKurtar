'use strict';
// Hayvanları Kurtar — deterministic level generator + plan-based solvability (shared by game + node validator)
(function(root){
const SR=29;                       // board screw radius (stage px)
const COVER_R=SR*1.0;              // a screw counts as covered if a higher plate reaches this close to its center
const BOARD={x0:669,x1:1643,y0:216,y1:896};   // big central wooden board (2.0.4 layout)
const SIGN={x0:900,x1:1382,y1:322};             // Lv sign + progress bar overlap the board top
const TUBEZONE={x0:1058,x1:1244,y0:9999};
const PALETTE=['black','brown','red','green','blue','pink','white','yellow'];
// two-tone patterned screw types (Lv10+ and endless ramp). Pure relabel of existing colour classes -> solvability & difficulty unchanged
const PATTERNS=['candy','hazard','polka','checker'];
function applyPatterns(L,lv){if(lv<10)return L;const k=lv<20?1:lv<40?2:lv<70?3:4;const R=rng(lv*31337+7);
 const used=[...new Set(L.screws.map(s=>s.color))].filter(c=>!PATTERNS.includes(c));for(let i=used.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[used[i],used[j]]=[used[j],used[i]]}
 const pt=PATTERNS.slice();for(let i=pt.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[pt[i],pt[j]]=[pt[j],pt[i]]}
 const map=new Map();for(let i=0;i<Math.min(k,used.length);i++)map.set(used[i],pt[i]);L.screws.forEach(s=>{if(map.has(s.color))s.color=map.get(s.color)});return L}
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const rot=(x,y,a)=>{const c=Math.cos(a),s=Math.sin(a);return[x*c-y*s,x*s+y*c]};
function world(p,pose,lx,ly){const[rx,ry]=rot(lx,ly,pose.a);return[pose.x+rx,pose.y+ry]}
function covers(p,pose,px,py,r){const dx=px-pose.x,dy=py-pose.y,[lx,ly]=rot(dx,dy,-pose.a);
 if(p.kind==='disc')return lx*lx+ly*ly<(p.R+r)*(p.R+r);
 const hl=p.L/2-p.W/2,cx=Math.max(-hl,Math.min(hl,lx)),ex=lx-cx;return ex*ex+ly*ly<(p.W/2+r)*(p.W/2+r)}
// resting pose of a plate hanging from one screw (centre of mass straight below the pivot)
function restPose(p,s){const P=world(p,p,s.lx,s.ly),d=Math.hypot(s.lx,s.ly);if(d<1)return{x:p.x,y:p.y,a:p.a};
 const phi=Math.atan2(-s.ly,-s.lx),a=Math.PI/2-phi;return{x:P[0],y:P[1]+d,a}}
function poseOf(p,alive){const left=p.screws.filter(s=>alive.has(s.id));if(left.length>=2)return{x:p.x,y:p.y,a:p.a};if(left.length===1)return restPose(p,left[0]);return null}
function exposedList(L,alive){const poses=L.plates.map(p=>poseOf(p,alive));const out=[];
 for(const p of L.plates){const pose=poses[p.id];if(!pose)continue;
  for(const s of p.screws){if(!alive.has(s.id))continue;const[wx,wy]=world(p,pose,s.lx,s.ly);let cov=false;
   for(const q of L.plates){if(q.layer<=p.layer||!poses[q.id])continue;if(covers(q,poses[q.id],wx,wy,COVER_R)){cov=true;break}}
   if(!cov)out.push(s)}}return out}
// ---------- tube rules (capacity 4; 2 same colours touching clear; a 5th may enter only if it completes a pair) ----------
const MATCH=2;
function pushTube(t,c){t.push(c);let n=t.length;if(n>=2&&t[n-1]===t[n-2]){t.splice(n-2,2);return{clear:true,over:false}}return{clear:false,over:t.length>4}}
function needOf(st){let need=0,i=st.length-1;while(i>=0){let j=i;while(j>0&&st[j-1]===st[i])j--;need+=MATCH-(i-j+1);i=j-1}return need}
// random colour sequence that never overflows the tube; pNew = chance to bury the top under a new colour
function colorSeq(N,C,pNew,R,start){const st=start?start.slice():[],seq=[],used=new Set(st);
 for(let k=0;k<N;k++){const rem=N-k,need=needOf(st),top=st.length?st[st.length-1]:-1;
  let run=0;for(let i=st.length-1;i>=0&&st[i]===top;i--)run++;
  let canNew=st.length<=3&&need+1<=rem-1,canTop=top>=0;let c;
  if(!canTop||(canNew&&R()<pNew)){const unused=[...Array(C).keys()].filter(x=>!used.has(x)&&x!==top);
   const pool=unused.length&&R()<0.75?unused:[...Array(C).keys()].filter(x=>x!==top);c=pool[Math.floor(R()*pool.length)]}else c=top;
  used.add(c);seq.push(c);pushTube(st,c)}return seq}
function sim(L,order,alive0){const alive=new Set(alive0||L.screws.map(s=>s.id)),out=[];
 while(alive.size){const ex=exposedList(L,alive);if(!ex.length)return null;const s=order(ex);out.push(s);alive.delete(s.id)}return out}
// -------------------------------- generator --------------------------------
function params(lv){if(lv===1)return{plates:3,colors:2,pNew:0,cover:0};
 return{plates:Math.min(46,30+Math.floor((lv-2)/2)),colors:lv<4?7:8,pNew:Math.min(0.97,0.93+lv*0.004),cover:Math.min(0.97,0.88+lv*0.006),cands:lv<4?10:14}}
// greedy (no boosters) win-rate target per level: hard from Lv2, harder later
function target(lv){return lv<=5?0.20:lv>=10?0.10:0.20-(lv-5)*0.02}
function inBoard(x,y,m){return x>BOARD.x0+m&&x<BOARD.x1-m&&y>BOARD.y0+m&&y<BOARD.y1-m&&!(x>TUBEZONE.x0&&x<TUBEZONE.x1&&y>TUBEZONE.y0)&&!(x>SIGN.x0-m&&x<SIGN.x1+m&&y<SIGN.y1+m)}
function shapeOk(p){const pts=[];if(p.kind==='disc'){for(let i=0;i<12;i++){const a=i/12*Math.PI*2;pts.push([p.x+Math.cos(a)*p.R,p.y+Math.sin(a)*p.R])}}
 else{const hl=p.L/2-p.W/2;for(const e of[-1,1])for(let i=0;i<8;i++){const a=i/8*Math.PI*2;const[ex,ey]=rot(e*hl,0,p.a);pts.push([p.x+ex+Math.cos(a)*p.W/2,p.y+ey+Math.sin(a)*p.W/2])}
  for(let t=-1;t<=1;t+=0.25){const[ex,ey]=rot(t*hl,0,p.a);pts.push([p.x+ex,p.y+ey+p.W/2],[p.x+ex,p.y+ey-p.W/2])}}
 return pts.every(([x,y])=>x>BOARD.x0-40&&x<BOARD.x1+40&&y>BOARD.y0-45&&y<BOARD.y1+42&&!(x>SIGN.x0+6&&x<SIGN.x1-6&&y<SIGN.y1-4))}
function makePlate(R,id,layer,lv){const gx=()=>{let u=0;for(let i=0;i<3;i++)u+=R();return(u/3-0.5)*2};
 const disc=lv>1&&R()<0.26;const p={id,layer,kind:disc?'disc':'plank',x:1156+(R()*2-1)*455,y:606+(R()*2-1)*(R()<.6?290:200),a:0,screws:[]};
 if(disc){p.R=44+R()*18;p.a=R()*Math.PI*2;if(R()<0.4||p.R<56)p.screws.push({lx:0,ly:0});else{const d=p.R*0.52;p.screws.push({lx:-d,ly:0},{lx:d,ly:0})}}
 else{p.W=74;const steep=R()<0.38;p.L=steep?240+R()*160:250+R()*(lv===1?180:300);p.a=steep?(R()<0.5?-1:1)*(1.0+R()*0.55):(R()-0.5)*1.25;
  const e=p.L/2-p.W/2;p.screws.push({lx:-e,ly:0},{lx:e,ly:0});if(p.L>=400&&R()<0.55)p.screws.splice(1,0,{lx:(R()-0.5)*40,ly:0})}
 return p}
function overlaps(a,b){// rough: sample a's axis/edge points inside b
 const pts=a.kind==='disc'?[[0,0],[a.R*.7,0],[-a.R*.7,0],[0,a.R*.7],[0,-a.R*.7]]:[...Array(9)].map((_,i)=>[(i/8-.5)*(a.L-a.W),0]);
 return pts.some(([lx,ly])=>{const[x,y]=world(a,a,lx,ly);return covers(b,b,x,y,8)})}
function build(lv,R){const P=params(lv);const plates=[],screws=[];
 if(lv===1){const defs=[{x:1000,y:640,a:0.05,L:430},{x:1158,y:540,a:-0.42,L:400},{x:1318,y:652,a:0.12,L:420}];
  defs.forEach((d,i)=>{const p={id:i,layer:i,kind:'plank',x:d.x,y:d.y,a:d.a,W:74,L:d.L,screws:[]};const e=p.L/2-p.W/2;p.screws.push({lx:-e,ly:0},{lx:e,ly:0});plates.push(p)})}
 else{// layered build: each new plate is the best of several valid candidates = the one burying the most still-visible screws
  const vis=[];// [x,y] of currently exposed screws
  let tries=0;while(plates.length<P.plates&&tries<12000){let best=null,bb=-1,cands=0;
   for(let c=0;c<P.cands&&tries<12000;tries++){const p=makePlate(R,plates.length,plates.length,lv);
    if(!shapeOk(p))continue;const ws=p.screws.map(s=>world(p,p,s.lx,s.ly));
    if(!ws.every(([x,y])=>inBoard(x,y,SR+4)))continue;
    let bad=false;for(const q of plates){for(const s of q.screws){const[qx,qy]=world(q,q,s.lx,s.ly);for(const[x,y]of ws)if(Math.hypot(x-qx,y-qy)<2*SR+10){bad=true;break}if(bad)break}if(bad)break}
    if(bad)continue;
    if(plates.length&&!plates.some(q=>overlaps(p,q)||overlaps(q,p)))continue;
    c++;let bur=0;for(const v of vis)if(covers(p,p,v[0],v[1],COVER_R))bur++;
    const sc=bur+R()*.5;if(sc>bb){bb=sc;best={p,ws}}}
   if(!best)continue;if(plates.length>3&&bb<1&&R()<P.cover)continue;
   const p=best.p;for(let i=vis.length-1;i>=0;i--)if(covers(p,p,vis[i][0],vis[i][1],COVER_R))vis.splice(i,1);
   for(const w of best.ws)vis.push(w);plates.push(p)}}
 let n=0;for(const p of plates)for(const s of p.screws){s.id=n++;s.plate=p.id;screws.push(s)}
 // total screws must be even (pairs)
 let guard=0;while(screws.length%2&&guard++<50){const long=plates.filter(p=>p.kind==='plank'&&p.screws.length===3);const twoDisc=plates.filter(p=>p.kind==='disc'&&p.screws.length===2);
  if(long.length){const p=long[Math.floor(R()*long.length)];p.screws.splice(1,1)}else if(twoDisc.length){const p=twoDisc[Math.floor(R()*twoDisc.length)];p.screws=[{lx:0,ly:0}]}
  else{const c=plates.filter(p=>p.kind==='plank'&&p.L>=330&&p.screws.length===2);if(!c.length)break;const p=c[Math.floor(R()*c.length)];p.screws.splice(1,0,{lx:0,ly:0})}
  screws.length=0;n=0;for(const p of plates)for(const s of p.screws){s.id=n++;s.plate=p.id;screws.push(s)}}
 return{lv,plates,screws,params:P}}
// share of playouts a 'greedy' player (matches the top colour when visible, otherwise random) survives without boosters
function greedyRate(L,n,R){let ok=0;for(let t=0;t<n;t++){const alive=new Set(L.screws.map(s=>s.id)),tube=[];let fail=false;
  while(alive.size){const ex=exposedList(L,alive);const top=tube[tube.length-1];let s=ex.find(s=>s.color===top);if(!s)s=ex[Math.floor(R()*ex.length)];alive.delete(s.id);if(pushTube(tube,s.color).over){fail=true;break}}if(!fail)ok++}return ok/n}
function generate(lv,opt){if(lv<2)return generate1(lv);opt=opt||{};const K=opt.layouts||4,M=opt.colorings||15,N=opt.playouts||30,TOP=opt.top||3,NF=opt.final||100;
 const tg=target(lv),cands=[];
 for(let k=0;k<K;k++){let L;try{L=generate1(lv,k)}catch(e){continue}
  for(let m=0;m<M;m++){if(m&&!colorize(L,rng(lv*31337+k*977+m*7919),L.params,lv,1))continue;
   cands.push({L,r:greedyRate(L,N,rng(lv*7+k*131+m*17)),cols:L.screws.map(s=>s.color),plan:L.plan.slice()})}}
 // the noisy estimate is optimistic for the minimum -> re-measure the most promising ones with fresh playouts
 cands.sort((a,b)=>Math.abs(a.r-tg*.7)-Math.abs(b.r-tg*.7));let best=null,bs=1e9;
 for(const c of cands.slice(0,TOP)){c.L.screws.forEach((s,i)=>{s.color=c.cols[i]});c.L.plan=c.plan.slice();const r=greedyRate(c.L,NF,rng(lv*999+17));
  const sc=r>tg?(r-tg)*2:(tg-r);if(sc<bs){bs=sc;best={plates:c.L.plates,screws:c.L.screws.map(s=>Object.assign({},s)),plan:c.plan.slice(),params:c.L.params,lv,greedy:r}}}
 return best}
// colour a layout: random solvable removal order, then the colour sequence whose pairs are most 'hidden'
// (when the first screw of a pair is taken, its partner and other same-colour screws are still buried)
function colorize(L,R,P,lv,tries){const order=sim(L,ex=>ex[Math.floor(R()*ex.length)]);if(!order)return false;
 const n=order.length,alive=new Set(L.screws.map(s=>s.id)),expT=new Map(),exAt=[];
 for(let k=0;k<n;k++){const ex=exposedList(L,alive);exAt.push(ex.map(s=>s.id));for(const s of ex)if(!expT.has(s.id))expT.set(s.id,k);alive.delete(order[k].id)}
 const pos=new Map(order.map((s,k)=>[s.id,k]));
 let best=null,bs=-1e9,T=lv===1?1:(tries||40);
 for(let t=0;t<T*3&&t<400;t++){const seq=colorSeq(n,P.colors,P.pNew,R);if(new Set(seq).size<Math.min(P.colors,n/2))continue;
  // score: for every step, how many exposed screws (other than the one taken) share the tube-top colour -> fewer is harder
  let sc=0;const st=[];for(let k=0;k<n;k++){pushTube(st,seq[k]);if(!st.length)continue;const top=st[st.length-1];
   if(k+1<n){let m=0;for(const id of exAt[k+1]){const q=pos.get(id);if(q>k&&seq[q]===top)m++}sc-=m;
    // tube pressure bonus: deeper stacks are harder
    sc+=st.length*.6}}
  if(sc>bs){bs=sc;best=seq}if(--T<=0&&best)break}
 if(!best)return false;
 const pal=PALETTE.slice(0,8);for(let i=pal.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[pal[i],pal[j]]=[pal[j],pal[i]]}
 if(lv===1){pal[0]='red';pal[1]='blue'}
 order.forEach((s,k)=>{L.screws[s.id].color=pal[best[k]]});L.plan=order.map(s=>s.id);return true}
function generate1(lv,variant=0){const R=rng(lv*7919+104729+variant*15485863);
 for(let att=0;att<40;att++){const L=build(lv,R);if(L.screws.length%2||L.screws.length<6)continue;if(lv>1&&L.plates.length<Math.min(22,L.params.plates))continue;
  if(colorize(L,R,L.params,lv))return applyPatterns(L,lv)}
 throw new Error('level gen failed '+lv)}
// verify: replaying the plan through the real tube rules never overflows and clears every screw
function verify(L){const t=[];const alive=new Set(L.screws.map(s=>s.id));
 for(const id of L.plan){const ex=exposedList(L,alive);if(!ex.some(s=>s.id===id))return'not exposed '+id;alive.delete(id);const r=pushTube(t,L.screws[id].color);if(r.over)return'overflow'}
 return alive.size===0&&t.length===0?true:'leftover'}
// new colours for the remaining board screws (same multiset), solvable from the current tube
function reshuffle(L,aliveIds,tube,seed){const R=rng(seed);const alive=new Set(aliveIds);
 const cols=aliveIds.map(id=>L.screws[id].color);const names=[...new Set([...cols,...tube])];const idx=c=>names.indexOf(c);
 const counts=names.map(()=>0);cols.forEach(c=>counts[idx(c)]++);
 for(let att=0;att<8;att++){const order=sim(L,ex=>ex[Math.floor(R()*ex.length)],aliveIds);if(!order)break;
  // DFS colour assignment with fixed counts
  const st=tube.map(idx),cnt=counts.slice(),seq=[];let budget=30000;
  const dfs=k=>{if(k===order.length)return true;if(--budget<0)return false;const top=st.length?st[st.length-1]:-1;
   const opts=[...cnt.keys()].filter(c=>cnt[c]>0);for(let i=opts.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[opts[i],opts[j]]=[opts[j],opts[i]]}
   opts.sort((a,b)=>(b===top)-(a===top));if(R()<0.5&&opts.length>1&&opts[0]===top)opts.push(opts.shift());
   for(const c of opts){const save=st.slice();const r=pushTube(st,c);if(r.over){st.length=0;st.push(...save);continue}
    cnt[c]--;seq.push(c);if(dfs(k+1))return true;seq.pop();cnt[c]++;st.length=0;st.push(...save)}return false};
  if(dfs(0)){const res={};order.forEach((s,k)=>{res[s.id]=names[seq[k]]});return{colors:res,plan:order.map(s=>s.id)}}}
 return null}
// compact (precomputed table) -> level object
function decode(lv,o){let n=0;const plates=[],screws=[];
 o.p.forEach((q,i)=>{const p={id:i,layer:q.l,kind:q.k?'disc':'plank',x:q.x,y:q.y,a:q.a,screws:[]};if(q.k)p.R=q.R;else{p.W=q.W;p.L=q.L}
  for(const[lx,ly]of q.s){const s={lx,ly,id:n,plate:i,color:o.c[n]};n++;p.screws.push(s);screws.push(s)}plates.push(p)});
 return applyPatterns({lv,plates,screws,plan:o.plan.slice(),params:params(lv),greedy:o.g},lv)}
const API={PATTERNS,applyPatterns,generate1,decode,target,colorize,greedyRate,SR,COVER_R,BOARD,PALETTE,rng,rot,world,covers,restPose,poseOf,exposedList,pushTube,generate,verify,reshuffle,params};
if(typeof module!=='undefined')module.exports=API;else root.HKLevel=API;
})(this);
