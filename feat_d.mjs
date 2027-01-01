import {mk,W,sh,tap,play,hideBan,b,errs,bad,T,TAG} from './feat320.mjs';
const R={};
const A=await mk('la'+T,'Ayşe'),B=await mk('lb'+T,'Mehmet'),C=await mk('lc'+T,'Zeynep');await W(A,4000);for(const p of [A,B,C])await hideBan(p);
await tap(A,'#bGal');await W(A,3000);await tap(A,'.olrow:has-text("Mehmet") .olbtn');await W(B,3300);await tap(B,'#diYes');await W(A,6000);
await Promise.all([play(A,6),play(B,4)]);
await tap(C,'#bGal');await W(C,3500);R.live=await C.p.evaluate(()=>HKDuel._live().length);await sh(C,'20-live-list');
await tap(C,'.lvrow');await W(C,800);await Promise.all([play(A,6),play(B,6),W(C,2500)]);await sh(C,'21-spectate');
R.watchSc=await C.p.evaluate(()=>[document.querySelector('#wScA').textContent,document.querySelector('#wScB').textContent,document.querySelector('#wTime').textContent]);
await W(A,1500);R.viewersSeenByPlayer=await A.p.evaluate(()=>document.querySelector('#dView').textContent);await sh(A,'22-player-viewers');
await C.p.evaluate(()=>HKDuel.back());await W(C,1200);R.backToOnline=await C.p.evaluate(()=>HKDuel.isOnlineOpen()&&!HKDuel.isWatching());
// ---- cloud save ----
const D=await mk('cd'+T,'Ayşe',{lv:31,level:31,carrots:140,dStreak:4,dBest:6,dLast:'2026-10-19',endBest:12,duelW:5,rescued:[1,2,3,4,5],name:'Ayşe'});await W(D,6000);await hideBan(D);
await D.p.evaluate(()=>HKProfile.open('st'));await W(D,2500);await sh(D,'23-cloud-hidden');
await tap(D,'#clCode');await W(D,1500);await sh(D,'24-cloud-code');const code=await D.p.evaluate(()=>HKCloud.code);R.code=code;
await D.p.evaluate(()=>HKCloud.push(true));await W(D,800);
const E2=await mk('ce'+T,'Oyuncu');await W(E2,5000);await hideBan(E2);
await E2.p.evaluate(()=>HKProfile.open('st'));await W(E2,1500);await tap(E2,'#clRestore');await W(E2,600);
await E2.p.fill('#clIn','ZZZZ9999');await tap(E2,'#clGo');await W(E2,900);R.wrong=await E2.p.evaluate(()=>document.querySelector('#clErr').textContent);
await E2.p.fill('#clIn',code);await sh(E2,'25-restore-enter');await tap(E2,'#clGo');await W(E2,1200);await sh(E2,'26-restore-confirm');
await tap(E2,'#clYes');await W(E2,6000);await hideBan(E2);
R.restored=await E2.p.evaluate(()=>{const s=__HK.save;return [s.lv,s.carrots,s.dStreak,s.endBest,s.duelW,s.name,(s.rescued||[]).length]});
await E2.p.evaluate(()=>HKProfile.open('st'));await W(E2,2000);await sh(E2,'27-restored-profile');R.newCode=await E2.p.evaluate(()=>HKCloud.code);
await D.p.evaluate(()=>{__HK.save.carrots=1;return HKCloud.push(true)});await W(D,1000);R.oldMoved=await D.p.evaluate(()=>!!__HK.save.cloudMoved);
await D.p.evaluate(()=>HKProfile.open('st'));await W(D,1200);await sh(D,'28-old-phone-moved');
// brute-force lock: 5 wrong -> locked
R.lock=await E2.p.evaluate(async()=>{let o=[];for(let i=0;i<6;i++){const r=await fetch(HK_LIVE.base+'/duel/cloud/peek',{method:'POST',body:JSON.stringify({uid:HKLive.uid,dk:HKLive.dk,code:'QQQQ000'+i})});o.push(r.status)}return o.join(',')});
console.log(JSON.stringify(R));console.log('ERRS',errs);console.log('NONLOCAL',bad.length);await b.close();
