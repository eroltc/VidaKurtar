import {chromium} from '/workspace/dchat-130-stage/node_modules/playwright-core/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
const mode=process.argv[2]||'shots';
const seed=mode==='align'?{best:14925,rescued:[...Array(17).keys()]}:{best:2350,rescued:[0,1,2,3,4],name:'Eroltc'};
const sizes=mode==='align'?[['align',1920,1080]]:[['16x9',1920,1080],['19.5x9',2340,1080],['20x9',2400,1080],['4x3',2048,1536],['21x9',2520,1080]];
const errs=[];
for(const [n,w,h] of sizes){
 const ctx=await b.newContext({viewport:{width:w/2,height:h/2},deviceScaleFactor:2});
 const p=await ctx.newPage();p.on('pageerror',e=>errs.push(n+' '+e.message));p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('404'))errs.push(n+' '+m.text())});
 await p.addInitScript(s=>localStorage.setItem('vidakurtar_save_v3',JSON.stringify(s)),seed);
 await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(1500);
 const st=await p.evaluate(async()=>{const v=document.querySelector('#bg');v.pause();v.currentTime=2.25;await new Promise(r=>setTimeout(r,700));return {rs:v.readyState,w:v.videoWidth,err:v.error&&v.error.code}});
 console.log(n,JSON.stringify(st));
 await p.screenshot({path:`/workspace/vida-kurtar/v21-${n}.png`});
 if(n==='20x9'){
  await p.click('#bSet');await p.waitForTimeout(600);await p.screenshot({path:'/workspace/vida-kurtar/v21-settings.png'});
  await p.click('label:has(#sMusic)');const mus=await p.evaluate(()=>JSON.parse(localStorage.getItem('vidakurtar_save_v3')).set.music);console.log('music after toggle',mus);
  await p.click('#pSet .close');await p.waitForTimeout(300);
  await p.click('#bPlay');await p.waitForTimeout(600);await p.screenshot({path:'/workspace/vida-kurtar/v21-play.png'});await p.click('#pPlay .close');
  await p.click('#bRank');await p.waitForTimeout(4000);await p.screenshot({path:'/workspace/vida-kurtar/v21-rank.png'});await p.click('#pRank .close');
  await p.click('#bGal');await p.waitForTimeout(600);await p.screenshot({path:'/workspace/vida-kurtar/v21-gallery.png'});await p.click('#pGal .close');
 }
 await ctx.close();
}
console.log('errors',errs);await b.close();
