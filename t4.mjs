import {chromium} from '/workspace/node_modules/playwright-core/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const p=await b.newPage({viewport:{width:400,height:889}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file:///workspace/vida-kurtar/www/index.html');await p.evaluate(()=>{localStorage.setItem('vidakurtar_save_v3',JSON.stringify({name:'Erol'}))});await p.reload();await p.waitForTimeout(800);
await p.evaluate(()=>__VK.startGame());await p.waitForTimeout(600);
for(let k=0;k<12;k++){const r=await p.evaluate(()=>{const V=__VK,G=V.G,st=G.L;const bc=st.boxes.filter(Boolean).map(b=>b.ci);const acc=G.screws.filter(s=>s.state==='board'&&V.accessible(G,st,s)&&!bc.includes(s.ci));if(acc[0])V.tapScrew(acc[0]);return JSON.stringify({acc:acc.length,tray:st.tray,lost:st.lost,over:G.over,boxes:st.boxes})});console.log(r);await p.waitForTimeout(300)}
await p.waitForTimeout(1500);console.log(await p.evaluate(()=>!document.querySelector('#lose').classList.contains('hidden')));await b.close();
