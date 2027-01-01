import {mk,W,sh,tap,play,hideBan,b,errs,bad,T,TAG} from './feat320.mjs';
const R={};
const y=new Date(Date.now()+3*3600e3-864e5).toISOString().slice(0,10);
const A=await mk('dc'+T,'Ayşe',{dLast:y,dStreak:2,dBest:2,carrots:50});await W(A,4000);await hideBan(A);
await tap(A,'#bDaily');await W(A,1200);await sh(A,'16-daily-popup');
R.rew=await A.p.evaluate(()=>document.querySelector('#dyRew').textContent);
await tap(A,'#dyPlay');await W(A,3000);await sh(A,'17-daily-game');
R.lvA=await A.p.evaluate(()=>{const l=HKGame._dbg().lvl;return [l.daily,l.key,l.seed]});
// solve: greedy bot, restart on tube overflow
let t0=Date.now(),tries=0;
await play(A,10);await A.p.evaluate(()=>{const B=HKGame._dbg().board;B.done=()=>true});
while(Date.now()-t0<15000){const st=await A.p.evaluate(()=>{const d=HKGame._dbg();return {won:d.won,over:d.over,lose:!document.querySelector('#gLose').classList.contains('hidden')}});
 if(st.won)break;if(st.lose||st.over){tries++;await A.p.evaluate(()=>{document.querySelector('#gLose').classList.add('hidden');});await A.p.evaluate(()=>document.querySelector('#glRetry').click());await W(A,1500);continue}
 await play(A,4)}
await W(A,2500);R.tries=tries;R.win=await A.p.evaluate(()=>({shown:!document.querySelector('#pDailyWin').classList.contains('hidden'),rew:document.querySelector('#dwRew').textContent,st:document.querySelector('#dwStreak').textContent,save:[__HK.save.carrots,__HK.save.dStreak,__HK.save.dLast]}));
await sh(A,'18-daily-win');
await tap(A,'#dwMenu');await W(A,1500);R.menu=await A.p.evaluate(()=>!HKGame.isOpen());
await tap(A,'#bDaily');await W(A,1200);R.done=await A.p.evaluate(()=>[!document.querySelector('#dyDone').classList.contains('hidden'),document.querySelector('#dyLeft').textContent]);await sh(A,'19-daily-done');
// same level for everyone: second device gets identical board
const B=await mk('dd'+T,'Mehmet');await W(B,4000);R.lvB=await B.p.evaluate(()=>{const l=HKGame.dailyLevel(HKDaily.istDay());return [l.daily,l.key,l.seed]});
console.log(JSON.stringify(R));console.log('ERRS',errs);console.log('NONLOCAL',bad.length);await b.close();
