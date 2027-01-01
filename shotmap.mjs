import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/dchat-130-stage/node_modules/playwright-core/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const lv=+(process.argv[2]||7);
for(const [n,w,h] of [['20x9',2400,1080],['4x3',2048,1536]]){
const ctx=await b.newContext({viewport:{width:w/2,height:h/2},deviceScaleFactor:2});const p=await ctx.newPage();
p.on('pageerror',e=>console.log('ERR',e.message));
await mockFb(p,{});
await p.addInitScript(l=>localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid:'t1',name:'Eroltc',lv:l})),lv);
await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(700);
await p.click('#bPlay');await p.waitForTimeout(1200);
await p.screenshot({path:`/workspace/vida-kurtar/v22-harita${n==='20x9'?'':'-'+n}.png`});
await ctx.close()}
await b.close();
