import {mockFb} from '../mockfb.mjs';
import {chromium} from '/workspace/pw/node_modules/playwright-core/index.mjs';
import fs from 'fs';
const PORT=+(process.env.PORT||8790),THR=+(process.env.THR||4),TAP=+(process.env.TAP||1500),SHOT=process.env.SHOT||'';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ext=[];
async function mk(state,save,lang){const ctx=await b.newContext({viewport:{width:412,height:915},deviceScaleFactor:1,isMobile:true,hasTouch:true,storageState:state,locale:lang==='en'?'en-US':'tr-TR'});
 await ctx.route(u=>{const h=new URL(u).hostname;return h!=='127.0.0.1'},r=>{ext.push(r.request().url().slice(0,60));return r.abort()});
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await mockFb(p,{});
 await p.route(u=>{const h=new URL(u).hostname;return h!=='127.0.0.1'},r=>{ext.push(r.request().url().slice(0,60));return r.abort()});
 const cdp=await ctx.newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:THR});
 if(save)await p.addInitScript(s=>{if(!localStorage.getItem('vidakurtar_save_v3'))localStorage.setItem('vidakurtar_save_v3',s)},JSON.stringify(save));
 await p.addInitScript(()=>{window.__prep=0;const f=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(t,...a){if(/hazırlan|Preparing/i.test(String(t)))window.__prep++;return f.call(this,t,...a)};
  const so=Element.prototype;});
 return {ctx,p,errs}}
// time from action to a board that's drawn (board set + a frame rendered)
async function timeTo(p,action){await p.evaluate(()=>{window.__prep=0});const t0=Date.now();await p.evaluate(action);
 await p.waitForFunction(()=>{const d=HKGame._dbg();return d.board&&!d.paused},null,{timeout:60000,polling:16});
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>r())));const ms=Date.now()-t0;
 const info=await p.evaluate(()=>({lv:document.querySelector('#gLv').textContent,fb:!!(HKGame._dbg().lvl&&HKGame._dbg().lvl.fallback),screws:HKGame._dbg().board.alive(),prep:window.__prep}));return{ms,...info}}
const out=[];const R=(name,r)=>{out.push({name,...r});console.log(name,JSON.stringify(r))};
for(const lang of ['tr','en']){
 const sv={uid:'t1',name:'E',lv:30,level:30,endLv:26,endCur:26,endRunSeed:4711,set:{sound:false,music:false,lang}};
 // 1) cold start Sonsuz Lv26, tap after TAP ms
 let {ctx,p,errs}=await mk(undefined,sv,lang);await p.goto(`http://127.0.0.1:${PORT}/index.html`);await p.waitForTimeout(TAP);
 if(SHOT&&lang==='en'){await p.evaluate(()=>HKGame.startEndless());await p.waitForTimeout(200);await p.screenshot({path:SHOT});await p.evaluate(()=>{})}
 else R(lang+' cold Sonsuz26',await timeTo(p,()=>HKGame.startEndless()));
 if(SHOT&&lang==='en'){await p.waitForFunction(()=>HKGame._dbg().board,null,{timeout:60000});}
 // 2) after loss (retry)
 R(lang+' retry(after loss) Sonsuz',await timeTo(p,()=>document.querySelector('#glRetry').click()));
 // 3) back-to-back: next level
 await p.waitForTimeout(1500);
 R(lang+' next Sonsuz27',await timeTo(p,()=>document.querySelector('#gwNext').click()));
 await p.waitForTimeout(300);
 R(lang+' next Sonsuz28 (immediate)',await timeTo(p,()=>document.querySelector('#gwNext').click()));
 const state=await ctx.storageState();R(lang+' errs',{errs:errs.slice(0,3)});await ctx.close();
 // 4) reopen app (same storage) and enter immediately-ish
 ({ctx,p,errs}=await mk(state,null,lang));await p.goto(`http://127.0.0.1:${PORT}/index.html`);await p.waitForTimeout(TAP);
 R(lang+' reopen Sonsuz',await timeTo(p,()=>HKGame.startEndless()));await ctx.close();
 // 5) cold Macera 30
 ({ctx,p,errs}=await mk(undefined,sv,lang));await p.goto(`http://127.0.0.1:${PORT}/index.html`);await p.waitForTimeout(TAP);
 R(lang+' cold Macera30',await timeTo(p,()=>HKGame.start()));
 await p.waitForTimeout(1200);R(lang+' next Macera31',await timeTo(p,()=>document.querySelector('#gwNext').click()));
 R(lang+' retry Macera31',await timeTo(p,()=>document.querySelector('#glRetry').click()));await ctx.close();
}
console.log('external blocked:',ext.length,[...new Set(ext)].slice(0,5));
fs.writeFileSync(process.env.OUT||'/tmp/entry.json',JSON.stringify(out,null,1));await b.close();
