import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/pw/node_modules/playwright-core/index.mjs';
const LVS=(process.argv[2]||'8,12,20').split(',').map(Number);const SHOT=process.argv[3]!=='0';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
const ctx=await b.newContext({viewport:{width:412,height:915},deviceScaleFactor:2.625,isMobile:true,hasTouch:true});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));await mockFb(p,{});
await p.addInitScript(()=>localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid:'t1',name:'Eroltc',lv:60,level:60,set:{sound:false,music:false}})));
await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(1200);
const got={rest:0,slide:0,block:0};
for(const lv of LVS){
 await p.evaluate(lv=>HKGame.start(lv),lv);await p.waitForFunction(()=>HKGame._dbg().board,null,{timeout:15000});await p.waitForTimeout(1400);
 const order=await p.evaluate(()=>HKGame._dbg().lvl.order);let stats={lv,taps:0,rest:0,slide:0,block:0,overs:0};
 for(const id of order){
  const before=await p.evaluate(()=>{const B=HKGame._dbg().board;return B.exposed().map(s=>s.id)});
  const ok=await p.evaluate(id=>{const D=HKGame._dbg();const s=D.board.screws[id];if(!s.alive||D.board.covered(s))return false;D.tap(id);return true},id);
  if(!ok){stats.notExposed=(stats.notExposed||0)+1;break}stats.taps++;
  for(let k=0;k<40;k++){await p.waitForTimeout(100);
   const r=await p.evaluate(before=>{const D=HKGame._dbg(),B=D.board;const free=B.plates.filter(q=>q.state==='free');
    const moving=free.filter(q=>q.body&&q.body.isAwake()&&Math.hypot(q.body.getLinearVelocity().x,q.body.getLinearVelocity().y)>1.2);
    const resting=free.filter(q=>q.body&&!q.body.isAwake());
    const ex=new Set(B.exposed().map(s=>s.id));const newly=before.filter(id=>B.screws[id].alive&&!ex.has(id));
    return{moving:moving.length,resting:resting.length,block:newly.length,anyMove:B.moving(),over:D.over}},before);
   if(r.moving&&!stats.slide){stats.slide=1;if(SHOT&&!got.slide){got.slide=1;await p.screenshot({path:'shots/v30-oyun-fizik-kayma.png'})}}
   if(r.resting){stats.rest++;if(SHOT&&!got.rest&&!r.anyMove){got.rest=1;await p.screenshot({path:'shots/v30-oyun-fizik-dayanma.png'})}}
   if(r.block){stats.block++;if(SHOT&&!got.block&&!r.anyMove){got.block=1;await p.screenshot({path:'shots/v30-oyun-fizik-blok.png'})}}
   if(r.over)stats.overs++;
   if(!r.anyMove&&k>2)break}}
 // finish: wait for win sequence
 const t0=Date.now();let ph=[];for(let k=0;k<60;k++){await p.waitForTimeout(150);const w=await p.evaluate(()=>({won:HKGame._dbg().won,cls:document.querySelector('#gWin').className}));
  if(w.won&&!ph.includes('sp')){ph.push('sp');if(SHOT&&lv===LVS[0]){await p.waitForTimeout(800);await p.screenshot({path:'shots/v30-win-1-parilti.png'})}}
  if(w.cls.includes('vid')&&!ph.includes('vid')){ph.push('vid');if(SHOT&&lv===LVS[0]){await p.waitForTimeout(900);await p.screenshot({path:'shots/v30-win-2-video.png'})}}
  if(w.cls.includes('ui')){ph.push('ui');if(SHOT&&lv===LVS[0]){await p.waitForTimeout(900);await p.screenshot({path:'shots/v30-win-3-ui.png'})}break}}
 stats.win=ph.join('>');stats.winMs=Date.now()-t0;console.log(JSON.stringify(stats));
 await p.evaluate(()=>{const b=document.querySelector('#gwNext');b&&b.click()});await p.waitForTimeout(300)}
console.log('got',JSON.stringify(got),'errs',errs.slice(0,5));await b.close();
