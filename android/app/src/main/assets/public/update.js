// In-app update: manifest {versionCode, versionName, apkUrl, notes, force?, sha256?}
// Download + verify + install happens natively (ApkInstaller plugin) — never via the browser.
(()=>{let APP_VC=43;const MANIFEST='https://raw.githubusercontent.com/eroltc/VidaKurtar/main/version.json';
const $=s=>document.querySelector(s);let m=null,state='idle',needPerm=false,lsn=[];
const P=()=>window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.ApkInstaller;
// Play build: native plugin has isPlay(); updates open the Play Store listing, manifest field playVersionCode is used
let isPlayP=null;function isPlay(){if(!isPlayP)isPlayP=(async()=>{try{const p=P();if(p&&p.isPlay){const r=await p.isPlay();return !!(r&&r.play)}}catch(e){}return false})();return isPlayP}
const TL_=s=>window.TL?TL(s):s;
// 3.0.7: the installed build number comes from native (App.getInfo().build = versionCode); 40 is only the fallback
let vcP=null;function nativeVC(){if(!vcP)vcP=(async()=>{try{const A=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.App;if(A&&A.getInfo){const i=await A.getInfo();const b=parseInt(i&&i.build,10);if(b>0)APP_VC=b}}catch(e){}return APP_VC})();return vcP}
// admin (Eroltc) can always dismiss, even a force update
const ADMIN_UID='0zlqhxs4';
function isAdm(){try{if(window.HKLive&&HKLive.isAdmin())return true}catch(e){}try{const s=window.__HK&&__HK.save;if(s&&s.uid===ADMIN_UID)return true}catch(e){}try{if(window.HKLive&&HKLive.uid===ADMIN_UID)return true}catch(e){}return false}
const canClose=()=>!(m&&m.force)||isAdm();
function show(){const f=!canClose();$('#updVer').textContent=TL_('Sürüm ')+(m.versionName||m.versionCode);$('#updNotes').textContent=(window.HKI18N&&HKI18N.en&&m.notes_en)||m.notes||'';
 $('#updX').classList.toggle('hidden',f);$('#updLater').classList.toggle('hidden',f);$('#upd').classList.remove('hidden');setUI('idle');
 if(f){let k=0;const iv=setInterval(()=>{if($('#upd').classList.contains('hidden')){clearInterval(iv);return}if(canClose()){$('#updX').classList.remove('hidden');$('#updLater').classList.remove('hidden');clearInterval(iv)}},500)}}
function setUI(s,msg){state=s;$('#updGo').style.display=s==='idle'||s==='error'?'':'none';$('#updBar').classList.toggle('hidden',!(s==='dl'||s==='verify'||s==='install'));
 $('#updErr').classList.toggle('hidden',s!=='error');if(s==='error')$('#updErr').textContent=msg||TL_('Bir hata oldu — tekrar dene');
 if(msg&&s!=='error')$('#updMsg').textContent=TL_(msg)}
function pct(p){$('#updFill').style.width=p+'%';$('#updPct').textContent='%'+p}
async function check(url){try{await nativeVC();const r=await fetch((url||MANIFEST)+'?t='+Date.now(),{cache:'no-store'});if(!r.ok)return;m=await r.json();const pl=await isPlay();const tvc=pl?+(m.playVersionCode||0):+m.versionCode;if(!(tvc>APP_VC))return;
 if(localStorage.getItem('vk_skip')==String(m.versionCode)&&!m.force)return;show()}catch(e){}}
async function go(){const p=P();if(!m||state==='dl'||state==='verify')return;
 if(await isPlay()){try{await p.openStore()}catch(e){}return}
 if(!p){setUI('error',TL_('Bu cihazda uygulama içi güncelleme desteklenmiyor'));return}
 try{const c=await p.canInstall();if(c&&c.allowed===false){needPerm=true;setUI('error',TL_('“Bilinmeyen uygulamaları yükle” iznini açıp geri dön — indirme kendiliğinden başlayacak'));await p.openInstallPermissionSettings();return}}catch(e){}
 needPerm=false;setUI('dl','İndiriliyor…');pct(0);
 lsn.forEach(l=>{try{l.remove()}catch(e){}});lsn=[];
 lsn.push(await p.addListener('downloadProgress',e=>{pct(e.percent|0);if((e.percent|0)>=100)setUI('verify','Doğrulanıyor…')}));
 lsn.push(await p.addListener('verified',()=>setUI('install','Yükleyici açılıyor…')));
 try{await p.downloadAndInstall({url:m.apkUrl,versionCode:+m.versionCode,sha256:m.sha256||''});setUI('install','Yükleyicide “Güncelle”ye dokun');pct(100)}
 catch(e){const t=String((e&&(e.message||e.code))||e);if(t.includes('NEED_INSTALL_PERMISSION')){needPerm=true;setUI('error',TL_('İzni açıp geri dön — indirme kendiliğinden başlayacak'))}
  else setUI('error',window.TL?TL('İndirilemedi ({e}) — GÜNCELLE ile tekrar dene',{e:t.slice(0,60)}):'İndirilemedi ('+t.slice(0,60)+') — GÜNCELLE ile tekrar dene')}}
// back from the "install unknown apps" settings page -> resume automatically
document.addEventListener('visibilitychange',async()=>{if(document.hidden||!needPerm)return;const p=P();if(!p)return;try{const c=await p.canInstall();if(c&&c.allowed)go()}catch(e){}});
function later(){if(!canClose())return;if(m&&!m.force)localStorage.setItem('vk_skip',String(m.versionCode));$('#upd').classList.add('hidden')}
$('#updGo').addEventListener('click',go);$('#updLater').addEventListener('click',later);$('#updX').addEventListener('click',later);
window.HKUpdate={check,isOpen:()=>!$('#upd').classList.contains('hidden'),back:()=>{if(!m||!canClose())return true;later();return true},get vc(){return APP_VC},nativeVC};
const q=new URLSearchParams(location.search).get('updtest');setTimeout(()=>check(q||undefined),q?300:2500);})();
