import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/dchat-130-stage/node_modules/playwright-core/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
for(const [W,H,n] of [[1200,540,'20x9'],[1170,540,'19.5x9'],[960,540,'16x9']]){
 const p=await (await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:2})).newPage();
 p.on('pageerror',e=>console.log('ERR',e.message));await mockFb(p,{});
 await p.addInitScript(()=>localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid:'t1',name:'Eroltc',lv:7,rescued:Array(10).fill(0).map((_,i)=>'x'+i)})));
 await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(3500);
 const r=await p.evaluate(()=>{const q=s=>document.querySelector(s).getBoundingClientRect();return{play:q('#bPlay'),rekor:q('#rekor'),mus:q('#bMusic'),vh:innerHeight,edge:getComputedStyle(document.querySelector('.edgefill')).display}});
 console.log(n,JSON.stringify({playBottom:Math.round(r.play.bottom),rekorBottom:Math.round(r.rekor.bottom),vh:r.vh,edge:r.edge,mus:[Math.round(r.mus.left),Math.round(r.mus.top),Math.round(r.mus.width)]}));
 await p.screenshot({path:`/workspace/vida-kurtar/v24-menu-${n}.png`});await p.close()}
await b.close();
