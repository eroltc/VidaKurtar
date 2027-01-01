import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/dchat-130-stage/node_modules/playwright-core/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const p=await (await b.newContext({viewport:{width:1200,height:540}})).newPage();
p.on('pageerror',e=>console.log('ERR',e.message));await mockFb(p,{});
await p.addInitScript(()=>localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid:'t1',name:'Eroltc',lv:1})));
await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(600);
await p.evaluate(()=>HKGame.start(1));await p.waitForTimeout(500);
await p.evaluate(async()=>{const D=HKGame._dbg();const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 for(const id of D.L.plan){if(scrGame.classList.contains('won'))break;const s=D.screws[id];if(!D.alive.has(id))continue;let g=0;while(D.covered(s)&&g++<40)await sleep(100);D.tap(s);await sleep(700)}
 let g=0;while(!scrGame.classList.contains('won')&&g++<100)await sleep(100)});await p.waitForTimeout(4500);
console.log(await p.evaluate(()=>({happy:gstage.classList.contains('happy'),panel:gWin.className,pets:gwPets.children.length})));
await p.click('#gwNext');await p.waitForTimeout(1000);
console.log(await p.evaluate(()=>({happy:gstage.classList.contains('happy'),panel:gWin.className,lv:gLv.textContent,headOp:getComputedStyle(document.querySelector('.ghead')).opacity})));
await b.close();
