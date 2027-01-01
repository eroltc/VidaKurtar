const H=require('./www/phys3.js');
const out={adv:{ok:0,fail:[],ms:0},end:{ok:0,fail:[],ms:0}};
for(let lv=1;lv<=150;lv++){const t=Date.now();const L=H.generate(H.advD(lv),lv*1009+7);out.adv.ms=Math.max(out.adv.ms,Date.now()-t);if(L&&H.verify(L).ok)out.adv.ok++;else out.adv.fail.push(lv)}
for(let rs=1;rs<=3;rs++)for(let n=1;n<=25;n++){const t=Date.now();const seed=rs*131+n*17;const L=H.generate(H.endD(n),seed);out.end.ms=Math.max(out.end.ms,Date.now()-t);if(L&&H.verify(L).ok)out.end.ok++;else out.end.fail.push(rs+':'+n)}
console.log(JSON.stringify(out));
