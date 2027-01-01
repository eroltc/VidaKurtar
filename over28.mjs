import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/pw/node_modules/playwright-core/index.mjs';
const seed=+process.argv[2]||1,TAPS=+process.argv[3]||400,GAP=+process.argv[4]||120,RATE=+process.argv[5]||1;
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await b.newContext({viewport:{width:873,height:393},deviceScaleFactor:1.5});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));await mockFb(p,{});
await p.addInitScript(s=>{let x=s*2654435761>>>0||1;Math.random=()=>{x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;x>>>=0;return x/4294967296};
 localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid:'t1',name:'Eroltc',lv:6,level:6,set:{sound:false,music:false}}))},seed);
await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(900);await p.click('#bEndless');await p.waitForTimeout(2500);
if(RATE>1){const c=await ctx.newCDPSession(p);await c.send('Emulation.setCPUThrottlingRate',{rate:RATE})}
const r=await p.evaluate(async([TAPS,GAP])=>{let D=HKGame._dbg();const sl=m=>new Promise(r=>setTimeout(r,m));const log=[];let taps=0,overs=0,mism=0,maxMis=0,shuf=0;
 const visAlive=()=>D.vt.filter(v=>!v.dead&&!v.clr).map(v=>v.color);
 for(let i=0;i<TAPS*30&&taps<TAPS;i++){D=HKGame._dbg();
  if(D.over){for(let w=0;w<40&&document.querySelector('#gOver').classList.contains('hidden');w++)await sl(100);const vis=visAlive();log.push({at:taps,logical:D.tube.slice(),visual:vis,inflight:D.flights.filter(f=>f.ph!=='done').length});overs++;document.querySelector('#goRetry').click();await sl(1500);continue}
  if(D.flights.filter(f=>f.ph!=='done').length>=4){await sl(40);continue}
  const ex=D.screws.filter(s=>D.alive.has(s.id)&&!D.covered(s));if(!ex.length){await sl(100);continue}
  // mixed greedy/random fast player
  const top=D.tube[D.tube.length-1];let s=(Math.random()<.7&&top&&ex.find(s=>s.color===top))||ex[Math.floor(Math.random()*ex.length)];
  D.tap(s);taps++;await sl(GAP);if(taps%25===0)await sl(1400);
  if(!D.flights.some(f=>f.ph!=='done')){const vis=visAlive();const lg=D.tube.slice();if(vis.join()!==lg.join()){mism++;if(log.length<40)log.push({mismatchAt:taps,logical:lg,visual:vis})}}}
 return{taps,overs,mism,resync:D.stats&&D.stats.resync,log:log.slice(0,25).map(o=>({...o,visual:o.visual.join(),logical:o.logical.join()}))}},[TAPS,GAP]);
console.log(JSON.stringify(r),errs.slice(0,3));await b.close();
