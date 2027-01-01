import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/pw/node_modules/playwright-core/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await b.newContext({viewport:{width:412,height:915},deviceScaleFactor:2.625,isMobile:true,hasTouch:true});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));await mockFb(p,{});
await p.addInitScript(()=>localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid:'t1',name:'E',lv:20,level:20,set:{sound:false,music:false}})));
await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(1200);
await p.evaluate(()=>HKGame.start(16));await p.waitForFunction(()=>HKGame._dbg().board,null,{timeout:20000});await p.waitForTimeout(1600);
for(let i=0;i<3;i++){await p.evaluate(()=>{const D=HKGame._dbg();const ex=D.board.exposed();const s=ex.find(s=>!D.tube.includes(s.color));D.tap(s.id)});await p.waitForTimeout(900)}
// real touch tap on an exposed screw (input path)
const pt=await p.evaluate(()=>{const D=HKGame._dbg();const s=D.board.exposed()[0];const[x,y]=D.screwXY(D.board.plates[s.plate],s);const f=D.fit;return[x*f.s+f.ox,y*f.s+f.oy,s.id]});
await p.touchscreen.tap(pt[0],pt[1]);await p.waitForTimeout(250);await p.screenshot({path:'shots/v30-oyun-tup.png'});
const st=await p.evaluate(id=>{const D=HKGame._dbg();return{tube:D.tube,alive:D.board.screws[id].alive}},pt[2]);
console.log(JSON.stringify(st),errs);await b.close();
