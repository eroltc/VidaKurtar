import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/pw/node_modules/playwright-core/index.mjs';
const seed=+process.argv[2]||1,TAPS=+process.argv[3]||320,shotA=process.argv[4]||'',shotB=process.argv[5]||'';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const p=await (await b.newContext({viewport:{width:873,height:393},deviceScaleFactor:1.5})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));await mockFb(p,{});
await p.addInitScript(s=>{let x=s*2654435761>>>0||1;Math.random=()=>{x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;x>>>=0;return x/4294967296};
 localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid:'t1',name:'Eroltc',lv:6,level:6,set:{sound:false,music:false}}))},seed);
await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(+(process.env.WAIT0||900));await p.evaluate(td=>window.__TD=td,+(process.env.TD||420));
const t0=Date.now();await p.click('#bEndless');await p.waitForTimeout(4500);
const measure=`(()=>{const D=HKGame._dbg();const f=D.fit,dp=D.dpr;const data=D.cv.map(c=>c.getContext('2d').getImageData(0,0,c.width,c.height));
 let vis=0,n=0;const B=D.BRD,S=D.CLIPS,T=D.TZ;for(let y=B.y0+3;y<=B.y1-3;y+=10)for(let x=B.x0+3;x<=B.x1-3;x+=10){if((x>S.x0-2&&x<S.x1+2&&y<S.y1+3)||(x>T.x0&&x<T.x1&&y>T.y0))continue;const px=Math.round((x*f.s+f.ox)*dp),py=Math.round((y*f.s+f.oy)*dp);
  let a=0;for(const d of data){if(px<0||py<0||px>=d.width||py>=d.height)continue;a=Math.max(a,d.data[(py*d.width+px)*4+3])}n++;if(a<200)vis++}return vis/n})()`;
const first=await p.evaluate(measure);
if(shotA)await p.screenshot({path:shotA});
const FR=process.env.FRAMES;if(FR)await p.exposeFunction('__frames',async i=>{await p.screenshot({path:FR+'_'+seed+'_'+(i+1)+'.png'})});
const r=await p.evaluate(async([TAPS,measure])=>{const D=HKGame._dbg();const sl=m=>new Promise(r=>setTimeout(r,m));let taps=0,maxVis=0,sumVis=0,nm=0,overs=0,orderViol=0,live=[];
 const meas=()=>eval(measure);
 for(let i=0;i<TAPS;i++){if(D.over){overs++;break}
  const ex=D.screws.filter(s=>D.alive.has(s.id)&&D.plates[s.plate].state!=='drop'&&!D.covered(s));if(!ex.length){await sl(200);continue}
  const top=D.tube[D.tube.length-1];const cnt={};ex.forEach(s=>cnt[s.color]=(cnt[s.color]||0)+1);
  let s=top&&ex.find(s=>s.color===top);
  if(!s&&D.tube.length<3)s=ex.find(s=>cnt[s.color]>=2);
  if(!s&&D.tube.length<4)s=ex.find(s=>cnt[s.color]>=2)||ex[Math.floor(Math.random()*ex.length)];
  if(!s){s=ex[0]}
  D.tap(s);taps++;await sl(+(window.__TD||420));
  const v=meas();maxVis=Math.max(maxVis,v);sumVis+=v;nm++;
  // render-order invariant: S max layer < mid min layer <= mid max < A min layer
  if(i%10===0)live.push(D.plates.filter(q=>q.state==='fixed'||q.state==='hang').length+'/'+Math.round(v*100));if(window.__frames&&i%40===39){await window.__frames(i)}}
 return {taps,maxVis,avgVis:sumVis/nm,overs,stats:D.stats,vida:D.E.vida,score:document.querySelector('#gLv').textContent,live,tube:D.tube.slice()}},[TAPS,measure]);
await p.waitForTimeout(800);if(shotB)await p.screenshot({path:shotB});
console.log(JSON.stringify({seed,firstVis:first,...r,secs:Math.round((Date.now()-t0)/1000)}),errs.slice(0,3));await b.close();
