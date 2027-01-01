import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/pw/node_modules/playwright-core/index.mjs';
const LVS=(process.argv[2]||'3,10,25').split(',').map(Number);const PLAY=process.argv[3]!=='0';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const errs=[];const out=[];
for(const n of LVS){
 const ctx=await b.newContext({viewport:{width:412,height:915},deviceScaleFactor:2.625,isMobile:true,hasTouch:true});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await mockFb(p,{});
 await p.addInitScript(n=>localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid:'t1',name:'E',lv:5,level:5,endLv:n,endCur:n,endRunSeed:4711,set:{sound:false,music:false}})),n);
 await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(1200);
 const t0=Date.now();await p.evaluate(()=>document.querySelector('#bEndless').click());
 await p.waitForFunction(()=>HKGame._dbg().board,null,{timeout:60000});const tGen=Date.now()-t0;await p.waitForTimeout(2200);
 await p.screenshot({path:`shots/v302-sonsuz-lv${n}.png`});
 const info=await p.evaluate(()=>{const D=HKGame._dbg(),B=D.board;return{lv:document.querySelector('#gLv').textContent,screws:B.alive(),plates:B.plates.length,exposed:B.exposed().length,types:new Set(B.screws.map(s=>s.color)).size}});
 const r={n,...info,enterMs:tGen};
 if(PLAY){const order=await p.evaluate(()=>HKGame._dbg().lvl.order);const tp=Date.now();let fr=[];await p.evaluate(()=>{HKGame._dbg().PERF&&0});
  for(const id of order){const ok=await p.evaluate(id=>{const D=HKGame._dbg();const s=D.board.screws[id];if(!s.alive||D.board.covered(s))return false;D.tap(id);return true},id);if(!ok){r.blocked=(r.blocked||0)+1;break}
   for(let k=0;k<60;k++){await p.waitForTimeout(80);if(!await p.evaluate(()=>HKGame._dbg().board.moving())&&k>3)break}
   if(await p.evaluate(()=>HKGame._dbg().over)){r.over=1;break}}
  try{await p.waitForFunction(()=>document.querySelector('#gWin').className.includes('ui'),null,{timeout:20000});r.win=true}catch(e){r.win=false}
  r.botSec=Math.round((Date.now()-tp)/1000);r.taps=order.length;
  r.after=await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('vidakurtar_save_v3'));return{endCur:s.endCur,endLv:s.endLv}})}
 out.push(r);console.log(JSON.stringify(r));await ctx.close()}
console.log('errs',errs.slice(0,5));await b.close();
