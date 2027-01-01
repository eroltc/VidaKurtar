const K=require('./www/phys3.js');global.window={};require('./www/levels-fallback.js');const POOL=window.HK_POOL;
const macD=lv=>lv<=10?K.advD(lv):1000+lv;const out={mac:{},end:{},pool:{ok:0,bad:0}};
const S=[11,4711,90210];
for(const lv of [1,3,5,8,10,11,15,20,25,26,35,45,50,51,60,70,80,95]){let ok=0,n=0,nul=0;for(const s of S){const L=K.gen(macD(lv),s*1000+lv);if(!L){nul++;continue}n++;const v=K.verify(L);if(v.ok)ok++;else console.log('MAC FAIL',lv,s,JSON.stringify(v))}out.mac[lv]=`${ok}/${n}${nul?' null'+nul:''}`;console.error('mac',lv,out.mac[lv])}
for(const e of [1,2,5,10,15,20,26,30,40,60]){let ok=0,n=0,nul=0;for(const s of S){const L=K.gen(-e,s*1000+e);if(!L){nul++;continue}n++;const v=K.verify(L);if(v.ok)ok++;else console.log('END FAIL',e,s,JSON.stringify(v))}out.end[e]=`${ok}/${n}${nul?' null'+nul:''}`;console.error('end',e,out.end[e])}
for(const k of ['e','m'])for(const key in POOL[k])for(const o0 of POOL[k][key]){const o=JSON.parse(JSON.stringify(o0));o.L.plates.forEach(p=>{if(p.W==null)p.W=K.PW});(o.inserts||[]).forEach(i=>{if(i.p.W==null)i.p.W=K.PW});const v=K.verify(o);v.ok?out.pool.ok++:(out.pool.bad++,console.log('POOL FAIL',k,key,JSON.stringify(v)))}
console.log(JSON.stringify(out));
