import {mockFb} from '../mockfb.mjs';
import {chromium} from '/workspace/pw/node_modules/playwright-core/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
for(const TAP of [300,1500,4000]){
const ctx=await b.newContext({viewport:{width:412,height:915},isMobile:true,hasTouch:true});
await ctx.route(u=>new URL(u).hostname!=='127.0.0.1',r=>r.abort());
const p=await ctx.newPage();await mockFb(p,{});await p.route(u=>new URL(u).hostname!=='127.0.0.1',r=>r.abort());
const cdp=await ctx.newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
await p.addInitScript(()=>localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid:'t1',name:'E',lv:30,level:30,endLv:26,endCur:26,endRunSeed:4711,set:{sound:false,music:false}})));
await p.goto('http://127.0.0.1:27310/index.html');await p.waitForTimeout(TAP);
const r=await p.evaluate(()=>new Promise(res=>{const t0=performance.now();HKGame.startEndless();const t1=performance.now();const b1=!!HKGame._dbg().board;
 requestAnimationFrame(()=>{const t2=performance.now();requestAnimationFrame(()=>res({sync:Math.round(t1-t0),boardSync:b1,firstFrame:Math.round(t2-t0),second:Math.round(performance.now()-t0),pool:!!window.HK_POOL,fb:!!HKGame._dbg().lvl.fallback}))})}));
console.log('tap',TAP,JSON.stringify(r));await ctx.close()}
await b.close();
