import {chromium} from '/workspace/pw/node_modules/playwright-core/index.mjs';
import {mockFb} from './mockfb.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await b.newContext({viewport:{width:412,height:915},deviceScaleFactor:2,isMobile:true,hasTouch:true});
await ctx.route(u=>new URL(u).hostname!=='127.0.0.1',r=>r.abort());const p=await ctx.newPage();await mockFb(p,{});
await p.addInitScript(()=>{window.HK_LIVE={base:'http://127.0.0.1:27310'};localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid:'u352b',name:'A',lv:20,level:20,set:{sound:false,music:false,vib:false}}))});
await p.goto('http://127.0.0.1:27309/index.html');await p.waitForTimeout(6000);
const cdp=await ctx.newCDPSession(p);await cdp.send('Performance.enable');await cdp.send('Emulation.setCPUThrottlingRate',{rate:6});
const met=async()=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]));
const run=async n=>{const a=await met();await p.waitForTimeout(3000);const z=await met();console.log(n,'style',z.RecalcStyleCount-a.RecalcStyleCount,'taskMs',Math.round((z.TaskDuration-a.TaskDuration)*1000))};
await run('base');
console.log(await p.evaluate(()=>document.getAnimations().map(a=>(a.animationName||a.constructor.name)+'@'+(a.effect&&a.effect.target&&(a.effect.target.id||a.effect.target.className))).join(' | ')));
for(const [n,css] of [['no-shine','.mt .sh{animation:none!important}'],['no-mt','.mt,.mt *{animation:none!important}'],['no-all','*,*::after,*::before{animation:none!important;transition:none!important}']]){await p.addStyleTag({content:css});await run(n)}
await b.close();
