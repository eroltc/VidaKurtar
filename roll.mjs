import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/dchat-130-stage/node_modules/playwright-core/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await b.newContext({viewport:{width:1200,height:540},deviceScaleFactor:2});const p=await ctx.newPage();
p.on('pageerror',e=>console.log('ERR',e.message));
await mockFb(p,{});
await p.addInitScript(()=>localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid:'t1',name:'Eroltc',lv:1})));
await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(600);
await p.evaluate(()=>HKGame.start(1));await p.waitForTimeout(800);
// play first 4 plan moves, then tap the left-most exposed screw and freeze mid-roll
await p.evaluate(async()=>{const D=HKGame._dbg();const sleep=ms=>new Promise(r=>setTimeout(r,ms));let k=0;for(const id of D.L.plan){if(k++>=0)break;const s=D.screws[id];let g=0;while(D.covered(s)&&g++<40)await sleep(100);D.tap(s);await sleep(500)}await sleep(2600);
 const ex=D.screws.filter(s=>D.alive.has(s.id)&&!D.covered(s)).sort((a,b)=>D.screwWorld(a)[0]-D.screwWorld(b)[0]);D.tap(ex[0]);
 await new Promise(r=>{const t=()=>{const f=D.flights.find(f=>f.ph==='roll');if(f&&f.x>985){D.paused=true;r()}else requestAnimationFrame(t)};t()})});
console.log(await p.evaluate(()=>JSON.stringify(HKGame._dbg().flights.map(f=>({ph:f.ph,x:f.x|0,y:f.y|0,c:f.color,sc:f.sc,r:f.r})))));await p.waitForTimeout(150);await p.screenshot({path:'/workspace/vida-kurtar/v22-rolling.png'});
await b.close();
