import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/dchat-130-stage/node_modules/playwright-core/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
const ctx=await b.newContext({viewport:{width:873,height:393},deviceScaleFactor:2.75,isMobile:true,hasTouch:true});
const p=await ctx.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await mockFb(p,{});
await p.addInitScript(()=>localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid:'t1',name:'Eroltc',level:10,set:{sound:true,music:false,vib:true,fx:true}})));
const cdp=await ctx.newCDPSession(p);
await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(2500);
await p.evaluate(()=>HKGame.start(10));await p.waitForTimeout(2000);
await cdp.send('Emulation.setCPUThrottlingRate',{rate:6});
await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:500});await cdp.send('Profiler.start');
await cdp.send('Tracing.start',{categories:'devtools.timeline,disabled-by-default-devtools.timeline',transferMode:'ReturnAsStream'}).catch(()=>{});
const r=await p.evaluate(async()=>{const ts=[];let run=true;const f=t=>{ts.push(t);if(run)requestAnimationFrame(f)};requestAnimationFrame(f);const sleep=m=>new Promise(r=>setTimeout(r,m));
 const D=HKGame._dbg();const t0=performance.now();for(const id of D.L.plan){if(performance.now()-t0>6000)break;const s=D.screws[id];if(!D.alive.has(id))continue;let g=0;while(D.covered(s)&&g++<10)await sleep(100);D.tap(s);await sleep(650)}
 run=false;const d=[];for(let i=1;i<ts.length;i++)d.push(ts[i]-ts[i-1]);return{fps:1000*(ts.length-1)/(ts[ts.length-1]-ts[0]),big:d.filter(x=>x>40).length}});
const {profile}=await cdp.send('Profiler.stop');
console.log(JSON.stringify(r));
const self={};const byId={};for(const n of profile.nodes)byId[n.id]=n;
const dt={};for(let i=0;i<profile.samples.length;i++){dt[profile.samples[i]]=(dt[profile.samples[i]]||0)+(profile.timeDeltas[i]||0)}
for(const n of profile.nodes){const k=n.callFrame.functionName+' '+(n.callFrame.url.split('/').pop())+':'+n.callFrame.lineNumber;self[k]=(self[k]||0)+(dt[n.id]||0)}
console.log(Object.entries(self).sort((a,b)=>b[1]-a[1]).slice(0,25).map(([k,v])=>(v/1000).toFixed(0)+'ms '+k).join('\n'));
await b.close();
