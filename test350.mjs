import {mk,W,tap,hideBan,b,errs,bad,T,LANG} from './feat320.mjs';
const R={};const sh=async(P,n)=>{await hideBan(P);return P.p.screenshot({path:`shots350/${LANG}-${n}.png`})};
async function step(P){return P.p.evaluate(()=>{const d=HKGame._dbg();const B=d.board;if(!B||d.over||d.won||d.flights.length||(HKGame.duel&&HKGame.duel.locked))return 0;
 const ok=B.screws.filter(s=>s&&s.alive&&!B.covered(s)&&!s.blocked);if(!ok.length)return 0;const top=d.tube[d.tube.length-1];
 const s=ok.find(s=>s.color===top)||ok.find(a=>ok.some(b=>b!==a&&b.color===a.color))||ok[0];d.tap(s.id);return 1})}
async function until(P,n,cond,others=[]){for(let i=0;i<n;i++){await Promise.all([step(P),...others.map(step)]);await W(P,230);if(await cond())return true}return false}
const A=await mk('ca'+T,'Ayşe',{lv:20,level:20});await W(A,4500);await hideBan(A);
await sh(A,'00-menu-a');await W(A,1600);await sh(A,'00-menu-b');
for(let i=0;i<10;i++){await A.p.screenshot({path:`/tmp/t340/f${LANG}${i}.png`,clip:{x:0,y:100,width:412,height:150}});await W(A,300)}
await A.p.evaluate(()=>HKGame.startEndless());await W(A,3500);
R.endCombo=await until(A,160,()=>A.p.evaluate(()=>HKGame.combo.m>=3));await W(A,120);await sh(A,'01-combo-endless');R.best=await A.p.evaluate(()=>HKGame.combo.best);
await A.p.evaluate(()=>HKGame.back());await W(A,800);await A.p.evaluate(()=>{try{HKGame.back()}catch(e){}});
const B=await mk('cb'+T,'Mehmet');await W(B,4500);await hideBan(B);await A.p.reload();await W(A,5000);await hideBan(A);
await tap(A,'#bGal');await W(A,3000);await A.p.evaluate(()=>document.querySelector('.olrow:not(.lvrow) .olbtn').click());await W(B,3300);await tap(B,'#diYes');await W(A,5500);
R.duelMirror=await until(B,200,async()=>{const c=await B.p.evaluate(()=>HKGame.combo.m);if(c<2)return false;await W(A,700);return A.p.evaluate(()=>!!(HKDuel.match&&HKDuel.match.snap&&HKDuel.match.snap.c>=2))},[A]);
await sh(A,'02-duel-mirror-combo');await sh(B,'02b-duel-own-combo');
R.scores=await A.p.evaluate(()=>[HKDuel.match&&HKDuel.match.my,HKDuel.match&&HKDuel.match.os]);
console.log(JSON.stringify(R));console.log('ERRS',errs);console.log('NONLOCAL',bad.length);await b.close();
