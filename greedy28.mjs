import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/pw/node_modules/playwright-core/index.mjs';
const SEEDS=+process.argv[2]||8,TAPS=+process.argv[3]||150,POL=process.argv[4]||'greedy';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const out=[];
for(let seed=1;seed<=SEEDS;seed++){
const ctx=await b.newContext({viewport:{width:873,height:393},deviceScaleFactor:1});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));await mockFb(p,{});
await p.addInitScript(s=>{let x=s*2654435761>>>0||1;Math.random=()=>{x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;x>>>=0;return x/4294967296};
 localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid:'t1',name:'Eroltc',lv:6,level:6,set:{sound:false,music:false}}))},seed);
await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(700);await p.click('#bEndless');await p.waitForTimeout(1500);
const r=await p.evaluate(async([TAPS,POL])=>{const sl=m=>new Promise(r=>setTimeout(r,m));let D=HKGame._dbg();let taps=0,exSum=0,exN=0,pairFree=0,ex0=null,colsAt=[];
 const R=Math.random;
 while(taps<TAPS){D=HKGame._dbg();if(D.over)return{lostAt:taps,vida:D.E&&D.E.vida,exAvg:exSum/exN,ex0,pairFree,colsAt};
  if(D.flights.some(f=>f.ph!=='done')||D.plates.some(p=>p.state==='fall')){await sl(30);continue}
  const ex=D.screws.filter(s=>D.alive.has(s.id)&&D.plates[s.plate].state!=='drop'&&!D.covered(s));if(!ex.length){await sl(60);continue}
  if(ex0==null)ex0=ex.length;exSum+=ex.length;exN++;
  const cnt={};ex.forEach(s=>cnt[s.color]=(cnt[s.color]||0)+1);if(!Object.values(cnt).some(v=>v>1))pairFree++;
  const top=D.tube[D.tube.length-1];let s=null;
  if(POL==='greedy'){s=top&&ex.find(s=>s.color===top);if(!s){const pc=Object.keys(cnt).find(c=>cnt[c]>1);if(pc)s=ex.find(s=>s.color===pc)}if(!s)s=ex.find(s=>!D.tube.includes(s.color))||ex[0]}
  else{s=(R()<.5&&top&&ex.find(s=>s.color===top))||ex[Math.floor(R()*ex.length)]}
  D.tap(s);taps++;if(taps%40===0)colsAt.push(new Set(D.screws.filter(s=>D.alive.has(s.id)).map(s=>s.color)).size);await sl(60)}
 return{lostAt:null,vida:D.E&&D.E.vida,exAvg:exSum/exN,ex0,pairFree,colsAt}},[TAPS,POL]);
out.push({seed,...r,exAvg:+r.exAvg.toFixed(1),errs:errs.length});console.log(JSON.stringify(out[out.length-1]));await ctx.close()}
const lost=out.filter(o=>o.lostAt!=null);console.log('LOST',lost.length+'/'+out.length,'at',lost.map(o=>o.lostAt).join(','));await b.close();
