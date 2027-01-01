import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/pw/node_modules/playwright-core/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
const ctx=await b.newContext({viewport:{width:873,height:393},deviceScaleFactor:2.75,isMobile:true,hasTouch:true});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await mockFb(p,{});
await p.addInitScript(()=>localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid:'t1',name:'Eroltc',lv:6,level:6,set:{sound:true,music:true,vib:false}})));
await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(1200);
const S=()=>p.evaluate(()=>({map:HKMap.isOpen(),game:HKGame.isOpen(),rank:HKRank.isOpen(),mode:HKGame.mode,track:__HK.track,pause:!document.querySelector('#gPause').classList.contains('hidden'),exitP:!document.querySelector('#pExit').classList.contains('hidden')}));
const log=async(t)=>console.log(t.padEnd(34),JSON.stringify(await S()));
await log('menu');
await p.tap('#bPlay');await p.waitForTimeout(900);await log('BAŞLA -> map');
await p.screenshot({path:'/workspace/vida-kurtar/v26-harita.png'});
const bb=await p.$eval('#mBack',e=>{const r=e.getBoundingClientRect();const el=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return [r.x,r.y,r.width,r.height,el&&el.closest('#mBack')?'top':'covered by '+(el&&el.id||el&&el.className)]});console.log('mBack rect',bb);
// drag the map a lot, back button must stay
await p.evaluate(()=>{const v=document.querySelector('#mview');v.dispatchEvent(new PointerEvent('pointerdown',{clientX:600,clientY:200,bubbles:true}));v.dispatchEvent(new PointerEvent('pointermove',{clientX:100,clientY:200,bubbles:true}));v.dispatchEvent(new PointerEvent('pointerup',{clientX:100,clientY:200,bubbles:true}))});await p.waitForTimeout(800);
console.log('mBack after drag',await p.$eval('#mBack',e=>{const r=e.getBoundingClientRect();return[r.x,r.y]}));
await p.tap('#mBack');await p.waitForTimeout(700);await log('map GERİ -> menu');
await p.tap('#bPlay');await p.waitForTimeout(800);await p.click('#mPlay');await p.waitForTimeout(1200);await log('map OYNA -> game');
await p.tap('#gPauseBtn');await p.waitForTimeout(600);await log('pause');
await p.screenshot({path:'/workspace/vida-kurtar/v26-pause.png'});
await p.evaluate(()=>HKGame.back());await p.waitForTimeout(400);await log('android back on pause -> resume');
await p.evaluate(()=>HKGame.back());await p.waitForTimeout(400);await log('android back in game -> pause');
await p.tap('#gpMenu');await p.waitForTimeout(900);await log('pause ANA MENÜ -> menu');
await p.tap('#bEndless');await p.waitForTimeout(1200);await log('SONSUZ -> endless game');
await p.tap('#gPauseBtn');await p.waitForTimeout(500);await p.tap('#gpMenu');await p.waitForTimeout(900);await log('endless pause ANA MENÜ');
await p.tap('#bRank');await p.waitForTimeout(800);await p.tap('#rkTabEnd');await p.waitForTimeout(500);await p.screenshot({path:'/workspace/vida-kurtar/v26-siralama-sonsuz.png'});await log('rank (Sonsuz tab)');
await p.tap('#rkBack');await p.waitForTimeout(700);await log('rank GERİ -> menu');
await p.tap('#bSet');await p.waitForTimeout(400);console.log('settings open',await p.$eval('#pSet',e=>!e.classList.contains('hidden')));await p.click('#pSet .close');await p.waitForTimeout(300);console.log('settings closed',await p.$eval('#pSet',e=>e.classList.contains('hidden')));
await p.tap('#bGal');await p.waitForTimeout(400);await p.click('#pGal .close');await p.waitForTimeout(300);console.log('gallery closed',await p.$eval('#pGal',e=>e.classList.contains('hidden')));
// map back via android handler path
await p.tap('#bPlay');await p.waitForTimeout(800);await p.evaluate(()=>HKMap.close());await p.waitForTimeout(600);await log('android back on map -> menu');
// win -> HARİTA , lose -> HARİTA
await p.evaluate(()=>HKGame.start(1));await p.waitForTimeout(800);
await p.evaluate(async()=>{const D=HKGame._dbg();const sl=m=>new Promise(r=>setTimeout(r,m));for(const id of D.L.plan){const s=D.screws[id];let g=0;while(D.covered(s)&&g++<20)await sl(100);D.tap(s);await sl(500)}});
await p.waitForTimeout(3500);await p.tap('#gwMap');await p.waitForTimeout(900);await log('win HARİTA -> map');
await p.evaluate(()=>HKMap.close());await p.waitForTimeout(500);
console.log('errors',errs);await b.close();
