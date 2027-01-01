import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/pw/node_modules/playwright-core/index.mjs';
const LANG=process.argv[2]||'tr',VW=+(process.argv[3]||412),VH=+(process.argv[4]||915),TAG=process.argv[5]||LANG,API=process.argv[6]||'http://127.0.0.1:27310';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const errs=[],bad=[];const T=Date.now()%1e6;
async function mk(uid,name,extra){const ctx=await b.newContext({viewport:{width:VW,height:VH},deviceScaleFactor:2,isMobile:VW<700,hasTouch:true});
 await ctx.route(u=>{const h=new URL(u).hostname;if(h!=='127.0.0.1'){bad.push(u);return true}return false},r=>r.abort());
 const p=await ctx.newPage();p.on('pageerror',e=>errs.push(name+': '+e.message));await mockFb(p,{});
 await p.addInitScript(([uid,name,lang,api,extra])=>{window.HK_LIVE={base:api};localStorage.setItem('hk_lang',lang);if(!localStorage.getItem('vidakurtar_save_v3'))localStorage.setItem('vidakurtar_save_v3',JSON.stringify(Object.assign({uid,name,lv:15,level:15,set:{sound:false,music:false,vib:false}},extra||{})))},[uid,name,LANG,API,extra]);
 await p.goto('http://127.0.0.1:27309/index.html');return {ctx,p,uid}}
const W=(P,ms)=>P.p.waitForTimeout(ms);const sh=(P,n)=>P.p.screenshot({path:`www/shots/v320-${TAG}-${n}.png`});
const tap=(P,sel)=>P.p.click(sel,{force:true});
const R={};export {R};
const hideBan=P=>P.p.evaluate(()=>document.querySelector('#hkBanner').classList.add('hidden'));
async function play(P,n){for(let k=0;k<n;k++){await P.p.evaluate(()=>{const d=HKGame._dbg();const B=d.board;if(!B||d.over||d.won||d.flights.length||(HKGame.duel&&HKGame.duel.locked))return;
 const ok=B.screws.filter(s=>s&&s.alive&&!B.covered(s)&&!s.blocked);if(!ok.length)return;const top=d.tube[d.tube.length-1];
 const s=ok.find(s=>s.color===top)||ok.find(a=>ok.some(b=>b!==a&&b.color===a.color))||ok[0];d.tap(s.id)});await W(P,380)}}
export {mk,W,sh,tap,play,hideBan,b,errs,bad,T,LANG,TAG};
