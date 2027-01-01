import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/pw/node_modules/playwright-core/index.mjs';
const OUT='/workspace/vida-kurtar/shots/v308/';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const res=[];
const ext=[];
for(const lang of ['tr','en']){
 const ctx=await b.newContext({viewport:{width:412,height:915},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:lang==='tr'?'tr-TR':'en-US'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 p.on('request',r=>{const h=new URL(r.url()).hostname;if(h!=='127.0.0.1')ext.push(r.url())});
 await mockFb(p,{});
 await p.addInitScript(()=>{localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid:'t308',name:'Eroltc',lv:60,level:60,maxLv:60,endLv:20,endCur:20,endRunSeed:4711,set:{sound:false,music:false,vib:false}}))});
 await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(2500);
 const rd=()=>p.evaluate(()=>[document.querySelector('#bcN').textContent,document.querySelector('#bsN').textContent].join('/'));
 const wb=async()=>{await p.waitForFunction(()=>HKGame._dbg().board,null,{timeout:60000});await p.waitForTimeout(2500)};
 const r={lang};
 await p.evaluate(()=>HKGame.start(1));await wb();r.l1=await rd();await p.screenshot({path:`${OUT}game-l1-${lang}.png`});
 await p.evaluate(()=>{const d=HKGame._dbg();const B=d.board;const ids=Object.keys(B.screws).filter(i=>{const s=B.screws[i];return s&&s.alive&&!B.covered(s)});d.tap(ids[0])});await p.waitForTimeout(1200);
 await p.evaluate(()=>document.querySelector('#gbShuf').click());await p.waitForTimeout(600);await p.evaluate(()=>document.querySelector('#gbClear').click());await p.waitForTimeout(600);r.afterUse=await rd();
 await p.evaluate(()=>{document.querySelector('#gPauseBtn').click()});await p.waitForTimeout(300);await p.evaluate(()=>document.querySelector('#gpRestart').click());await wb();r.afterRestart=await rd();
 await p.evaluate(()=>HKGame.back&&HKGame.back());await p.waitForTimeout(500);
 await p.evaluate(()=>HKGame.start(60));await wb();r.l60=await rd();
 await p.evaluate(()=>HKGame.back&&HKGame.back());await p.waitForTimeout(500);
 await p.evaluate(()=>HKGame.startEndless());await wb();r.endless=await rd();r.lose=await p.evaluate(()=>document.querySelector('#glClearN').textContent);
 r.errs=errs;res.push(r);await ctx.close()}
console.log(JSON.stringify(res),'external:',ext.length);await b.close();
