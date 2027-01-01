import {mk,W,sh,tap,play,hideBan,b,errs,bad,T,TAG} from './feat320.mjs';
const R={};
const P=[];for(const [i,n] of ['Ayşe','Mehmet','Zeynep','Can'].entries())P.push(await mk('t'+i+T,n));
const A=P[0];await W(A,4500);for(const p of P)await hideBan(p);
await tap(A,'#bGal');await W(A,2500);await tap(A,'#olTab_tr');await W(A,2500);await sh(A,'10-tour-signup-before');
await tap(A,'#trBtn');await W(A,1500);
for(const p of P.slice(1))await p.p.evaluate(async()=>{await fetch(HK_LIVE.base+'/duel/tour',{method:'POST',body:JSON.stringify({uid:HKLive.uid,dk:HKLive.dk,op:'join'})})});
await W(A,3500);await sh(A,'11-tour-signed');
R.signed=await A.p.evaluate(()=>document.querySelector('.trsub')&&document.querySelector('.trsub').textContent);
// wait for 20:00 -> A is pulled into its semi-final automatically
let t0=Date.now();while(Date.now()-t0<90000){const m=await A.p.evaluate(()=>!!(HKDuel.match&&!HKDuel.match.done));if(m)break;await W(A,1000)}
await W(A,3000);R.pill=await A.p.evaluate(()=>document.querySelector('#dTour').textContent);await Promise.all(P.map(p=>play(p,12)));await sh(A,'12-tour-duel');
// finish rounds; keep playing whenever someone is in a live match
t0=Date.now();let done=false;
while(Date.now()-t0<170000){await Promise.all(P.map(p=>p.p.evaluate(()=>!!(HKDuel.match&&!HKDuel.match.done)).then(x=>x?play(p,3):null)));
 const st=await A.p.evaluate(async()=>{const r=await fetch(HK_LIVE.base+'/duel/tour',{method:'POST',body:JSON.stringify({uid:HKLive.uid,dk:HKLive.dk})});return (await r.json()).tour.state});
 if(st==='done'){done=true;break}await W(A,800)}
R.done=done;await W(A,2500);await sh(A,'13-tour-result');
for(const p of P)await p.p.evaluate(()=>{const b=document.querySelector('#drMenu');if(!document.querySelector('#duelRes').classList.contains('hidden'))b.click()});
await W(A,2500);if(!(await A.p.evaluate(()=>HKDuel.isOnlineOpen())))await A.p.evaluate(()=>HKDuel.openOnline('tr'));else await tap(A,'#olTab_tr');
await W(A,3500);await sh(A,'14-tour-bracket-done');
R.champ=await A.p.evaluate(()=>document.querySelector('.trstate').textContent);
await tap(A,'#olTab_pl');await W(A,2500);R.badges=await A.p.evaluate(()=>[...document.querySelectorAll('.olrow b')].map(e=>e.textContent));await sh(A,'15-online-badge');
console.log(JSON.stringify(R));console.log('ERRS',errs);console.log('NONLOCAL',bad.length);await b.close();
