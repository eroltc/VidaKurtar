import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/dchat-130-stage/node_modules/playwright-core/index.mjs';
const lv=+(process.argv[2]||1),W=+(process.argv[3]||1200),Hh=+(process.argv[4]||540),tag=process.argv[5]||'';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await b.newContext({viewport:{width:W,height:Hh},deviceScaleFactor:2});const p=await ctx.newPage();
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('CONSOLE',m.text())});
await mockFb(p,{});
await p.addInitScript(l=>localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid:'t1',name:'Eroltc',lv:l})),lv);
await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(600);
await p.evaluate(l=>HKGame.start(l),lv);await p.waitForTimeout(800);
await p.evaluate(async()=>{const D=HKGame._dbg();const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 for(const id of D.L.plan){if(document.querySelector('#scrGame').classList.contains('won'))break;const s=D.screws[id];if(!D.alive.has(id))continue;let g=0;while(D.covered(s)&&g++<40)await sleep(100);D.tap(s);await sleep(700)}
 let g=0;while(!document.querySelector('#scrGame').classList.contains('won')&&g++<100)await sleep(100)});
await p.waitForTimeout(1250);await p.screenshot({path:`/workspace/vida-kurtar/v24-win-cage${tag}.png`});
await p.waitForTimeout(800);await p.screenshot({path:`/tmp/win_mid${tag}.png`});
await p.waitForTimeout(2600);await p.screenshot({path:`/workspace/vida-kurtar/v24-win${tag}.png`});
await b.close();
