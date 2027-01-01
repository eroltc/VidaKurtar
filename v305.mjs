import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/pw/node_modules/playwright-core/index.mjs';
const fake={};['Agi','Yılmaz','levo'].forEach((n,i)=>{fake['u'+i]={name:n,hk:{lv:9-i,sc:900-i*100,wk:'__WK__',ws:100,wl:3,eb:5,el:5}}});
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const errs=[];
async function run(tag,vp,dpr){
 const ctx=await b.newContext({viewport:vp,deviceScaleFactor:dpr,isMobile:true,hasTouch:true});
 const p=await ctx.newPage();p.on('pageerror',e=>errs.push(tag+': '+e.message));
 await mockFb(p,fake);
 await p.addInitScript(()=>localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid:'meuid',name:'Eroltc',lv:12,level:12,maxLv:12,set:{sound:true,music:true,vib:true}})));
 await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(1400);
 const out={tag};
 // ---- SETTINGS ----
 await p.evaluate(()=>document.querySelector('#bSet').click());await p.waitForTimeout(500);
 await p.screenshot({path:`shots/v305-ayarlar${tag}.png`});
 out.setOpen=await p.evaluate(()=>!document.querySelector('#pSet').classList.contains('hidden'));
 out.ver=await p.evaluate(()=>document.querySelector('#verTxt').textContent);
 // toggle sound off, vib off, then reopen to verify persisted
 await p.click('#pSet label:nth-of-type(2)');await p.waitForTimeout(150);
 await p.click('#pSet label:nth-of-type(3)');await p.waitForTimeout(150);
 out.afterToggle=await p.evaluate(()=>({sound:__HK.save.set.sound,vib:__HK.save.set.vib}));
 await p.evaluate(()=>document.querySelector('#pSet .close').click());await p.waitForTimeout(300);
 out.setClosed=await p.evaluate(()=>document.querySelector('#pSet').classList.contains('hidden'));
 // reopen, check checkbox states reflect persisted
 await p.evaluate(()=>document.querySelector('#bSet').click());await p.waitForTimeout(300);
 out.reopenStates=await p.evaluate(()=>({m:sMusic.checked,s:sSound.checked,v:sVib.checked}));
 await p.evaluate(()=>document.querySelector('#pSet .close').click());await p.waitForTimeout(200);
 // ---- MAP ----
 await p.evaluate(()=>document.querySelector('#bPlay').click());await p.waitForTimeout(1200);
 await p.screenshot({path:`shots/v305-harita${tag}.png`});
 out.mapOpen=await p.evaluate(()=>HKMap.isOpen());
 out.mLv=await p.evaluate(()=>document.querySelector('#mLv').textContent);
 // overlap check: GERİ vs Lv badge
 out.overlap=await p.evaluate(()=>{const a=document.querySelector('#mBack').getBoundingClientRect(),c=document.querySelector('.mhead').getBoundingClientRect();return a.right>c.left;});
 out.pinImg=await p.evaluate(()=>{const i=document.querySelector('.mring img');return i?{w:i.naturalWidth,h:i.naturalHeight,vis:i.getBoundingClientRect().width>0}:null;});
 // back
 await p.evaluate(()=>document.querySelector('#mBack').click());await p.waitForTimeout(600);
 out.mapClosed=!(await p.evaluate(()=>HKMap.isOpen()));
 // ---- PAUSE ---- start a game then pause
 await p.evaluate(()=>HKGame.start(3));await p.waitForTimeout(2500);
 await p.evaluate(()=>{const b=document.querySelector('#gPauseBtn');if(b)b.click();});await p.waitForTimeout(600);
 out.pauseOpen=await p.evaluate(()=>!document.querySelector('#gPause').classList.contains('hidden'));
 out.musText=await p.evaluate(()=>document.querySelector('#gpMusic span').textContent);
 await p.screenshot({path:`shots/v305-pause${tag}.png`});
 // click music toggle, check text flips
 await p.evaluate(()=>document.querySelector('#gpMusic').click());await p.waitForTimeout(300);
 out.musAfter=await p.evaluate(()=>document.querySelector('#gpMusic span').textContent);
 // resume works
 await p.evaluate(()=>document.querySelector('#gpResume').click());await p.waitForTimeout(400);
 out.resumed=await p.evaluate(()=>document.querySelector('#gPause').classList.contains('hidden'));
 console.log(JSON.stringify(out));
 await ctx.close();
}
await run('',{width:412,height:915},2.625);
await run('-169',{width:360,height:640},2);
console.log('ERRS',JSON.stringify(errs));
await b.close();
