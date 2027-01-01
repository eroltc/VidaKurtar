import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/dchat-130-stage/node_modules/playwright-core/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
const [lv,name,w,h,script]=[+(process.argv[2]||1),process.argv[3]||'g1',+(process.argv[4]||1200),+(process.argv[5]||540),process.argv[6]||''];
const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2});const p=await ctx.newPage();
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error'||m.text().startsWith('DBG'))console.log(m.text())});
await mockFb(p,{});
await p.addInitScript(l=>localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid:'t1',name:'Eroltc',lv:l})),lv);
await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(600);
await p.evaluate(l=>HKGame.start(l),lv);await p.waitForTimeout(900);
if(script){const r=await p.evaluate(script);if(r!==undefined)console.log('DBG',JSON.stringify(r));}
await p.waitForTimeout(+(process.env.WAIT||100));
await p.screenshot({path:`/workspace/vida-kurtar/${name}.png`});
await b.close();
