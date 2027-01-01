import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/pw/node_modules/playwright-core/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await b.newContext({viewport:{width:412,height:915},deviceScaleFactor:1,isMobile:true,hasTouch:true});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));await mockFb(p,{});
await p.addInitScript(()=>{if(!localStorage.getItem('vidakurtar_save_v3'))localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid:'t1',name:'E',lv:1,level:1,set:{sound:false,music:false}}))});
const W=ms=>p.waitForTimeout(ms);const click=async q=>{await p.evaluate(q=>document.querySelector(q).click(),q);await W(500)};
const lvTxt=()=>p.evaluate(()=>document.querySelector('#gLv').textContent);
const sv=()=>p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('vidakurtar_save_v3'));return{endCur:s.endCur,endLv:s.endLv,lv:s.lv,badgeE:document.querySelector('#endBest').textContent,badgeA:document.querySelector('#rekor').textContent}});
const ready=async()=>{await p.waitForFunction(()=>HKGame.isOpen()&&HKGame._dbg().board&&!HKGame._dbg().board.moving(),null,{timeout:20000});await W(800)};
async function solve(){const order=await p.evaluate(()=>HKGame._dbg().lvl.order);
 for(const id of order){await p.evaluate(id=>HKGame._dbg().tap(id),id);for(let k=0;k<40;k++){await W(100);if(!await p.evaluate(()=>HKGame._dbg().board.moving())&&k>2)break}}
 await p.waitForFunction(()=>document.querySelector('#gWin').className.includes('ui'),null,{timeout:20000})}
async function lose(){for(let k=0;k<40;k++){const o=await p.evaluate(()=>{const D=HKGame._dbg();if(D.over)return 1;const top=D.tube[D.tube.length-1];const ex=D.board.exposed().filter(s=>s.color!==top&&!D.tube.includes(s.color));const s=ex[0]||D.board.exposed().find(s=>s.color!==top);if(s)D.tap(s.id);return 0});if(o)break;await W(700)}
 await p.waitForFunction(()=>!document.querySelector('#gOver').classList.contains('hidden'),null,{timeout:10000});await W(400)}
const log=(k,v)=>console.log(k.padEnd(34),JSON.stringify(v));
await p.goto('http://127.0.0.1:8765/index.html');await W(1500);
// --- endless: real menu button, play to Lv 3
await click('#bEndless');await ready();log('enter endless',await lvTxt());
for(let i=0;i<2;i++){await solve();await click('#gwNext');await ready();log('after win+next',await lvTxt())}
// exit via pause -> ANA MENÜ
await click('#gPauseBtn');await click('#gpMenu');await W(600);log('menu after pause-exit',await sv());
await click('#bEndless');await ready();log('re-enter (pause exit)',await lvTxt());
// exit via Android back (back -> pause -> back again)
await p.evaluate(()=>HKGame.back());await W(400);await p.evaluate(()=>HKGame.back());await W(800);log('isOpen after back,back',await p.evaluate(()=>HKGame.isOpen()));
if(await p.evaluate(()=>HKGame.isOpen())){await click('#gpMenu');await W(600)}
await click('#bEndless');await ready();log('re-enter (back exit)',await lvTxt());
// win Lv3 then leave from win screen (MENÜ)
await solve();await click('#gwMap');await W(600);log('menu after win-screen exit',await sv());
await click('#bEndless');await ready();log('re-enter (after win exit)',await lvTxt());
// reload page (= app kill/restart)
await p.reload();await W(1500);log('after reload (menu)',await sv());
await click('#bEndless');await ready();log('re-enter after reload',await lvTxt());
// lose -> TEKRAR -> same level
await lose();log('game over panel',await p.evaluate(()=>[document.querySelector('#goScore').textContent,document.querySelector('#goBest').textContent]));
await click('#goRetry');await ready();log('after TEKRAR',await lvTxt());
// lose -> ANA MENÜ -> re-enter -> same
await lose();await click('#goMenu');await W(600);log('menu after lose-exit',await sv());
await click('#bEndless');await ready();log('re-enter after lose',await lvTxt());
// pause -> YENİDEN BAŞLA keeps level
await click('#gPauseBtn');await click('#gpRestart');await ready();log('after pause restart',await lvTxt());
await click('#gPauseBtn');await click('#gpMenu');await W(600);
// --- adventure progress
await click('#bPlay');await W(1500);const inMap=await p.evaluate(()=>window.HKMap&&HKMap.isOpen());log('Macera opens map?',inMap);
if(inMap)await p.evaluate(()=>HKMap.close());
await p.evaluate(()=>HKGame.start());await ready();log('adventure start',await lvTxt());
await solve();await click('#gwNext');await ready();log('adventure after win+next',await lvTxt());
await click('#gPauseBtn');await click('#gpMenu');await W(600);log('menu after adv exit',await sv());
await p.reload();await W(1500);log('after reload',await sv());
await p.evaluate(()=>HKGame.start());await ready();log('adventure start after reload',await lvTxt());
await p.screenshot({path:'shots/v31-adv.png'});
console.log('errors',errs);await b.close();
