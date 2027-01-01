import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/dchat-130-stage/node_modules/playwright-core/index.mjs';
const lv=+(process.argv[2]||1);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await b.newContext({viewport:{width:1200,height:540},deviceScaleFactor:2});const p=await ctx.newPage();
p.on('pageerror',e=>console.log('ERR',e.message));
await mockFb(p,{});
await p.addInitScript(l=>localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid:'t1',name:'Eroltc',lv:l})),lv);
await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(600);
await p.evaluate(l=>HKGame.start(l),lv);await p.waitForTimeout(800);
const r=await p.evaluate(async()=>{const D=HKGame._dbg();const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 let caught=null;const watch=new Promise(res=>{const f=()=>{const v=D.vt.filter(v=>v.dead&&performance.now()-v.dead>25);if(v.length>=2&&D.vt.length>=3){caught=D.vt.map(x=>x.color);D.paused=true;const orig=window.requestAnimationFrame;window.requestAnimationFrame=cb=>{return 0};res()}else requestAnimationFrame(f)};requestAnimationFrame(f)});
 for(const id of D.L.plan){if(caught)break;const s=D.screws[id];let g=0;while(D.covered(s)&&g++<40)await sleep(100);if(caught)break;D.tap(s);await sleep(1400)}
 await Promise.race([watch,sleep(2000)]);return caught});
console.log('caught',JSON.stringify(r));
await p.waitForTimeout(120);await p.screenshot({path:'/workspace/vida-kurtar/v23-clear.png'});
await b.close();
