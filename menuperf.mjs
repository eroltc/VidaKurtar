import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/dchat-130-stage/node_modules/playwright-core/index.mjs';
const RATE=+(process.argv[2]||6);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
async function run(target){
 const ctx=await b.newContext({viewport:{width:873,height:393},deviceScaleFactor:2.5});const p=await ctx.newPage();await mockFb(p,{});
 await p.addInitScript(()=>{localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid:'t1',name:'Eroltc',lv:6,level:6,set:{sound:true,music:true}}));
  window.__lt=[];new PerformanceObserver(l=>{for(const e of l.getEntries())window.__lt.push([e.startTime,e.duration])}).observe({type:'longtask',buffered:true})});
 await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(+(process.env.WAIT||8000));
 const cdp=await ctx.newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:RATE});await p.waitForTimeout(500);
 const rec=ms=>p.evaluate(ms=>new Promise(r=>{const ft=[];let last=performance.now(),t0=last;const lt0=window.__lt.length;const f=()=>{const n=performance.now();ft.push(n-last);last=n;if(n-t0<ms)requestAnimationFrame(f);else r({ft,lt:window.__lt.slice(lt0)})};requestAnimationFrame(f)}),ms);
 const st=({ft,lt})=>{const s=[...ft].sort((a,b)=>a-b);return{frames:ft.length,p50:+s[s.length>>1].toFixed(1),p95:+s[Math.floor(s.length*.95)].toFixed(1),max:+s[s.length-1].toFixed(1),over50:ft.filter(x=>x>50).length,longTaskMs:Math.round(lt.reduce((a,x)=>a+x[1],0)),longest:Math.round(Math.max(0,...lt.map(x=>x[1])))}};
 let out={};
 if(target==='idle'){out=st(await rec(3000))}
 else{const PRE0=await p.evaluate(()=>HKGame._dbg().pre);const r=rec(3000);await p.evaluate(t=>document.querySelector(t).dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})),target);await p.click(target,{force:true,noWaitAfter:true}).catch(()=>{});out=st(await r);out.pre=PRE0}
 await ctx.close();return out}
for(const t of ['idle','#bEndless','#bPlay'])console.log(RATE+'x',t,JSON.stringify(await run(t)));
await b.close();
