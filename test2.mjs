import {chromium} from '/workspace/node_modules/playwright-core/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage({viewport:{width:400,height:889},deviceScaleFactor:2});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file:///workspace/vida-kurtar/www/index.html');await p.waitForTimeout(1500);
await p.evaluate(()=>{localStorage.clear()});await p.reload();await p.waitForTimeout(1200);
await p.screenshot({path:'v11-menu.png'});
const sol=await p.evaluate(()=>{const o={};for(const n of [1,5,10,15,20,30,40]){const t=performance.now();const G=__VK.genLevel(n);o[n]={solved:G.solved,plates:G.plates.length,screws:G.total,colors:G.colorsUsed,ice:G.screws.filter(s=>s.ice).length,lock:G.screws.filter(s=>s.lock).length,time:G.timeLimit,moves:G.moveLimit,ms:Math.round(performance.now()-t)}}return o});
console.log(JSON.stringify(sol));
const res={};
for(const lv of [1,8,15,21,33]){
 await p.evaluate(l=>__VK.startLevel(l),lv);await p.waitForTimeout(900);
 if(lv===15)await p.screenshot({path:'v11-play.png'});
 let moves=0;
 for(let i=0;i<500;i++){
  const r=await p.evaluate(()=>{const V=__VK,G=V.G;if(G.over)return 'over';const st=G.L;
   // follow solver-like greedy: use DFS solve from current state is heavy; greedy w/ lookahead via solve on clone not available -> pick box-matching first
   const acc=G.screws.filter(s=>s.state==='board'&&V.accessible(G,st,s));if(!acc.length)return 'wait';
   const bc=st.boxes.filter(Boolean).map(b=>b.ci);
   let s=acc.find(s=>bc.includes(s.ci))||acc.sort((a,b)=>b.plate.z-a.plate.z)[0];V.tapScrew(s);return 'ok'});
  if(r==='over')break;moves++;
  if(lv===15&&moves===8)await p.screenshot({path:'v11-play2.png'});
  await p.waitForTimeout(110);
 }
 await p.waitForTimeout(1800);
 res[lv]=await p.evaluate(()=>{const G=__VK.G;return {done:G.done,total:G.total,win:!document.querySelector('#win').classList.contains('hidden'),lose:!document.querySelector('#lose').classList.contains('hidden'),msg:document.querySelector('#loseTitle').textContent}});
 if(res[lv].win&&!res.shot){res.shot=1;await p.waitForTimeout(1200);await p.screenshot({path:'v11-win.png'})}
 if(res[lv].lose&&!res.lshot){res.lshot=1;await p.screenshot({path:'v11-lose.png'})}
}
for(const s of ['levels','gallery','settings']){await p.evaluate(()=>__VK.menu());await p.evaluate(x=>document.querySelector({levels:'#mLevels',gallery:'#mGallery',settings:'#mSettings'}[x]).click(),s);await p.waitForTimeout(500);await p.screenshot({path:`v11-${s}.png`})}
console.log(JSON.stringify(res),errs.slice(0,5));await b.close();
