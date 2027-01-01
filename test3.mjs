import {chromium} from '/workspace/node_modules/playwright-core/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const p=await b.newPage({viewport:{width:400,height:889},deviceScaleFactor:2});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
// mock REST leaderboard
const db=[{name:'Kaplan34',score:15200,uid:'x1'},{name:'Mavi',score:9100,uid:'x2'},{name:'Zeynep',score:4300,uid:'x3'}];
await p.route('https://mock.lb/**',async r=>{const u=new URL(r.request().url());if(u.pathname==='/top')return r.fulfill({body:JSON.stringify(db.slice().sort((a,b)=>b.score-a.score)),contentType:'application/json'});const j=JSON.parse(r.request().postData());const e=db.find(x=>x.uid===j.uid);if(e){e.score=Math.max(e.score,j.score);e.name=j.name}else db.push({name:j.name,score:j.score,uid:j.uid});r.fulfill({body:'ok'})});
await p.route('**/lb-config.js',r=>r.fulfill({body:"window.VK_LB={provider:'rest',url:'https://mock.lb'}",contentType:'text/javascript'}));
await p.goto('file:///workspace/vida-kurtar/www/index.html');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);
await p.screenshot({path:'v12-name.png'});
await p.fill('#nameIn','Erol');await p.click('#nameOk',{force:true});await p.waitForTimeout(1000);
await p.screenshot({path:'v12-menu.png'});
await p.evaluate(()=>__VK.startGame());await p.waitForTimeout(800);
let shot=0;
for(let i=0;i<1500;i++){const r=await p.evaluate((i)=>{const V=__VK,G=V.G;if(!G||G.over)return 'over';const st=G.L;const acc=G.screws.filter(s=>s.state==='board'&&V.accessible(G,st,s));if(!acc.length)return 'wait';const bc=st.boxes.filter(Boolean).map(b=>b.ci);let s=(i<80?acc.find(s=>bc.includes(s.ci)):acc.find(s=>!bc.includes(s.ci)))||acc.sort((a,b)=>b.plate.z-a.plate.z)[0];V.tapScrew(s);return 'ok'},i);
 if(r==='over')break;if(i===40)await p.screenshot({path:'v12-play.png'});await p.waitForTimeout(r==='wait'?300:450)}
await p.waitForTimeout(2500);await p.screenshot({path:'v12-over.png'});
const info=await p.evaluate(()=>({sv:localStorage.getItem('vidakurtar_save_v3').slice(0,400),wall:(performance.now()-__VK.G.wall)/1000,score:__VK.G.score,t:Math.round(__VK.G.t),plates:__VK.G.plates.length,cleared:__VK.G.cleared}));
await p.evaluate(()=>{__VK.menu()});await p.waitForTimeout(500);await p.screenshot({path:'v12-menu2.png'});
await p.click('#mLevels',{force:true});await p.waitForTimeout(1500);await p.screenshot({path:'v12-rank.png'});
const rank=await p.textContent('#myRank');
await p.click('#mGallery').catch(()=>{});
console.log(JSON.stringify(info),rank,JSON.stringify(db),errs.slice(0,5));await b.close();
