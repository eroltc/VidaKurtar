import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/dchat-130-stage/node_modules/playwright-core/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const lv=+(process.argv[2]||2);
const ctx=await b.newContext({viewport:{width:1200,height:540},deviceScaleFactor:2});const p=await ctx.newPage();
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log(m.text())});
await mockFb(p,{});
await p.addInitScript(l=>localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid:'t1',name:'Eroltc',lv:l})),lv);
await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(600);
await p.evaluate(l=>HKGame.start(l),lv);await p.waitForTimeout(800);
const shot=async n=>{await p.screenshot({path:`/workspace/vida-kurtar/${n}.png`});console.log('shot',n)};
// play the plan; take shots at interesting moments
const D='HKGame._dbg()';
let i=0,shotRoll=false,shotHang=false,shotClear=false;
const plan=await p.evaluate(()=>HKGame._dbg().L.plan);
for(const id of plan){
  await p.waitForFunction(id=>{const D=HKGame._dbg();return !D.covered(D.screws[id])},id,{timeout:8000}).catch(()=>console.log('still covered',id));
  const info=await p.evaluate(id=>{const D=HKGame._dbg();const s=D.screws[id];const w=D.screwWorld(s);D.tap(s);return {x:w[0],tube:D.tube.slice(),vt:D.vt.length}},id);i++;
  if(!shotRoll&&i>=3&&(info.x<950||info.x>1350)){await p.waitForTimeout(720);await shot('shot_roll_flow');shotRoll=true;await p.waitForTimeout(900);continue}
  const st=await p.evaluate(()=>{const D=HKGame._dbg();return{hang:D.plates.filter(p=>p.state==='hang'&&p.pivot&&p.pivot.d>5).length,vt:D.vt.length,tube:D.tube.length}});
  if(!shotHang&&i>=6&&st.hang>=1&&st.tube>=2){await p.waitForTimeout(1100);await shot('v22-hanging');shotHang=true;continue}
  if(!shotClear&&i>=4&&info.tube.length===0||(!shotClear&&info.tube.length<info.vt)){ // a clear just happened logically
    if(!shotClear){await p.waitForFunction(()=>HKGame._dbg().flights.length===0,null,{timeout:6000}).catch(()=>{});await p.waitForTimeout(150);await shot('v22-clear');shotClear=true;continue}}
  await p.waitForTimeout(260);
}
await p.waitForTimeout(3000);await shot('v22-win');
const sv=await p.evaluate(()=>JSON.parse(localStorage.getItem('vidakurtar_save_v3')));console.log('save lv',sv.lv,'screws',sv.screws,'rescued',sv.rescued&&sv.rescued.length);
await b.close();
