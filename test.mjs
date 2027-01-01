import {chromium} from '/workspace/node_modules/playwright-core/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const p=await b.newPage({viewport:{width:400,height:860},deviceScaleFactor:2});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file:///workspace/vida-kurtar/www/index.html');await p.waitForTimeout(800);
await p.screenshot({path:'/workspace/vida-kurtar/shot-menu.png'});
const res={};
for(const lv of [1,5,12,25,40]){
 await p.evaluate(l=>__VK.startLevel(l),lv);await p.waitForTimeout(900);
 if(lv===12)await p.screenshot({path:'/workspace/vida-kurtar/shot-play.png'});
 let moves=0,waits=0;
 for(let i=0;i<400;i++){
  const r=await p.evaluate(()=>{const V=__VK,G=V.G;if(G.over)return 'over';
   const bs=G.plates.flatMap(p=>p.screws.filter(s=>s.state==='board'&&(p.state==='on'||p.state==='swing')&&!V.covered(s)));
   if(!bs.length)return 'wait';
   const boxC=G.boxes.filter(b=>b&&!b.leaving&&b.oy>-60&&b.slots.includes(null)).map(b=>b.ci);
   let s=bs.find(s=>boxC.includes(s.ci));if(!s){const free=[...Array(G.traySize).keys()].filter(i=>!G.tray[i]).length;if(free<=1)return 'wait';s=bs[0]}
   V.unscrew(s);return 'ok'});
  if(r==='over')break;if(r==='wait'&&++waits>25)break;if(r==='ok')moves++;
  if(lv===12&&moves===6)await p.screenshot({path:'/workspace/vida-kurtar/shot-play2.png'});
  await p.waitForTimeout(r==='wait'?400:120);
  if(r==='wait'){const st=await p.evaluate(()=>{const G=__VK.G;return G.done+'/'+G.total+' tray:'+G.tray.filter(Boolean).length+' over'+G.over});if(i%10==0)console.log('wait',lv,st)}
 }
 await p.waitForTimeout(1500);
 res[lv]=await p.evaluate(()=>{const G=__VK.G;return {done:G.done,total:G.total,plates:G.plates.length,colors:G.colorsUsed,win:!document.querySelector('#win').classList.contains('hidden'),lose:!document.querySelector('#lose').classList.contains('hidden')}});
 if(lv===5)await p.screenshot({path:'/workspace/vida-kurtar/shot-win.png'});
}
await p.evaluate(()=>{document.querySelector('#mGallery').click()});await p.waitForTimeout(500);await p.screenshot({path:'/workspace/vida-kurtar/shot-gallery.png'});
console.log(JSON.stringify(res),errs);await b.close();
