import {chromium} from '/workspace/pw/node_modules/playwright-core/index.mjs';
const [kind,a,bb]=process.argv.slice(2);const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const p=await (await b.newContext()).newPage();
await p.route(u=>{const h=new URL(u).hostname;return h!=='127.0.0.1'},r=>r.abort());await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(2000);
for(let n=+a;n<=+bb;n++){const r=await p.evaluate(([kind,n])=>{const K=HK3;const seed=kind==='e'?4711*131+n*17:n*1009+7;const D=kind==='e'?-n:(n<=10?n:1000+n);const t=performance.now();const lv=K.gen(D,seed,{until:Date.now()+60000});const ms=Math.round(performance.now()-t);if(!lv)return{n,ms,ok:false};const v=K.verify(lv);return{n,ms,ok:v.ok,why:v.why,screws:lv.order.length,tries:lv.tries}},[kind,n]);console.log(kind,JSON.stringify(r))}
await b.close();
