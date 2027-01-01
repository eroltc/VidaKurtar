// builds verified fallback levels: node pool.js <kind e|m> <from> <to> <count-per-key> <out.json>
const K=require('/workspace/vida-kurtar/www/phys3.js');
const [kind,a,b,cnt,out]=process.argv.slice(2);const res={};
const r2=v=>Math.round(v*100)/100,r5=v=>Math.round(v*1e5)/1e5;
function pack(lv){const L={sheetGap:lv.L.sheetGap,plates:lv.L.plates.map(p=>{const o={x:r2(p.x),y:r2(p.y),a:r5(p.a),L:p.L,screws:p.screws.map(s=>({id:s.id,lx:r2(s.lx),color:s.color}))};if(p.W!==K.PW)o.W=p.W;if(p.sheet!=null)o.sheet=p.sheet;return o})};
 if(L.sheetGap==null)delete L.sheetGap;
 const ins=(lv.inserts||[]).map(it=>({at:it.at,p:{x:r2(it.p.x),y:r2(it.p.y),a:r5(it.p.a),L:it.p.L,screws:it.p.screws.map(s=>({id:s.id,lx:r2(s.lx),color:s.color}))}}));
 return{D:lv.D,L,order:lv.order,inserts:ins}}
function fill(L){L.plates.forEach(p=>{if(p.W==null)p.W=K.PW});return L}
for(let k=+a;k<=+b;k++){res[k]=[];let seed=k*7777+(kind==='e'?1:5),guard=0;
 while(res[k].length<+cnt&&guard++<40){seed+=104729;const D=kind==='e'?-k:(k<=10?k:1000+k);let lv=null;try{lv=K.gen(D,seed)}catch(e){}if(!lv)continue;
  const pk=pack(lv);const chk=JSON.parse(JSON.stringify(pk));fill(chk.L);chk.inserts.forEach(i=>{if(i.p.W==null)i.p.W=K.PW});
  const v=K.verify(chk);if(!v.ok){console.error('rounded verify fail',kind,k,v.why);continue}res[k].push(pk)}
 console.error(kind,k,res[k].length)}
require('fs').writeFileSync(out,JSON.stringify(res));
