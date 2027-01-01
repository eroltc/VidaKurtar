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
function startDuel(o){duel={seed:o.seed|0,k:0,score:0,locked:true,ended:false,cb:o.cb||{},topFrac:o.topFrac||.36};mode='duel';
 hideWin(true);['#gLose','#gPause','#gOver'].forEach(q=>$(q).classList.add('hidden'));scr.classList.add('duel');document.body.classList.add('duel');
 if(isOpen()){layout();setup()}else open()}
function duelGo(){if(duel)duel.locked=false}
function duelStop(){if(duel){duel.locked=true;duel.ended=true}}
function endDuel(toMenu){if(mode!=='duel')return;duel=null;mode='level';scr.classList.remove('duel');document.body.classList.remove('duel');if(toMenu!==false)exit(false);else layout()}
// what the opponent's phone needs to mirror this board: per bar [source,x,y,angle*1000,alive-screw mask,tint] in draw order + the tube
function duelSnap(){if(!board||!duel)return null;const P=[];for(const p of(board.drawList||board.plates)){if(p.state==='gone'||p.src==null)continue;let m=0;p.screws.forEach((s,i)=>{if(s.alive)m|=1<<i});
  P.push([p.src,Math.round(p.x),Math.round(p.y),Math.round(p.a*1000),m,Math.max(0,TK.indexOf(p.tint))])}
 return{k:duel.k,p:P,t:vt.map(v=>ENDLESS_TYPES.indexOf(v.color))}}
const GH={k:-1,seed:0,pr:null};let ghostBg=null;
function ghostProtos(seed,k){if(GH.k===k&&GH.seed===seed&&GH.pr)return GH.pr;const lv=duelLevel(seed,k);if(!lv)return null;const m=new Map();lv.L.plates.forEach((p,i)=>m.set(i,p));(lv.inserts||[]).forEach((it,j)=>m.set(1000+j,it.p));GH.k=k;GH.seed=seed;GH.pr=m;return m}
// read-only mirror of the opponent's board (same sprites and board art, smaller), interpolated between two snapshots
function drawGhost(ctx,W,Hh,snap,prev,a,seed){ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,Hh);
 if(!ghostBg){ghostBg=new Image();ghostBg.src=HKI18N.asset('media/game/space_bg.webp')}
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
    const tb=(snap.t||[]).slice(0,5);tb.forEach((c,i)=>{const col=ENDLESS_TYPES[c];if(!col)return;blit(screwSprite(col,SR),BOARD.x0+100+i*((BOARD.x1-BOARD.x0-200)/4),ty,0,1)})}finally{bg=old}}}
 ctx.restore()}
