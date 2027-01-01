import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/dchat-130-stage/node_modules/playwright-core/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const p=await (await b.newContext({viewport:{width:1200,height:540},deviceScaleFactor:2})).newPage();
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('CERR',m.text())});await mockFb(p,{});
await p.addInitScript(()=>localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid:'t1',name:'Eroltc',level:6,set:{sound:false}})));
await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(800);
await p.evaluate(()=>HKGame.start(6));await p.waitForTimeout(1500);
await p.screenshot({path:'/workspace/vida-kurtar/v25-lv6-start.png'});
// play plan until a plate hangs, then shoot mid-swing with a screw in flight
const r=await p.evaluate(async()=>{const D=HKGame._dbg();const sl=m=>new Promise(r=>setTimeout(r,m));let n=0;
 for(const id of D.L.plan){const s=D.screws[id];if(!D.alive.has(id))continue;let g=0;while(D.covered(s)&&g++<20)await sl(100);D.tap(s);n++;await sl(700);
  if(n>=5&&D.plates.some(p=>p.state==='hang'&&!p.sleep)&&D.vt.length>=1)break}
 const s2=D.L.plan.map(i=>D.screws[i]).find(s=>D.alive.has(s.id)&&!D.covered(s));if(s2)D.tap(s2);return n});
await p.waitForTimeout(420);await p.screenshot({path:'/workspace/vida-kurtar/v25-mid.png'});
await p.waitForTimeout(3000);await p.screenshot({path:'/workspace/vida-kurtar/v25-rest.png'});
console.log('taps',r);await b.close();
