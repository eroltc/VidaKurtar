import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/pw/node_modules/playwright-core/index.mjs';
import fs from 'fs';
const OUT='/workspace/vida-kurtar/shots/v307/';fs.mkdirSync(OUT,{recursive:true});
fs.writeFileSync('www/zz_fake307.json',JSON.stringify({versionCode:39,versionName:'3.0.8',apkUrl:'https://example.invalid/x.apk',notes:'Yeni bölümler ve hata düzeltmeleri.',notes_en:'New levels and bug fixes.',force:true}));
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
const SIZES={phone:{viewport:{width:412,height:915},deviceScaleFactor:2},tablet:{viewport:{width:800,height:1280},deviceScaleFactor:1.5}};
const ONLY=(process.argv[2]||'').split(',').filter(Boolean);
const fake={a:{name:'Aslan07',hk:{lv:44,maxLv:44,screws:900,el:12,ws:300,wk:'__WK__',t:1}},b:{name:'Kartal_Pro',hk:{lv:30,maxLv:30,screws:500,el:0,ws:200,wk:'__WK__',t:1}},c:{name:'Tilki22',hk:{lv:12,maxLv:12,screws:120,el:3,ws:50,wk:'__WK__',t:1}}};
const res=[];
async function run(lang,size){
 const ctx=await b.newContext({...SIZES[size],isMobile:true,hasTouch:true,locale:lang==='tr'?'tr-TR':'en-US'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await mockFb(p,fake);
 await p.addInitScript(()=>{localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid:'0zlqhxs4',name:'Eroltc',lv:44,level:44,maxLv:44,endLv:26,endCur:26,endRunSeed:4711,rescued:['a','b','c'],set:{sound:false,music:false,vib:true}}))});
 const shot=async n=>{await p.waitForTimeout(350);await p.screenshot({path:`${OUT}${n}-${size}-${lang}.png`})};
 const want=n=>!ONLY.length||ONLY.includes(n);
 await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(3000);
 const info=await p.evaluate(()=>({lang:HKI18N.lang,htmlLang:document.documentElement.lang,title:document.title}));
 if(want('menu'))await shot('01menu');
 if(want('set')){await p.evaluate(()=>document.querySelector('#bSet').click());await p.waitForTimeout(400);await shot('02settings');await p.evaluate(()=>__HK.closeAll())}
 if(want('gal')){await p.evaluate(()=>__HK.open('pGal'));await shot('03gallery');await p.evaluate(()=>__HK.closeAll())}
 if(want('exit')){await p.evaluate(()=>__HK.open('pExit'));await shot('04exit');await p.evaluate(()=>__HK.closeAll())}
 if(want('map')){await p.evaluate(()=>HKMap.open());await p.waitForTimeout(900);await shot('05map');await p.evaluate(()=>HKMap.close())}
 if(want('rank')){await p.evaluate(()=>HKRank.open());await p.waitForTimeout(900);await shot('06rank');await p.evaluate(()=>{document.querySelector('#rkTabWeek').click()});await p.waitForTimeout(500);await shot('07rankweek');await p.evaluate(()=>HKRank.close());await p.waitForTimeout(400)}
 if(want('user')){await p.evaluate(()=>HKUser.open());await p.waitForTimeout(700);await shot('08user');await p.fill('#unInput','ab');await p.waitForTimeout(600);await shot('09user-bad');await p.evaluate(()=>HKUser.close());await p.waitForTimeout(400)}
 if(want('game')){await p.evaluate(()=>HKGame.start(1));try{await p.waitForFunction(()=>HKGame._dbg().board,null,{timeout:15000})}catch(e){}await p.waitForTimeout(800);await shot('10game');
  await p.evaluate(()=>document.querySelector('#gPauseBtn').click());await p.waitForTimeout(400);await shot('11pause');await p.evaluate(()=>document.querySelector('#gpResume').click());await p.waitForTimeout(300);
  await p.evaluate(()=>{const e=document.querySelector('#gLose');e.classList.remove('hidden');e.classList.add('on')});await shot('12lose');await p.evaluate(()=>{const e=document.querySelector('#gLose');e.classList.remove('on');e.classList.add('hidden')});
  await p.evaluate(()=>{const e=document.querySelector('#gOver');document.querySelector('#goNew').classList.remove('hidden');e.classList.remove('hidden');e.classList.add('on')});await shot('13over');await p.evaluate(()=>{const e=document.querySelector('#gOver');e.classList.remove('on');e.classList.add('hidden')});
  // real win: play the solution order
  for(let k=0;k<400;k++){const st=await p.evaluate(()=>{const d=HKGame._dbg();if(d.won)return 'won';if(d.over)return 'over';const b=d.board;const ids=Object.keys(b.screws).filter(i=>{const s=b.screws[i];return s&&s.alive&&!b.covered(s)});if(ids.length)d.tap(ids[0]);return ids.length});if(st==='won'||st==='over'){if(st==='over')errs.push('greedy lost');break}await p.waitForTimeout(220)}
  try{await p.waitForFunction(()=>document.querySelector('#gWin').classList.contains('vid'),null,{timeout:15000});await p.waitForTimeout(250);await shot('14win-video')}catch(e){errs.push('no win video')}
  try{await p.waitForFunction(()=>document.querySelector('#gWin').classList.contains('ui'),null,{timeout:15000});await p.waitForTimeout(600);await shot('15win')}catch(e){errs.push('no win ui')}
  await p.evaluate(()=>HKGame.back&&HKGame.back());await p.waitForTimeout(500)}
 if(want('endless')){await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(2500);await p.evaluate(()=>HKGame.startEndless());await p.waitForTimeout(250);await shot('16endless-loading');try{await p.waitForFunction(()=>HKGame._dbg().board,null,{timeout:15000})}catch(e){}await p.waitForTimeout(700);await shot('17endless')}
 if(want('upd')){await p.goto('http://127.0.0.1:8765/index.html?updtest=zz_fake307.json');await p.waitForTimeout(3200);await shot('18update-admin-force');
  await p.addInitScript(()=>{const s=JSON.parse(localStorage.getItem('vidakurtar_save_v3'));s.uid='someone1';localStorage.setItem('vidakurtar_save_v3',JSON.stringify(s))});
  await p.goto('http://127.0.0.1:8765/index.html?updtest=zz_fake307.json');await p.waitForTimeout(3200);await shot('19update-player-force')}
 res.push({lang,size,info,errs});await ctx.close()}
for(const size of ['phone','tablet'])for(const lang of ['tr','en'])await run(lang,size);
console.log(JSON.stringify(res,null,0));await b.close();
