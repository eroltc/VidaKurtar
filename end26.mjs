import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/dchat-130-stage/node_modules/playwright-core/index.mjs';
const W=+process.argv[2]||873,Hh=+process.argv[3]||393,tag=process.argv[4]||'';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const p=await (await b.newContext({viewport:{width:W,height:Hh},deviceScaleFactor:2.5})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));await mockFb(p,{});
await p.addInitScript(()=>localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid:'t1',name:'Eroltc',lv:6,level:6,set:{sound:false,music:false}})));
await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(900);
await p.click('#bEndless');await p.waitForTimeout(1800);if(process.env.N)await p.evaluate(n=>window.__N=n,+process.env.N);
const st0=await p.evaluate(()=>{const D=HKGame._dbg();return {plates:D.plates.filter(q=>q.state!=='gone'&&q.state!=='fall').length,screws:D.alive.size}});
const r=await p.evaluate(async()=>{const D=HKGame._dbg();const sl=m=>new Promise(r=>setTimeout(r,m));let taps=0,live=[];
 for(let i=0;i<+(window.__N||9);i++){const ex=D.screws.filter(s=>D.alive.has(s.id)&&D.plates[s.plate].state!=='drop'&&!D.covered(s));if(!ex.length){await sl(300);continue}
  const top=D.tube[D.tube.length-1];const s=ex.find(s=>s.color===top)||ex.find(s=>ex.some(q=>q!==s&&q.color===s.color))||ex[0];D.tap(s);taps++;await sl(600);live.push(D.plates.filter(q=>['fixed','hang','drop'].includes(q.state)).length+(D.cov?'/'+D.cov().toFixed(2):''))}
 return {over:!document.querySelector('#gOver').classList.contains('hidden'),vida:D.E?D.E.vida:null,taps,score:document.querySelector('#gLv').textContent,live,tube:D.tube.slice()}});
await p.waitForTimeout(1500);await p.screenshot({path:`/workspace/vida-kurtar/v26-sonsuz${tag}.png`});
console.log(JSON.stringify(st0),JSON.stringify(r),errs);
await b.close();
