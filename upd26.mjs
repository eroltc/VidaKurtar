import {mockFb} from './mockfb.mjs';
import {chromium} from '/workspace/dchat-130-stage/node_modules/playwright-core/index.mjs';
import fs from 'fs';
fs.writeFileSync('www/fake-version.json',JSON.stringify({versionCode:27,versionName:'2.0.7',apkUrl:'https://example.invalid/Hayvanlari-Kurtar-2.0.7.apk',notes:'Yeni bölümler, daha akıcı oyun ve hata düzeltmeleri.',force:false}));
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const p=await (await b.newContext({viewport:{width:873,height:393},deviceScaleFactor:2.75})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));await mockFb(p,{});
await p.addInitScript(()=>{localStorage.setItem('vidakurtar_save_v3',JSON.stringify({uid:'t1',name:'Eroltc',lv:6,level:6,set:{sound:false,music:false}}));
 // fake native plugin: emits progress like ApkInstallerPlugin does
 window.Capacitor={Plugins:{ApkInstaller:{_l:{},canInstall:async()=>({allowed:true}),openInstallPermissionSettings:async()=>{},
  addListener:async function(n,f){(this._l[n]=this._l[n]||[]).push(f);return{remove:()=>{}}},
  downloadAndInstall:async function(o){window.__dlArgs=o;for(let i=0;i<=62;i+=2){(this._l.downloadProgress||[]).forEach(f=>f({percent:i}));await new Promise(r=>setTimeout(r,40))}await new Promise(()=>{})}}}}});
await p.goto('http://127.0.0.1:8765/index.html?updtest=fake-version.json');await p.waitForTimeout(1500);
await p.screenshot({path:'/workspace/vida-kurtar/v26-guncelleme.png'});
await p.click('#updGo');await p.waitForTimeout(1700);
await p.screenshot({path:'/workspace/vida-kurtar/v26-guncelleme-indiriliyor.png'});
console.log(await p.evaluate(()=>JSON.stringify(window.__dlArgs)),errs);await b.close();
