// In-app update: manifest {versionCode, versionName, apkUrl, notes, force?, sha256?}
// Download + verify + install happens natively (ApkInstaller plugin) — never via the browser.
(()=>{let APP_VC=37;const MANIFEST='https://raw.githubusercontent.com/eroltc/VidaKurtar/main/version.json';
const $=s=>document.querySelector(s);let m=null,state='idle',needPerm=false,lsn=[];
const P=()=>window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.ApkInstaller;
// installed versionCode comes from the native build (fallback: the hardcoded value above)
async function nativeVc(){try{const A=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.App;if(A&&A.getInfo){const i=await A.getInfo();const b=+(i&&i.build);if(b>0)APP_VC=b}}catch(e){}}
// admin (server-bound device key, same check as the lion panel) may always close a forced update
const isAdm=()=>{try{return !!(window.HKLive&&HKLive.isAdmin())}catch(e){return false}};
const forced=()=>!!(m&&m.force)&&!isAdm();
function applyForce(){const f=forced();$('#updX').classList.toggle('hidden',f);$('#updLater').classList.toggle('hidden',f)}
setInterval(()=>{if(m&&m.force&&!$('#upd').classList.contains('hidden'))applyForce()},1000);
function show(){$('#updVer').textContent='Sürüm '+(m.versionName||m.versionCode);$('#updNotes').textContent=m.notes||'';
 applyForce();$('#upd').classList.remove('hidden');setUI('idle')}
function setUI(s,msg){state=s;$('#updGo').style.display=s==='idle'||s==='error'?'':'none';$('#updBar').classList.toggle('hidden',!(s==='dl'||s==='verify'||s==='install'));
 $('#updErr').classList.toggle('hidden',s!=='error');if(s==='error')$('#updErr').textContent=msg||'Bir hata oldu — tekrar dene';
 if(msg&&s!=='error')$('#updMsg').textContent=msg}
function pct(p){$('#updFill').style.width=p+'%';$('#updPct').textContent='%'+p}
async function check(url){try{const r=await fetch((url||MANIFEST)+'?t='+Date.now(),{cache:'no-store'});if(!r.ok)return;const j=await r.json();await nativeVc();if(!(+j.versionCode>APP_VC))return;m=j;
 if(localStorage.getItem('vk_skip')==String(m.versionCode)&&!forced())return;show()}catch(e){}}
async function go(){const p=P();if(!m||state==='dl'||state==='verify')return;
 if(!p){setUI('error','Bu cihazda uygulama içi güncelleme desteklenmiyor');return}
 try{const c=await p.canInstall();if(c&&c.allowed===false){needPerm=true;setUI('error','“Bilinmeyen uygulamaları yükle” iznini açıp geri dön — indirme kendiliğinden başlayacak');await p.openInstallPermissionSettings();return}}catch(e){}
 needPerm=false;setUI('dl','İndiriliyor…');pct(0);
 lsn.forEach(l=>{try{l.remove()}catch(e){}});lsn=[];
 lsn.push(await p.addListener('downloadProgress',e=>{pct(e.percent|0);if((e.percent|0)>=100)setUI('verify','Doğrulanıyor…')}));
 lsn.push(await p.addListener('verified',()=>setUI('install','Yükleyici açılıyor…')));
 try{await p.downloadAndInstall({url:m.apkUrl,versionCode:+m.versionCode,sha256:m.sha256||''});setUI('install','Yükleyicide “Güncelle”ye dokun');pct(100)}
 catch(e){const t=String((e&&(e.message||e.code))||e);if(t.includes('NEED_INSTALL_PERMISSION')){needPerm=true;setUI('error','İzni açıp geri dön — indirme kendiliğinden başlayacak')}
  else setUI('error','İndirilemedi ('+t.slice(0,60)+') — GÜNCELLE ile tekrar dene')}}
// back from the "install unknown apps" settings page -> resume automatically
document.addEventListener('visibilitychange',async()=>{if(document.hidden||!needPerm)return;const p=P();if(!p)return;try{const c=await p.canInstall();if(c&&c.allowed)go()}catch(e){}});
function later(){if(forced())return;if(m)localStorage.setItem('vk_skip',String(m.versionCode));$('#upd').classList.add('hidden')}
$('#updGo').addEventListener('click',go);$('#updLater').addEventListener('click',later);$('#updX').addEventListener('click',later);
window.HKUpdate={check,isOpen:()=>!$('#upd').classList.contains('hidden'),back:()=>{if(!m||forced())return true;later();return true}};
const q=new URLSearchParams(location.search).get('updtest');setTimeout(()=>check(q||undefined),q?300:2500);})();
