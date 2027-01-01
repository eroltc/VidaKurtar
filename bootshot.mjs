import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/pw/node_modules/playwright-core/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await b.newContext({viewport:{width:412,height:915},deviceScaleFactor:2,isMobile:true,hasTouch:true});
const p=await ctx.newPage();await mockFb(p,{});
// block menu3_bg so we see the FALLBACK gradient cover (worst case, pre-art)
await p.route('**/menu3_bg.webp',r=>setTimeout(()=>r.abort(),1500));
await p.addInitScript(()=>localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid:'meuid',name:'Eroltc',lv:12,level:12,maxLv:12,set:{sound:false,music:false}})));
await p.goto('http://127.0.0.1:8765/index.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{const b=document.getElementById('boot');if(b)b.style.transition='none';}); // freeze
await p.screenshot({path:'shots/boot/cover-fallback.png'});
console.log('cover present:',await p.evaluate(()=>!!document.getElementById('boot')&&!document.getElementById('boot').classList.contains('gone')));
await b.close();
