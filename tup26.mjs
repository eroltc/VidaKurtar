import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/dchat-130-stage/node_modules/playwright-core/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const p=await (await b.newContext({viewport:{width:873,height:393},deviceScaleFactor:2.75})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));await mockFb(p,{});
await p.addInitScript(()=>localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid:'t1',name:'Eroltc',lv:12,level:12,maxLv:12,set:{sound:false,music:false}})));
await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(800);
await p.evaluate(()=>HKGame.start(12));await p.waitForTimeout(1500);
const r=await p.evaluate(async()=>{const D=HKGame._dbg();const sl=m=>new Promise(r=>setTimeout(r,m));const got=[];
 for(let i=0;i<12&&D.tube.length<3;i++){const ex=D.screws.filter(s=>D.alive.has(s.id)&&!D.covered(s));const cols=new Set(D.tube);const s=ex.find(s=>!cols.has(s.color));if(!s)break;D.tap(s);got.push(s.color);await sl(900)}
 return {tube:D.tube.slice(),got,cols:[...new Set(D.screws.map(s=>s.color))]}});
await p.waitForTimeout(1200);await p.screenshot({path:'/workspace/vida-kurtar/v26-tup.png'});
console.log(JSON.stringify(r),errs);await b.close();
