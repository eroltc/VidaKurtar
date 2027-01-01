import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/dchat-130-stage/node_modules/playwright-core/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const seed={best:2350,rescued:[0,1,2,3,4],name:'Eroltc',uid:'testuid1',maxLv:11,screws:150429,wk:'X',wscrews:0};
const fake={};const names=['Agi','Yilmaz','levo','levoli','Fatma','hayat','ulu','Yaman','Deniz','Kerem'];const sc=[97353,72728,64935,36310,26760,20856,20250,19089,12000,9000];const lv=[18,7,9,4,7,9,16,4,3,2];
names.forEach((n,i)=>fake['u'+i]={name:n,score:0,hk:{lv:lv[i],sc:sc[i],wk:'__WK__',ws:Math.round(sc[i]/(i%3+2)),wl:lv[i]}});
const sizes=[['16x9',1920,1080],['20x9',2400,1080],['4x3',2048,1536]];
for(const [n,w,h] of sizes){
 const ctx=await b.newContext({viewport:{width:w/2,height:h/2},deviceScaleFactor:2});const p=await ctx.newPage();
 p.on('pageerror',e=>console.log('ERR',e.message));
 await mockFb(p,fake);
 await p.addInitScript(([s,f])=>{localStorage.setItem('vidakurtar_save_v3',JSON.stringify(s));window.__FAKE=f},[seed,fake]);
 await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(800);
 await p.click('#bRank');await p.waitForTimeout(1200);
 await p.screenshot({path:`/workspace/vida-kurtar/v22-siralama${n==='20x9'?'':'-'+n}.png`});
 if(n==='20x9'){await p.click('#rkTabWeek');await p.waitForTimeout(600);await p.screenshot({path:'/workspace/vida-kurtar/v22-siralama-haftalik.png'});
   await p.click('#rkBack');await p.waitForTimeout(300);console.log('closed',await p.evaluate(()=>HKRank.isOpen()))}
 await ctx.close()}
await b.close();
