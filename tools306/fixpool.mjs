import {chromium} from '/workspace/pw/node_modules/playwright-core/index.mjs';
import fs from 'fs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const p=await (await b.newContext()).newPage();
await p.route(u=>{const h=new URL(u).hostname;return h!=='127.0.0.1'},r=>r.abort());await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(2500);
const bad=JSON.parse(process.argv[2]);
const res=await p.evaluate((bad)=>{const P=window.HK_POOL,K=HK3;const r2=v=>Math.round(v*100)/100,r5=v=>Math.round(v*1e5)/1e5;
 const pack=lv=>{const L={plates:lv.L.plates.map(p=>{const o={x:r2(p.x),y:r2(p.y),a:r5(p.a),L:p.L,screws:p.screws.map(s=>({id:s.id,lx:r2(s.lx),color:s.color}))};if(p.W!==K.PW)o.W=p.W;if(p.sheet!=null)o.sheet=p.sheet;return o})};if(lv.L.sheetGap!=null)L.sheetGap=lv.L.sheetGap;
  return{D:lv.D,L,order:lv.order,inserts:(lv.inserts||[]).map(it=>({at:it.at,p:{x:r2(it.p.x),y:r2(it.p.y),a:r5(it.p.a),L:it.p.L,screws:it.p.screws.map(s=>({id:s.id,lx:r2(s.lx),color:s.color}))}}))}};
 const fill=o=>{const c=JSON.parse(JSON.stringify(o));c.L.plates.forEach(p=>{if(p.W==null)p.W=K.PW});(c.inserts||[]).forEach(q=>{if(q.p.W==null)q.p.W=K.PW});return c};
 const out={};for(const [kind,k,i] of bad){let seed=k*55555+i*31+3,got=null;for(let g=0;g<30&&!got;g++){seed+=7919;const D=kind==='e'?-k:(k<=10?k:1000+k);const lv=K.gen(D,seed);if(!lv)continue;const pk=pack(lv);if(K.verify(fill(pk)).ok)got=pk}
  out[kind+k+'#'+i]=got;if(got)P[kind][k][i]=got}
 return{out:Object.keys(out).map(k=>k+':'+!!out[k]),pool:P}},bad);
console.log(res.out);fs.writeFileSync('/workspace/vida-kurtar/www/levels-fallback.js',"// 3.0.6 pre-verified fallback levels (physics + 4-slot tube replay verified in Chrome V8). e=endless key min(n,30), m=macera key min(lv,80)\nwindow.HK_POOL="+JSON.stringify(res.pool)+";\n");
await b.close();
