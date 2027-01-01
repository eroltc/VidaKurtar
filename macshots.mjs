import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/pw/node_modules/playwright-core/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
for(const [m,n] of [['m',5],['m',15],['m',30],['m',55],['m',80],['e',26]]){const ctx=await b.newContext({viewport:{width:412,height:915},deviceScaleFactor:2,isMobile:true,hasTouch:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await mockFb(p,{});
 await p.addInitScript(([n])=>localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid:'t1',name:'E',lv:n,level:n,maxLv:n,endLv:n,endCur:n,endRunSeed:4711,set:{sound:false,music:false}})),[n]);
 await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(1500);await p.evaluate(m=>m==='e'?HKGame.startEndless():HKGame.start(),m);
 await p.waitForFunction(()=>HKGame._dbg().board,null,{timeout:30000});await p.waitForTimeout(4500);
 const i=await p.evaluate(()=>{const D=HKGame._dbg(),B=D.board;return{screws:B.alive(),plates:B.plates.length,exposed:B.exposed().length,colors:new Set(B.screws.map(s=>s.color)).size,ins:(D.lvl.inserts||[]).length,fb:!!D.lvl.fallback}});
 await p.screenshot({path:`shots/v306-${m==='e'?'sonsuz':'macera'}-lv${n}.png`});console.log(m,n,JSON.stringify(i),errs);await ctx.close()}
await b.close();
