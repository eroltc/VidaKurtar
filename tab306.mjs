import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/pw/node_modules/playwright-core/index.mjs';
const PORT=process.argv[2]||'8765',TAG=process.argv[3]||'v306',ART=process.argv[4]||'zz_tabtest.webp';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const sizes=(process.argv[5]||'768x1024,800x1280,1200x1920,640x1024,412x915,1080x2400,360x640').split(',');
for(const sz of sizes){const [w,h]=sz.split('x').map(Number);
 const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:true,hasTouch:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await mockFb(p,{});
 await p.addInitScript(a=>{let A;Object.defineProperty(window,'HK_ASSETS',{configurable:true,set(v){A=Object.assign(v,a?{menuTablet:a}:{})},get(){return A}});
  localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid:'t1',name:'Eroltc',lv:7,level:7,endLv:4,endCur:4,endRunSeed:5,rescued:['a','b','c'],set:{sound:false,music:false,vib:false}}))},ART);
 await p.goto(`http://127.0.0.1:${PORT}/index.html`);await p.waitForTimeout(2200);
 await p.screenshot({path:`shots/${TAG}-menu-${sz}.png`});
 const r={sz,tab:await p.evaluate(()=>document.body.classList.contains('tabmenu'))};
 if(r.tab){const zones=await p.evaluate(()=>[...document.querySelectorAll('#tmenu .tz,#tmenu .tlion')].map(e=>{const q=e.getBoundingClientRect();return{l:e.getAttribute('aria-label')||'lion',x:q.x+q.width/2,y:q.y+q.height/2,w:Math.round(q.width),h:Math.round(q.height)}}));
  r.badges=await p.evaluate(()=>[...document.querySelectorAll('#tmenu .tbadge')].map(e=>e.classList.contains('hidden')?'-':e.textContent));
  const mus=await p.evaluate(()=>{const q=document.querySelector('#bMusic').getBoundingClientRect();return[q.x,q.y,q.width,q.height].map(Math.round)});r.music=mus;
  await p.evaluate(()=>{window.__lion=0;document.querySelector('#bLion').addEventListener('click',()=>window.__lion++)});
  r.taps={};
  for(const z of zones){await p.touchscreen.tap(z.x,z.y);await p.waitForTimeout(900);
   const s=await p.evaluate(()=>({game:HKGame.isOpen()&&HKGame.mode,map:HKMap.isOpen(),rank:HKRank.isOpen(),gal:!document.querySelector('#pGal').classList.contains('hidden'),set:!document.querySelector('#pSet').classList.contains('hidden'),lion:window.__lion}));
   r.taps[z.l]=Object.entries(s).filter(([k,v])=>v).map(([k,v])=>k+(typeof v==='string'?':'+v:''));
   if(z.l==='Sonsuz Mod'){await p.waitForTimeout(1500);await p.screenshot({path:`shots/${TAG}-tab-sonsuz-${sz}.png`})}
   await p.evaluate(()=>{if(HKGame.isOpen()){document.querySelector('#gPauseBtn').click()}});await p.waitForTimeout(300);
   await p.evaluate(()=>{if(HKGame.isOpen())document.querySelector('#gpMenu').click();if(HKMap.isOpen())HKMap.close();if(HKRank.isOpen())HKRank.close();__HK.closeAll()});await p.waitForTimeout(900)}
  r.tabAfter=await p.evaluate(()=>document.body.classList.contains('tabmenu')&&getComputedStyle(document.querySelector('#tmenu')).visibility);
  await p.screenshot({path:`shots/${TAG}-menu-${sz}-after.png`})}
 r.errs=errs;console.log(JSON.stringify(r));await ctx.close()}
await b.close();
