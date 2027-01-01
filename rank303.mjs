import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/pw/node_modules/playwright-core/index.mjs';
const names=['Agi','Yılmaz','levo','levoli','Fatma','hayat','ulu','Yaman','Mehmet','Zeynep','KaraKartal','Ali','Ayşe','Burak','Ceren','Deniz','Emre','Furkan Yıldızoğlu','Gül','Hakan'];
const sc=[97353,72728,64935,36310,26760,20856,20250,19089,15000,12000,9800,8700,7000,5100,4300,3000,2500,1200,900,300];
const lv=[18,7,9,4,7,9,16,4,12,3,22,5,6,2,8,1,9,3,2,1];
const fake={};names.forEach((n,i)=>{fake['u'+i]={name:n,hk:{lv:lv[i],sc:sc[i],wk:i%3?'__WK__':'2020-W01',ws:Math.round(sc[i]/7),wl:lv[i],eb:i%2?lv[i]+3:0,el:i%2?lv[i]+3:0}}});
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const errs=[];
async function run(tag,vp,dpr,me){
 const ctx=await b.newContext({viewport:vp,deviceScaleFactor:dpr,isMobile:true,hasTouch:true});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(tag+': '+e.message));
 await mockFb(p,fake);await p.addInitScript(me=>localStorage.setItem('vidakurtar_save_v3',JSON.stringify(Object.assign({uid:'meuid',name:'Eroltc',lv:11,level:11,maxLv:11,set:{sound:false,music:false}},me))),me);
 await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(1500);
 await p.evaluate(()=>document.querySelector('#bRank').click());await p.waitForTimeout(1600);
 await p.screenshot({path:`shots/v303-siralama${tag}.png`});
 const r={tag};r.open=await p.evaluate(()=>HKRank.isOpen());
 r.rows=await p.evaluate(()=>document.querySelectorAll('.rk3row').length);
 r.first=await p.evaluate(()=>[...document.querySelectorAll('.rk3row')].slice(0,3).map(e=>e.innerText.replace(/\n/g,' | ')));
 r.my=await p.evaluate(()=>[document.querySelector('#rkMyRank').textContent,document.querySelector('#rkMyName').textContent,document.querySelector('#rkMyScore').textContent]);
 // scroll
 await p.evaluate(()=>{document.querySelector('#rkList').scrollTop=99999});await p.waitForTimeout(400);r.scroll=await p.evaluate(()=>document.querySelector('#rkList').scrollTop);
 await p.screenshot({path:`shots/v303-siralama${tag}-scroll.png`});
 // touch-drag scroll back up
 const bb=await p.evaluate(()=>{const e=document.querySelector('#rkList').getBoundingClientRect();return[e.x+e.width/2,e.y+e.height/2]});
 await p.mouse.move(bb[0],bb[1]);await p.mouse.wheel(0,-3000);await p.waitForTimeout(500);r.scrollAfterWheel=await p.evaluate(()=>document.querySelector('#rkList').scrollTop);
 // weekly tab (real click on the element)
 await p.click('#rkTabWeek');await p.waitForTimeout(900);r.weekOn=await p.evaluate(()=>document.querySelector('#rkTabWeek').classList.contains('on'));
 r.week=await p.evaluate(()=>[...document.querySelectorAll('.rk3row')].slice(0,3).map(e=>e.innerText.replace(/\n/g,' | ')));r.weekRows=await p.evaluate(()=>document.querySelectorAll('.rk3row').length);
 r.weekMy=await p.evaluate(()=>[document.querySelector('#rkMyRank').textContent,document.querySelector('#rkMyScore').textContent]);
 await p.screenshot({path:`shots/v303-siralama${tag}-haftalik.png`});
 await p.click('#rkTabAll');await p.waitForTimeout(600);r.allOn=await p.evaluate(()=>document.querySelector('#rkTabAll').classList.contains('on'));
 // back via bomb
 const bx=await p.evaluate(()=>{const e=document.querySelector('#rkBack').getBoundingClientRect();return[e.x+e.width/2,e.y+e.height*.62]});
 await p.mouse.click(bx[0],bx[1]);await p.waitForTimeout(900);r.closedByBomb=!(await p.evaluate(()=>HKRank.isOpen()));
 console.log(JSON.stringify(r));await ctx.close()}
await run('',{width:412,height:915},2.625,{screws:150429,wscrews:20000,endLv:14});
await run('-169',{width:360,height:640},2,{screws:150429,wscrews:20000,endLv:14});
await run('-rank13',{width:412,height:915},2.625,{screws:5000,wscrews:100,endLv:0});
console.log('errs',errs);await b.close();
