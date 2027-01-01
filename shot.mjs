import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/pw/node_modules/playwright-core/index.mjs';
const [lang,vw,vh,out,js]=[process.argv[2],+process.argv[3],+process.argv[4],process.argv[5],process.argv[6]||''];
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await b.newContext({viewport:{width:vw,height:vh},deviceScaleFactor:2,isMobile:vw<700,hasTouch:true});
await ctx.route(u=>new URL(u).hostname!=='127.0.0.1',r=>r.abort());
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await mockFb(p,{});
await p.addInitScript(([l])=>{window.HK_LIVE={base:'http://127.0.0.1:27310'};localStorage.setItem('hk_lang',l);localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid:'shotuid1',name:'Ayşe',lv:12,level:12,set:{sound:false,music:false,vib:false}}))},[lang]);
await p.goto('http://127.0.0.1:27309/index.html');await p.waitForTimeout(3500);
if(js){await p.evaluate(js);await p.waitForTimeout(2500)}
await p.screenshot({path:out});console.log('ERRS',errs);await b.close();
