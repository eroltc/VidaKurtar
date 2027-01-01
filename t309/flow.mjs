import {mockFb} from '../mockfb.mjs';
import {chromium} from '/workspace/pw/node_modules/playwright-core/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ONLY=process.argv[2]||'123456';
const log=o=>console.log(JSON.stringify(o));
async function page(save,opts={}){const ctx=await b.newContext({viewport:{width:412,height:915},deviceScaleFactor:1,isMobile:true,hasTouch:true});const p=await ctx.newPage();p.errs=[];
 p.on('pageerror',e=>p.errs.push(e.message));await mockFb(p,{});await ctx.route(u=>new URL(u).hostname!=='127.0.0.1',r=>r.abort());
 if(opts.deadWorker)await p.addInitScript(()=>{window.Worker=class{constructor(){}postMessage(){}terminate(){}}});
 if(opts.crashWorker)await p.addInitScript(()=>{const W0=window.Worker;window.Worker=class{constructor(u){this.w=new W0(u);setTimeout(()=>{this.w.terminate();this.onerror&&this.onerror({})},300)}postMessage(m){this.w.postMessage(m)}terminate(){this.w.terminate()}set onmessage(f){this.w.onmessage=f}}});
 await p.addInitScript(s=>localStorage.setItem('vidakurtar_save_v3',JSON.stringify(s)),Object.assign({uid:'t1',name:'E',set:{sound:false,music:false}},save));
 await p.goto('http://127.0.0.1:27309/index.html');await p.waitForTimeout(opts.wait??1500);return {p,ctx}}
const boardWait=async(p,ms=15000)=>{const t=Date.now();try{await p.waitForFunction(()=>HKGame._dbg().board,null,{timeout:ms,polling:50});return Date.now()-t}catch(e){return -1}};
const info=p=>p.evaluate(()=>{const D=HKGame._dbg(),B=D.board;return{lv:document.querySelector('#gLv').textContent,screws:B.alive(),plates:B.plates.length,fb:!!D.lvl.fallback,boost:document.querySelector('#bcN').textContent}});
if(ONLY.includes('1')){const {p,ctx}=await page({lv:1,endLv:26,endCur:26,endRunSeed:4711});await p.evaluate(()=>HKGame.startEndless());const ms=await boardWait(p);log({t:'endless26',ms,...(ms>=0?await info(p):{}),errs:p.errs});await ctx.close()}
if(ONLY.includes('2')){for(const n of [1,26,120]){const {p,ctx}=await page({lv:1,endLv:n,endCur:n,endRunSeed:4711},{deadWorker:true});await p.evaluate(()=>HKGame.startEndless());const ms=await boardWait(p);log({t:'deadWorker-end'+n,ms,...(ms>=0?await info(p):{}),errs:p.errs});await ctx.close()}
 for(const n of [3,15,60]){const {p,ctx}=await page({lv:n,level:n,maxLv:n},{deadWorker:true});await p.evaluate(()=>HKGame.start());const ms=await boardWait(p);log({t:'deadWorker-mac'+n,ms,...(ms>=0?await info(p):{}),errs:p.errs});await ctx.close()}}
if(ONLY.includes('3')){const {p,ctx}=await page({lv:1,endLv:30,endCur:30,endRunSeed:99},{crashWorker:true});await p.evaluate(()=>HKGame.startEndless());const ms=await boardWait(p);log({t:'crashWorker-end30',ms,...(ms>=0?await info(p):{}),errs:p.errs});await ctx.close()}
if(ONLY.includes('4')){for(const n of [1,5,10,11,15,30,55,80,150]){const {p,ctx}=await page({lv:n,level:n,maxLv:n},{wait:300});await p.evaluate(()=>HKGame.start());const ms=await boardWait(p);log({t:'mac'+n,ms,...(ms>=0?await info(p):{}),errs:p.errs});await ctx.close()}}
if(ONLY.includes('5')){const {p,ctx}=await page({lv:1,endLv:20,endCur:20,endRunSeed:4711});await p.evaluate(()=>HKGame.startEndless());let worst=0,fails=0,fbs=0;
 for(let i=0;i<30;i++){const ms=await boardWait(p,20000);if(ms<0)fails++;worst=Math.max(worst,ms);if(ms>=0&&(await info(p)).fb)fbs++;
  if(i%7===3){await p.evaluate(()=>document.querySelector('#gPauseBtn').click());await p.waitForTimeout(300);await p.evaluate(()=>document.querySelector('#gpRestart').click());await p.waitForTimeout(400);if(await boardWait(p)<0)fails++}
  if(i%9===5){await p.evaluate(()=>document.querySelector('#gPauseBtn').click());await p.waitForTimeout(300);await p.evaluate(()=>document.querySelector('#gpMenu').click());await p.waitForTimeout(900);await p.evaluate(()=>HKGame.startEndless());if(await boardWait(p)<0)fails++}
  await p.evaluate(()=>document.querySelector('#gwNext').click());await p.waitForTimeout(100)}
 const sv=await p.evaluate(()=>JSON.parse(localStorage.vidakurtar_save_v3));log({t:'30transitions',worst,fails,fallbacks:fbs,endCur:sv.endCur,lvNow:await p.evaluate(()=>document.querySelector('#gLv').textContent),errs:p.errs.slice(0,3)});await ctx.close()}
if(ONLY.includes('6')){const {p,ctx}=await page({},{wait:2500});const r=await p.evaluate(()=>{const P=window.HK_POOL,K=HK3;let ok=0,bad=[];const t=performance.now();for(const kind of['e','m'])for(const k in P[kind])P[kind][k].forEach((o,i)=>{const c=JSON.parse(JSON.stringify(o));c.L.plates.forEach(p=>{if(p.W==null)p.W=K.PW});(c.inserts||[]).forEach(q=>{if(q.p.W==null)q.p.W=K.PW});const v=K.verify(c);if(v.ok)ok++;else bad.push(kind+k+'#'+i+':'+v.why)});return{ok,bad,ms:Math.round(performance.now()-t)}});log({t:'poolVerifyBrowser',...r});await ctx.close()}
await b.close();
