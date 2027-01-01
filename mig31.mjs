import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/pw/node_modules/playwright-core/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const p=await (await b.newContext({viewport:{width:412,height:915}})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));await mockFb(p,{});
await p.addInitScript(()=>localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid:'t1',name:'E',lv:5,level:5,endLv:7,endBest:7,set:{sound:false,music:false}})));
await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(1500);
await p.evaluate(()=>document.querySelector('#bEndless').click());await p.waitForFunction(()=>HKGame._dbg().board,null,{timeout:20000});
console.log(await p.evaluate(()=>document.querySelector('#gLv').textContent),await p.evaluate(()=>JSON.parse(localStorage.getItem('vidakurtar_save_v3')).endCur),errs);await b.close();
