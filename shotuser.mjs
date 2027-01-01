import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/dchat-130-stage/node_modules/playwright-core/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const seed={best:0,rescued:[],uid:'testuid1'};
const fake={u1:{name:'Aslan07',score:0,hk:{lv:3,sc:200,wk:'x',ws:0}}};
const sizes=[['20x9',2400,1080],['16x9',1920,1080],['4x3',2048,1536]];
for(const [n,w,h] of sizes){
 const ctx=await b.newContext({viewport:{width:w/2,height:h/2},deviceScaleFactor:2});const p=await ctx.newPage();
 p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('CERR',m.text())});
 await mockFb(p,fake);
 await p.addInitScript(([s,f])=>{localStorage.setItem('vidakurtar_save_v3',JSON.stringify(s));window.__FAKE=f;
},[seed,fake]);
 await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(1200);
 if(n==='20x9'){await p.fill('#unInput','Zürafa42');await p.waitForTimeout(900);await p.screenshot({path:'/workspace/vida-kurtar/v22-kullanici.png'});
  await p.fill('#unInput','Aslan07');await p.waitForTimeout(900);await p.screenshot({path:'/workspace/vida-kurtar/v22-kullanici-alinmis.png'});
  await p.click('#unRefresh');await p.waitForTimeout(900);console.log('after refresh',await p.inputValue('#unInput'));
  await p.click('#unGo');await p.waitForTimeout(600);console.log('saved',await p.evaluate(()=>JSON.parse(localStorage.vidakurtar_save_v3).name),'open',await p.evaluate(()=>HKUser.isOpen()));
  await p.screenshot({path:'/workspace/vida-kurtar/v22-menu-after-name.png'});
 } else await p.screenshot({path:`/workspace/vida-kurtar/v22-kullanici-${n}.png`});
 await ctx.close()}
await b.close();
