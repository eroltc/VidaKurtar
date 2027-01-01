import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/pw/node_modules/playwright-core/index.mjs';
import fs from 'fs';
const LVS=(process.argv[2]||'3,10,25').split(',').map(Number);const SHOTS=process.argv[3]!=='0';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const errs=[];
for(const n of LVS){
 const ctx=await b.newContext({viewport:{width:412,height:915},deviceScaleFactor:2.625,isMobile:true,hasTouch:true});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await mockFb(p,{});
 await p.addInitScript(n=>{localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid:'t1',name:'E',lv:5,level:5,endLv:n,endCur:n,endRunSeed:4711,set:{sound:false,music:false}}));
  window.__insRes=[];window.__insShots=[];
  window.__insHook=ph=>{const D=HKGame._dbg();D.renderNow();const cv=document.querySelector('#gcv');const f=D.fit,dpr=cv.width/cv.clientWidth;
   const B={x0:252,x1:827,y0:616,y1:1740};const x=Math.floor((B.x0*f.s+f.ox)*dpr),y=Math.floor((B.y0*f.s+f.oy)*dpr),w=Math.floor((B.x1-B.x0)*f.s*dpr),h=Math.floor((B.y1-B.y0)*f.s*dpr);
   const d=cv.getContext('2d').getImageData(x,y,w,h).data;
   if(ph==='before'){window.__insPrev=d;if(window.__insShots.length<4)window.__insShots.push(cv.toDataURL('image/png'))}
   else{const a=window.__insPrev;let diff=0,maxd=0;for(let i=0;i<d.length;i+=4){const m=Math.max(Math.abs(d[i]-a[i]),Math.abs(d[i+1]-a[i+1]),Math.abs(d[i+2]-a[i+2]));if(m>maxd)maxd=m;if(m>8)diff++}
    window.__insRes.push({diff,maxd,px:d.length/4});if(window.__insShots.length<5)window.__insShots.push(cv.toDataURL('image/png'))}}},n);
 await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(1200);
 const t0=Date.now();await p.evaluate(()=>document.querySelector('#bEndless').click());
 await p.waitForFunction(()=>HKGame._dbg().board,null,{timeout:60000});const enterMs=Date.now()-t0;await p.waitForTimeout(2200);
 if(SHOTS)await p.screenshot({path:`shots/v302-sonsuz-lv${n}.png`});
 const info=await p.evaluate(()=>{const D=HKGame._dbg(),B=D.board,L=D.lvl;return{lv:document.querySelector('#gLv').textContent,base:L.base,inserts:L.inserts.length,total:L.order.length,plates:B.plates.length,exposed:B.exposed().length,types:new Set(L.colors.filter(Boolean)).size}});
 const r={n,...info,enterMs};const order=await p.evaluate(()=>HKGame._dbg().lvl.order);const tp=Date.now();let waits=0;
 for(const id of order.slice(0,+(process.env.NSTEP||1e9))){const ok=await p.evaluate(id=>{const D=HKGame._dbg();const s=D.board.screws[id];if(!s||!s.alive||D.board.covered(s))return false;D.tap(id);return true},id);if(!ok){r.blocked=(r.blocked||0)+1;r.blockedAt=order.indexOf(id);break}
  for(let k=0;k<200;k++){await p.waitForTimeout(80);waits++;if(!await p.evaluate(()=>HKGame._dbg().board.moving())&&k>3)break}
  if(await p.evaluate(()=>HKGame._dbg().over)){r.over=1;break}}
 try{await p.waitForFunction(()=>document.querySelector('#gWin').className.includes('ui'),null,{timeout:20000});r.win=true}catch(e){r.win=false}
 await p.screenshot({path:`shots/v302-mid-lv${n}.png`}); r.botSec=Math.round((Date.now()-tp)/1000);
 const res=await p.evaluate(()=>({ins:window.__insRes,log:HKGame._dbg().insLog,shots:window.__insShots}));
 r.insDone=res.ins.length;r.insMaxDiffPx=Math.max(0,...res.ins.map(x=>x.diff));r.insMaxChan=Math.max(0,...res.ins.map(x=>x.maxd));r.insSkipped=res.log.filter(x=>!x.ok).length;
 if(SHOTS&&n===LVS[0])res.shots.forEach((u,i)=>fs.writeFileSync(`shots/v302-insert-lv${n}-${i}.png`,Buffer.from(u.split(',')[1],'base64')));
 r.after=await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('vidakurtar_save_v3'));return{endCur:s.endCur,endLv:s.endLv}});
 console.log(JSON.stringify(r));await ctx.close()}
console.log('errs',errs.slice(0,5));await b.close();
