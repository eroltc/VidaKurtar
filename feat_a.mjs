import {mk,W,sh,tap,play,hideBan,b,errs,bad,T,TAG} from './feat320.mjs';
const R={};
const A=await mk('fa'+T,'Ayşe'),B=await mk('fb'+T,'Mehmet');await W(A,4000);await hideBan(A);await hideBan(B);
await tap(A,'#bGal');await W(A,3500);await sh(A,'01-online-players');
await tap(A,'.olbtn');await W(B,3300);await tap(B,'#diYes');await W(A,6500);
await Promise.all([play(A,10),play(B,6)]);
// emojis: A sends 😂 then tries again (cooldown), B receives
await tap(A,'#dEmoBtn');await W(A,400);await sh(A,'02-emoji-tray');await tap(A,'#dEmoTray button[data-e="0"]');await W(A,200);
R.cd=await A.p.evaluate(()=>document.querySelector('#dEmoBtn').classList.contains('cd'));
await W(B,1300);R.bBub=await B.p.evaluate(()=>[...document.querySelectorAll('#dOppBub .dbub')].map(e=>e.textContent));await sh(B,'03-emoji-received');
await Promise.all([play(A,14),play(B,8)]);
await W(A,26000);
R.res=await A.p.evaluate(()=>({rib:document.querySelector('#drRib').textContent,pts:document.querySelector('#drPts').textContent,fr:!document.querySelector('#drFr').classList.contains('hidden')}));
await sh(A,'04-result-friend');
await tap(A,'#drFr');await W(A,1500);R.frToast=await A.p.evaluate(()=>document.querySelector('#toast').textContent);
await tap(A,'#drMenu');await W(A,1500);await tap(B,'#drMenu');await W(B,800);
await tap(A,'#bGal');await W(A,3500);await sh(A,'05-online-friends');
await tap(A,'#olTab_lb');await W(A,2500);R.lb=await A.p.evaluate(()=>[...document.querySelectorAll('.lbrow')].map(r=>r.textContent.replace(/\s+/g,' ')));await sh(A,'06-leaderboard');
await tap(A,'#olBack');await W(A,800);
// B leaves the app and comes back -> A gets the friend-online banner
await B.p.goto('about:blank');await W(A,16000);
await B.p.goto('http://127.0.0.1:27309/index.html');await W(A,7000);
R.banner=await A.p.evaluate(()=>!document.querySelector('#hkBanner').classList.contains('hidden')&&document.querySelector('#bnTitle').textContent);await sh(A,'07-friend-banner');
// profile
await A.p.evaluate(()=>HKProfile.open('st'));await W(A,1800);await sh(A,'08-profile-stats');
await A.p.evaluate(()=>HKProfile.open('col'));await W(A,1500);await sh(A,'09-profile-collection');
console.log(JSON.stringify(R));console.log('ERRS',errs);console.log('NONLOCAL',bad.length);await b.close();
