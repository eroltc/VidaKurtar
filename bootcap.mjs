import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/pw/node_modules/playwright-core/index.mjs';
const tag=process.argv[2]||'after';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await b.newContext({viewport:{width:412,height:915},deviceScaleFactor:2,isMobile:true,hasTouch:true});
const p=await ctx.newPage();
await mockFb(p,{});
await p.addInitScript(()=>localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid:'meuid',name:'Eroltc',lv:12,level:12,maxLv:12,set:{sound:false,music:false,vib:true}})));
const cdp=await ctx.newCDPSession(p);
await cdp.send('Network.enable');
await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:600*1024/8,uploadThroughput:300*1024/8});
const start=Date.now();
p.goto('http://127.0.0.1:8765/index.html',{waitUntil:'commit'}).catch(()=>{});
const log=[];
for(let i=0;i<26;i++){
  const t=Date.now()-start;
  await p.screenshot({path:`shots/boot/${tag}-${String(i).padStart(2,'0')}-${t}ms.png`}).catch(()=>{});
  const st=await p.evaluate(()=>{const bt=document.getElementById('boot');return{boot:!!bt,gone:bt?bt.classList.contains('gone'):null,stageT:getComputedStyle(document.getElementById('stage')).transform.slice(0,24)}}).catch(()=>({}));
  log.push({i,t,...st});
  await new Promise(r=>setTimeout(r,70));
}
console.log(JSON.stringify(log.filter((x,i)=>i%2===0)));
await b.close();
