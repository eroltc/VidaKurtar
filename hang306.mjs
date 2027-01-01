import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/pw/node_modules/playwright-core/index.mjs';
const LVS=(process.argv[2]||'26').split(',').map(Number);const THR=+(process.argv[3]||6);const MODE=process.argv[4]||'end';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
for(const n of LVS){
 const ctx=await b.newContext({viewport:{width:412,height:915},deviceScaleFactor:1,isMobile:true,hasTouch:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errs.push('console:'+m.text())});await mockFb(p,{});
 const cdp=await ctx.newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:THR});
 await p.addInitScript(n=>localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid:'t1',name:'E',lv:n,level:n,endLv:n,endCur:n,endRunSeed:4711,set:{sound:false,music:false}})),n);
 await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(1500);
 const t0=Date.now();await p.evaluate(m=>m==='end'?HKGame.startEndless():HKGame.start(),MODE);
 let ok=true;try{await p.waitForFunction(()=>HKGame._dbg().board,null,{timeout:120000,polling:200})}catch(e){ok=false}
 const info=ok?await p.evaluate(()=>{const B=HKGame._dbg().board;return{lv:document.querySelector('#gLv').textContent,screws:B.alive(),plates:B.plates.length}}):{};
 console.log(JSON.stringify({n,MODE,THR,ok,ms:Date.now()-t0,...info,errs:errs.slice(0,3)}));await ctx.close()}
await b.close();
