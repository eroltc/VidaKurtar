// In-app update: manifest {versionCode, versionName, apkUrl, notes, force?, sha256?}
// Download + verify + install happens natively (ApkInstaller plugin) — never via the browser.
(()=>{const APP_VC=35,MANIFEST='https://raw.githubusercontent.com/eroltc/VidaKurtar/main/version.json';
const $=s=>document.querySelector(s);let m=null,state='idle',needPerm=false,lsn=[];
const P=()=>window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.ApkInstaller;
function show(){const f=!!m.force;$('#updVer').textContent='Sürüm '+(m.versionName||m.versionCode);$('#updNotes').textContent=m.notes||'';
 $('#updX').classList.toggle('hidden',f);$('#updLater').classList.toggle('hidden',f);$('#upd').classList.remove('hidden');setUI('idle')}
function setUI(s,msg){state=s;$('#updGo').style.display=s==='idle'||s==='error'?'':'none';$('#updBar').classList.toggle('hidden',!(s==='dl'||s==='verify'||s==='install'));
 $('#updErr').classList.toggle('hidden',s!=='error');if(s==='error')$('#updErr').textContent=msg||'Bir hata oldu — tekrar dene';
 if(msg&&s!=='error')$('#updMsg').textContent=msg}
function pct(p){$('#updFill').style.width=p+'%';$('#updPct').textContent='%'+p}
async function check(url){try{const r=await fetch((url||MANIFEST)+'?t='+Date.now(),{cache:'no-store'});if(!r.ok)return;m=await r.json();if(!(+m.versionCode>APP_VC))return;
 if(localStorage.getItem('vk_skip')==String(m.versionCode)&&!m.force)return;show()}catch(e){}}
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
function later(){if(m&&m.force)return;if(m)localStorage.setItem('vk_skip',String(m.versionCode));$('#upd').classList.add('hidden')}
$('#updGo').addEventListener('click',go);$('#updLater').addEventListener('click',later);$('#updX').addEventListener('click',later);
window.HKUpdate={check,isOpen:()=>!$('#upd').classList.contains('hidden'),back:()=>{if(!m||m.force)return true;later();return true}};
const q=new URLSearchParams(location.search).get('updtest');setTimeout(()=>check(q||undefined),q?300:2500);})();
