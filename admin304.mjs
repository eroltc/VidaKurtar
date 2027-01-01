import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/pw/node_modules/playwright-core/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const errs=[];
async function mk(uid,name){const ctx=await b.newContext({viewport:{width:412,height:915},deviceScaleFactor:2,isMobile:true,hasTouch:true});const p=await ctx.newPage();
 p.on('pageerror',e=>errs.push(name+': '+e.message));await mockFb(p,{});
 await p.addInitScript(([uid,name])=>{window.HK_LIVE={base:'http://127.0.0.1:8096'};localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid,name,lv:5,level:5,set:{sound:false,music:false}}))},[uid,name]);
 await p.goto('http://127.0.0.1:8765/index.html');return {ctx,p}}
// Admin opens first so it binds the admin uid
const A=await mk('adminuid','Eroltc');await A.p.waitForTimeout(1500);
const adminFlag=await A.p.evaluate(()=>HKLive.isAdmin());
// Normal client
const N=await mk('bob123','Bob');await N.p.waitForTimeout(1500);
const normFlag=await N.p.evaluate(()=>HKLive.isAdmin());
// put normal client into a game screen then beat
await N.p.evaluate(()=>HKGame&&HKGame.startEndless());await N.p.waitForTimeout(1500);await N.p.evaluate(()=>HKLive.beat());await N.p.waitForTimeout(500);
await A.p.evaluate(()=>HKLive.beat());await A.p.waitForTimeout(800);
// Admin taps the lion -> panel opens
await A.p.click('#bLion',{force:true});await A.p.waitForTimeout(1200);
const panelOpen=await A.p.evaluate(()=>!document.querySelector('#hkAdmin').classList.contains('hidden'));
const online=await A.p.evaluate(()=>[...document.querySelectorAll('#hkOnline .hk-row')].map(r=>r.querySelector('.hk-col b').textContent+' / '+r.querySelector('.hk-col small').textContent));
await A.p.screenshot({path:'shots/v304-admin-panel.png'});
// Admin messages Bob
console.log('DBG adminFlag',adminFlag,'normFlag',normFlag,'panelOpen',panelOpen,'online',online);console.log('DBG bobDk',await N.p.evaluate(()=>localStorage.getItem('hk_dk')?'yes':'no'),'bobBeat',await N.p.evaluate(async()=>{const r=await fetch('http://127.0.0.1:8096/admin/online',{method:'POST'});return r.status}));await A.p.waitForFunction(()=>[...document.querySelectorAll('#hkOnline .hk-mini')].some(x=>x.dataset.name==='Bob'),null,{timeout:15000});await A.p.evaluate(()=>{const b=[...document.querySelectorAll('#hkOnline .hk-mini')].find(x=>x.dataset.name==='Bob');b&&b.click()});await A.p.waitForTimeout(300);
await A.p.fill('#hkMsgInput','Tebrikler Bob, çok iyisin! 🎉');await A.p.click('#hkMsgSend');await A.p.waitForTimeout(600);
// Bob beats -> receives popup
await N.p.evaluate(()=>HKLive.beat());await N.p.waitForTimeout(900);
const bobGot=await N.p.evaluate(()=>({shown:!document.querySelector('#hkMsg').classList.contains('hidden'),text:document.querySelector('#hkMsgText').textContent,from:document.querySelector('#hkMsgFrom').textContent}));
// go to menu for a cleaner message screenshot
await N.p.screenshot({path:'shots/v304-admin-mesaj.png'});
// Announcement
await A.p.evaluate(()=>{document.querySelector('#hkAnnText').value='Hafta sonu bonusu: tüm seviyeler 2x puan! 🎉';document.querySelector('#hkAnnMin').value='15'});
await A.p.click('#hkAnnPost');await A.p.waitForTimeout(600);
await N.p.evaluate(()=>HKLive.beat());await N.p.waitForTimeout(1200);
const marq=await N.p.evaluate(()=>{const m=document.querySelector('#hkMarquee');return{on:!!m&&m.classList.contains('on'),text:m&&m.querySelector('.hk-mq-tx').textContent}});
// dismiss Bob's popup so the marquee is visible in the shot
await N.p.evaluate(()=>{const o=document.querySelector('#hkMsgOk');o&&o.click()});await N.p.waitForTimeout(400);
await N.p.screenshot({path:'shots/v304-duyuru.png'});
// Non-admin lion tap does nothing
const nOpenBefore=await N.p.evaluate(()=>document.querySelector('#hkAdmin')&&!document.querySelector('#hkAdmin').classList.contains('hidden'));
await N.p.evaluate(()=>{if(window.HKGame&&HKGame.isOpen())HKGame.back&&HKGame.back()});await N.p.waitForTimeout(500);
await N.p.evaluate(()=>{const l=document.querySelector('#bLion');l&&l.click()});await N.p.waitForTimeout(600);
const nOpenAfter=await N.p.evaluate(()=>document.querySelector('#hkAdmin')&&!document.querySelector('#hkAdmin').classList.contains('hidden'));
// Non-admin direct admin API call rejected
const apiReject=await N.p.evaluate(async()=>{const r=await fetch('http://127.0.0.1:8096/admin/online',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({uid:'bob123',dk:localStorage.getItem('hk_dk')})});return r.status});
// Rename to Eroltc rejected
const renameReject=await N.p.evaluate(async()=>await HKLive.nameAllowed('Eroltc'));
// clear announcement
await A.p.click('#hkAnnClear');await A.p.waitForTimeout(500);await N.p.evaluate(()=>HKLive.beat());await N.p.waitForTimeout(800);
const marqAfter=await N.p.evaluate(()=>document.querySelector('#hkMarquee')&&document.querySelector('#hkMarquee').classList.contains('on'));
console.log(JSON.stringify({adminFlag,normFlag,panelOpen,online,bobGot,marq,nOpenBefore,nOpenAfter,apiReject,renameAllowed:renameReject,marqAfter},null,0));
console.log('errs',errs);await b.close();
