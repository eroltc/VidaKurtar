import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/pw/node_modules/playwright-core/index.mjs';
const seed=+process.argv[2]||1,TAPS=+process.argv[3]||300;
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await b.newContext({viewport:{width:873,height:393},deviceScaleFactor:1});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));await mockFb(p,{});
await p.addInitScript(s=>{let x=s*2654435761>>>0||1;Math.random=()=>{x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;x>>>=0;return x/4294967296};
 localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid:'t1',name:'Eroltc',lv:6,level:6,set:{sound:false,music:false}}))},seed);
await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(700);await p.click('#bEndless');await p.waitForTimeout(1500);
const r=await p.evaluate(async TAPS=>{const sl=m=>new Promise(r=>setTimeout(r,m));let taps=0,changes=0,overs=0,firstOver=null,mism=0;const seen=new Map();const ch=[];
 const sample=()=>{const D=HKGame._dbg();for(const s of D.screws){if(!D.alive.has(s.id)||D.plates[s.plate].state==='gone')continue;if(D.covered(s))continue;const c=seen.get(s.id);if(c&&c!==s.color){changes++;if(ch.length<5)ch.push([s.id,c,s.color,taps])}seen.set(s.id,s.color)}};
 let last=0;while(taps<TAPS){const D=HKGame._dbg();
  if(D.over){overs++;if(firstOver==null)firstOver=taps;await sl(1200);document.querySelector('#goRetry').click();await sl(1600);seen.clear();continue}
  if(performance.now()-last>60){sample();last=performance.now()}
  if(D.flights.some(f=>f.ph!=='done')){await sl(20);continue}
  const vis=D.vt.filter(v=>!v.dead&&!v.clr).map(v=>v.color).join(),lg=D.tube.join();if(vis!==lg){await sl(300);const D2=HKGame._dbg();if(D2.vt.filter(v=>!v.dead&&!v.clr).map(v=>v.color).join()!==D2.tube.join())mism++}
  const ex=D.screws.filter(s=>D.alive.has(s.id)&&D.plates[s.plate].state!=='drop'&&!D.covered(s));if(!ex.length){await sl(50);continue}
  const top=D.tube[D.tube.length-1];const cnt={};ex.forEach(s=>cnt[s.color]=(cnt[s.color]||0)+1);
  let s=top&&ex.find(s=>s.color===top);if(!s){const pc=Object.keys(cnt).find(c=>cnt[c]>1);if(pc)s=ex.find(s=>s.color===pc)}if(!s)s=ex[0];
  D.tap(s);taps++;for(let k=0;k<4;k++){await sl(25);sample()}}
 return{taps,changes,ch,overs,firstOver,mism}},TAPS);
console.log(JSON.stringify({seed,...r}),errs.slice(0,3));await b.close();
