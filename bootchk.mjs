import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/pw/node_modules/playwright-core/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await b.newContext({viewport:{width:412,height:915},deviceScaleFactor:2,isMobile:true,hasTouch:true});
const p=await ctx.newPage();await mockFb(p,{});
await p.addInitScript(()=>localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid:'meuid',name:'Eroltc',lv:12,level:12,maxLv:12,set:{sound:false,music:false,vib:true}})));
await p.goto('http://127.0.0.1:8765/index.html',{waitUntil:'domcontentloaded'});
const r=await p.evaluate(()=>{const b=document.getElementById('boot');const cs=getComputedStyle(b);const rc=b.getBoundingClientRect();
 return{rect:[rc.x,rc.y,rc.width,rc.height],z:cs.zIndex,pos:cs.position,bg:cs.backgroundImage.slice(0,60),vw:innerWidth,vh:innerHeight};});
console.log(JSON.stringify(r));
await p.waitForTimeout(2500); // let it reveal
const gone=await p.evaluate(()=>!document.getElementById('boot'));
console.log('boot removed after 2.5s:',gone);
await p.screenshot({path:'shots/boot/final-menu.png'});
await b.close();
