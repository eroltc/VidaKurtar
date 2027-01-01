import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/pw/node_modules/playwright-core/index.mjs';
const LANG=process.argv[2]||'tr',VW=+(process.argv[3]||412),VH=+(process.argv[4]||915),TAG=process.argv[5]||LANG;
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
const errs=[],bad=[];
async function mk(uid,name){const ctx=await b.newContext({viewport:{width:VW,height:VH},deviceScaleFactor:2,isMobile:VW<700,hasTouch:true});
 await ctx.route(u=>{const h=new URL(u).hostname;if(h!=='127.0.0.1'){bad.push(u);return true}return false},r=>r.abort());
 const p=await ctx.newPage();p.on('pageerror',e=>errs.push(name+': '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/net::ERR|Failed to load/.test(m.text()))errs.push(name+' console: '+m.text())});await mockFb(p,{});
 await p.addInitScript(([uid,name,lang])=>{window.HK_LIVE={base:'http://127.0.0.1:27310'};localStorage.setItem('hk_lang',lang);localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid,name,lv:12,level:12,set:{sound:false,music:false,vib:false}}))},[uid,name,LANG]);
 await p.goto('http://127.0.0.1:27309/index.html');return {ctx,p}}
const A=await mk('al'+TAG+Date.now()%1e6,'Ayşe'),B=await mk('bo'+TAG+Date.now()%1e6,'Mehmet');
const W=(p,ms)=>p.waitForTimeout(ms);
await W(A.p,3500);
const sh=(P,n)=>P.p.screenshot({path:`www/shots/v310-${TAG}-${n}.png`});
const R={};
// Online list
await A.p.click(VW>=500?'#tmenu .tz:nth-of-type(4)':'#bGal',{force:true});await W(A.p,3500);
R.list=await A.p.evaluate(()=>[...document.querySelectorAll('.olrow .olnm b')].map(e=>e.textContent));R.badge=await A.p.evaluate(()=>document.querySelector('#galCount').textContent);
await sh(A,'1-online');console.log('L',JSON.stringify(R),await A.p.evaluate(()=>document.querySelector('#olRows').innerHTML.slice(0,300)),await B.p.evaluate(()=>[!!HKLive.dk,HKLive.uid]),await A.p.evaluate(()=>[!!HKLive.dk,HKLive.uid]));if(process.argv[6])process.exit(0);
// decline
await A.p.click('.olbtn',{force:true});await W(B.p,3200);
R.incShown=await B.p.evaluate(()=>!document.querySelector('#duelInv').classList.contains('hidden'));
await sh(B,'2-incoming');await sh(A,'2b-waiting');
await B.p.click('#diNo',{force:true});await W(A.p,3000);
R.afterDecline=await A.p.evaluate(()=>({wait:!document.querySelector('#duelWait').classList.contains('hidden'),toast:document.querySelector('#toast').textContent}));
// timeout
await A.p.click('.olbtn',{force:true});await W(A.p,23500);
R.afterTimeout=await A.p.evaluate(()=>({wait:!document.querySelector('#duelWait').classList.contains('hidden'),toast:document.querySelector('#toast').textContent}));
R.bIncAfterTimeout=await B.p.evaluate(()=>!document.querySelector('#duelInv').classList.contains('hidden'));
// accept -> duel
await A.p.click('.olbtn',{force:true});await W(B.p,3200);await B.p.click('#diYes',{force:true});
await W(A.p,9000);
// let both play a bit: auto-solve greedy using engine debug: pick random screws
async function play(P,n){for(let k=0;k<n;k++){await P.p.evaluate(()=>{const d=HKGame._dbg();const B=d.board;if(!B||d.over||d.won||d.flights.length||HKGame.duel.locked)return;
 const ok=B.screws.filter(s=>s&&s.alive&&!B.covered(s)&&!s.blocked);if(!ok.length)return;const top=d.tube[d.tube.length-1];
 const s=ok.find(s=>s.color===top)||ok.find(a=>ok.some(b=>b!==a&&b.color===a.color))||ok[0];d.tap(s.id)});await W(P.p,420)}}
await Promise.all([play(A,24),play(B,16)]);
R.mid=await A.p.evaluate(()=>({my:+document.querySelector('#dMyScore').textContent,opp:+document.querySelector('#dOppScore').textContent,t:document.querySelector('#dTime').textContent,snap:!!(HKDuel.match&&HKDuel.match.snap)}));
await sh(A,'3-duel');await sh(B,'3b-duel');
// backgrounding A for 4s (short) should not end it
await A.p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))});
await W(A.p,4000);await A.p.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))});
await W(A.p,30000);
R.res=await A.p.evaluate(()=>({rib:document.querySelector('#drRib').textContent,my:document.querySelector('#drMy').textContent,opp:document.querySelector('#drOpp').textContent,shown:!document.querySelector('#duelRes').classList.contains('hidden')}));
R.resB=await B.p.evaluate(()=>({rib:document.querySelector('#drRib').textContent,my:document.querySelector('#drMy').textContent,opp:document.querySelector('#drOpp').textContent}));
await sh(A,'4-result');await sh(B,'4b-result');
// rematch
await A.p.click('#drRe',{force:true});await W(B.p,3200);console.log('PART',JSON.stringify(R));R.reInc=await B.p.evaluate(()=>document.querySelector('#diRib').textContent);await sh(B,'5-rematch');
await B.p.click('#diYes',{force:true});await W(A.p,7000);
R.reDbg=[await B.p.evaluate(()=>({m:!!HKDuel.match,done:HKDuel.match&&HKDuel.match.done,toast:document.querySelector('#toast').textContent})),await A.p.evaluate(async()=>{const r=await fetch(HK_LIVE.base+'/duel/poll',{method:'POST',body:JSON.stringify({uid:HKLive.uid,dk:HKLive.dk,name:'Ayşe',av:0,ver:'3.1.0'})});return await r.text()})];R.reLive=await A.p.evaluate(()=>!!HKDuel.match&&!HKDuel.match.done);
// disconnect: close B
await B.ctx.close();await W(A.p,14000);
R.disc=await A.p.evaluate(()=>({rib:document.querySelector('#drRib').textContent,sub:document.querySelector('#drSub').textContent}));await sh(A,'6-disconnect');
await A.p.click('#drMenu',{force:true});await W(A.p,1200);R.backMenu=await A.p.evaluate(()=>!HKGame.isOpen());
console.log(JSON.stringify(R,null,1));console.log('ERRS',errs.slice(0,10));console.log('NONLOCAL',bad.length,[...new Set(bad.map(u=>new URL(u).host))]);
await b.close();
