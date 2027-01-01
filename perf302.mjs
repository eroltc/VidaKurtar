import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/pw/node_modules/playwright-core/index.mjs';
const RATE=+process.argv[2]||4;
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--enable-gpu-rasterization']});
const ctx=await b.newContext({viewport:{width:412,height:915},deviceScaleFactor:2.625,isMobile:true,hasTouch:true});const p=await ctx.newPage();
await mockFb(p,{});await p.addInitScript(()=>localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid:'t1',name:'E',lv:40,level:40,endLv:25,endCur:25,endRunSeed:4711,set:{sound:false,music:false}})));
await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(1200);
await p.evaluate(()=>document.querySelector('#bEndless').click());await p.waitForFunction(()=>HKGame._dbg().board,null,{timeout:20000});await p.waitForTimeout(1800);
const c=await ctx.newCDPSession(p);await c.send('Emulation.setCPUThrottlingRate',{rate:RATE});
const r=await p.evaluate(async()=>{const D=HKGame._dbg();const order=D.lvl.order;const ft=[];let last=performance.now(),run=true;
 const loop=t=>{ft.push(t-last);last=t;if(run)requestAnimationFrame(loop)};requestAnimationFrame(loop);
 const sl=m=>new Promise(r=>setTimeout(r,m));const t0=performance.now();
 for(const id of order.slice(0,60)){const s=D.board.screws[id];if(!s)continue;if(!s.alive||D.board.covered(s)){await sl(300);if(D.board.covered(s))continue}D.tap(id);await sl(450)}
 await sl(2500);run=false;ft.sort((a,b)=>a-b);const n=ft.length;return{n,secs:((performance.now()-t0)/1000).toFixed(1),p50:ft[n>>1].toFixed(1),p95:ft[Math.floor(n*.95)].toFixed(1),p99:ft[Math.floor(n*.99)].toFixed(1),max:ft[n-1].toFixed(1),perf:D.PERF,over33:ft.filter(x=>x>33).length,won:D.won}});
console.log('rate',RATE,JSON.stringify(r));await b.close();
