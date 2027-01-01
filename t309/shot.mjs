import {mockFb} from '../mockfb.mjs';
import {chromium} from '/workspace/pw/node_modules/playwright-core/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
for(const [lang,mode,w,h] of [['en','end',412,915],['tr','mac',412,915],['en','end',800,1280]]){
const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true,locale:lang==='en'?'en-US':'tr-TR'});
await ctx.route(u=>new URL(u).hostname!=='127.0.0.1',r=>r.abort());
const p=await ctx.newPage();await mockFb(p,{});await p.route(u=>new URL(u).hostname!=='127.0.0.1',r=>r.abort());
const cdp=await ctx.newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
await p.addInitScript(l=>localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid:'t1',name:'E',lv:30,level:30,endLv:26,endCur:26,endRunSeed:4711,set:{sound:false,music:false,lang:l}})),lang);
await p.goto('http://127.0.0.1:27309/index.html');await p.waitForTimeout(1500);
await p.evaluate(m=>m==='end'?HKGame.startEndless():HKGame.start(),mode);await p.waitForTimeout(200);
const f=`/workspace/vida-kurtar/shots/v309-entry200ms-${lang}-${mode}-${w}x${h}.png`;await p.screenshot({path:f});
await p.waitForTimeout(2500);await p.screenshot({path:f.replace('200ms','2.7s')});console.log(f);await ctx.close()}
await b.close();
