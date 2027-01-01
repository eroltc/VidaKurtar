import {chromium} from '/workspace/node_modules/playwright-core/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const p=await b.newPage({viewport:{width:400,height:820},deviceScaleFactor:2});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/lb-config.js',r=>r.fulfill({body:"window.VK_LB={provider:'none'}",contentType:'text/javascript'}));
await p.goto('file:///workspace/vida-kurtar/www/index.html');await p.evaluate(()=>localStorage.setItem('vidakurtar_save_v3',JSON.stringify({name:'Erol',best:6576})));await p.reload();await p.waitForTimeout(800);
await p.evaluate(()=>{__VK.startGame();__VK.G.cleared=36});await p.waitForTimeout(1200);
for(let i=0;i<12;i++){await p.evaluate(()=>{const V=__VK,G=V.G,st=G.L;const bc=st.boxes.filter(Boolean).map(b=>b.ci);const acc=G.screws.filter(s=>s.state==='board'&&V.accessible(G,st,s));const s=acc.find(s=>bc.includes(s.ci))||acc[0];if(s)V.tapScrew(s)});await p.waitForTimeout(250)}
await p.waitForTimeout(800);await p.screenshot({path:'v150-board.png'});console.log(errs);await b.close();
