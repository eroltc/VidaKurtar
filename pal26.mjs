import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/dchat-130-stage/node_modules/playwright-core/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const p=await (await b.newContext({viewport:{width:873,height:393},deviceScaleFactor:2.75})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));await mockFb(p,{});
await p.addInitScript(()=>localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid:'t1',name:'Eroltc',lv:6,level:6,set:{sound:false,music:false}})));
await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(800);
await p.click('#bEndless');await p.waitForTimeout(1200);
await p.evaluate(()=>{const D=HKGame._dbg();const T=['red','blue','green','yellow','brown','pink','white','black','candy','hazard','polka','checker'];
 const NM={red:'Kırmızı',blue:'Mavi',green:'Yeşil',yellow:'Sarı',brown:'Kahve',pink:'Pembe',white:'Beyaz',black:'Siyah',candy:'Şeker',hazard:'Zebra',polka:'Puantiye',checker:'Dama'};
 const sc=0.384; // stage->css scale on a 20:9 phone (real size)
 const ns='http://www.w3.org/2000/svg';const svg=document.createElementNS(ns,'svg');svg.setAttribute('width',0);svg.setAttribute('height',0);svg.style.position='absolute';
 const mats={deut:'0.367322 0.860646 -0.227968 0 0 0.280085 0.672501 0.047413 0 0 -0.011820 0.042940 0.968881 0 0 0 0 0 1 0',prot:'0.152286 1.052583 -0.204868 0 0 0.114503 0.786281 0.099216 0 0 -0.003882 -0.048116 1.051998 0 0 0 0 0 1 0',trit:'1.255528 -0.076749 -0.178779 0 0 -0.078411 0.930809 0.147602 0 0 0.004733 0.691367 0.303900 0 0 0 0 0 1 0'};
 let defs='';for(const k in mats)defs+=`<filter id="cb_${k}" color-interpolation-filters="linearRGB"><feColorMatrix type="matrix" values="${mats[k]}"/></filter>`;svg.innerHTML=defs;document.body.appendChild(svg);
 const ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;z-index:99;background:#1c120b;font:700 11px Baloo,sans-serif;color:#fbe9c8;padding:6px 10px;overflow:hidden';document.body.appendChild(ov);
 const rows=[['Normal',''],['Döteranopi (yeşil körlüğü)','url(#cb_deut)'],['Protanopi (kırmızı körlüğü)','url(#cb_prot)'],['Tritanopi','url(#cb_trit)'],['Soluk ekran (doygunluk %55)','saturate(.55) brightness(.92)']];
 ov.innerHTML='<div style="font-size:14px;margin-bottom:2px">Vida renkleri — gerçek telefon boyutu (20:9, 873×393 css px) · ilk satır büyütülmüş ×2</div>';
 const mkRow=(f,k,big)=>{const c=document.createElement('canvas');const W=840,H=big?70:44;c.width=W*3;c.height=H*3;c.style.cssText=`width:${W}px;height:${H}px;display:block;filter:${f}`;const g=c.getContext('2d');g.scale(3,3);
  g.fillStyle='#c79a63';g.fillRect(0,0,W,H);for(let i=0;i<W;i+=7){g.fillStyle=i%14?'rgba(120,70,30,.10)':'rgba(255,230,180,.08)';g.fillRect(0,(i*13)%H,W,1.2)}
  T.forEach((t,i)=>{const sp=D.screwSprite(t);const r=29*sc*(big?2:1);const x=35+i*67,y=H/2-(big?6:4);const k=r/29;g.save();g.translate(x,y);g.scale(k/D.res,k/D.res);g.drawImage(sp.c,-sp.o*D.res,-sp.o*D.res);g.restore();
   if(big){g.fillStyle='#3a1f0a';g.font='700 10px Baloo,sans-serif';g.textAlign='center';g.fillText(NM[t],x,H-4)}});return c};
 rows.forEach(([n,f],i)=>{const l=document.createElement('div');l.textContent=n;l.style.margin='3px 0 1px';ov.appendChild(l);ov.appendChild(mkRow(f,i,i===0))});});
await p.waitForTimeout(300);await p.screenshot({path:'/workspace/vida-kurtar/v26-renkler.png'});console.log(errs);await b.close();
