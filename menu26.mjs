import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/dchat-130-stage/node_modules/playwright-core/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
for(const [w,h,t] of [[873,393,'20x9'],[852,393,'19.5x9'],[800,450,'16x9'],[800,600,'4x3']]){
 const p=await (await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2})).newPage();await mockFb(p,{});
 await p.addInitScript(()=>localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid:'t1',name:'Eroltc',lv:7,level:7,endBest:212,set:{sound:false,music:true}})));
 await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(1500);
 await p.screenshot({path:`/workspace/vida-kurtar/v26-menu-${t}.png`});}
await b.close();
