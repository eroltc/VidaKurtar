import {chromium} from '/workspace/pw/node_modules/playwright-core/index.mjs';
import {mockFb} from './mockfb.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const out={};let bad=0;
for(const [w,h,dpr] of [[360,800,2],[412,915,2],[480,1067,2.25]])for(const lang of ['tr','en']){
 const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:dpr,isMobile:true,hasTouch:true});
 await ctx.route(u=>new URL(u).hostname!=='127.0.0.1',r=>{bad++;r.abort()});const p=await ctx.newPage();await mockFb(p,{});
 await p.addInitScript(l=>{window.HK_LIVE={base:'http://127.0.0.1:27310'};localStorage.setItem('hk_lang',l);localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid:'u351',name:'Ayşe',lv:20,level:20,carrots:1240,set:{sound:false,music:false,vib:false}}))},lang);
 await p.goto('http://127.0.0.1:27309/index.html');await p.waitForTimeout(4500);await p.evaluate(()=>document.querySelector('#hkBanner')?.classList.add('hidden'));
 out[`${w}x${h}-${lang}`]=await p.evaluate(()=>{const r=e=>e.getBoundingClientRect();const t=[...document.querySelectorAll('.mt')].find(e=>e.offsetParent!==null||getComputedStyle(e).display!=='none');
  const pb=document.querySelector('#bProf'),car=pb.querySelector('.ccar'),dl=document.querySelector('#bDaily'),mu=document.querySelector('#bMusic');
  // title alpha box: approximate letters start ~ 18% down the sprite on the left side; use full box minus 6px float
  const T=r(t),P=r(pb),C=r(car),D=r(dl),M=r(mu);const bottom=Math.max(P.bottom,C.bottom),right=Math.max(P.right,C.right);
  return {prof:[P.left|0,P.top|0,P.width|0,bottom|0],title:[T.left|0,(T.top-6)|0],overlapBox:right>T.left&&bottom>T.top-6,daily:[D.top|0,D.bottom|0],dailyBelow:D.top>bottom,music:[M.left|0,M.top|0,M.right|0]}});
 await p.screenshot({path:`shots352/${w}-${lang}.png`});await ctx.close()}
console.log(JSON.stringify(out,null,0));console.log('NONLOCAL',bad);await b.close();
