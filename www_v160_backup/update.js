// In-app update: manifest {versionCode, versionName, apkUrl, notes}
(()=>{const APP_VC=11,MANIFEST='https://raw.githubusercontent.com/eroltc/VidaKurtar/main/version.json';
const $=s=>document.querySelector(s);let m=null;
async function check(){try{const r=await fetch(MANIFEST+'?t='+Date.now(),{cache:'no-store'});if(!r.ok)return;m=await r.json();if(!(+m.versionCode>APP_VC))return;if(localStorage.getItem('vk_skip')==String(m.versionCode)&&!m.force)return;
 $('#updVer').textContent='Sürüm '+m.versionName+' hazır!';$('#updNotes').textContent=m.notes||'';$('#upd').classList.remove('hidden')}catch(e){}}
$('#updLater').onclick=()=>{if(m)localStorage.setItem('vk_skip',String(m.versionCode));$('#upd').classList.add('hidden')};
$('#updGo').onclick=async()=>{const P=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.ApkInstaller;if(!P){location.href=m.apkUrl;return}
 $('#updBar').style.display='';$('#updGo').disabled=true;$('#updGo').textContent='İndiriliyor…';
 const l=await P.addListener('downloadProgress',p=>{$('#updFill').style.width=p.percent+'%';$('#updPct').textContent='%'+p.percent});
 try{await P.downloadAndInstall({url:m.apkUrl});$('#updGo').textContent='Yükleyici açıldı'}catch(e){$('#updGo').disabled=false;$('#updGo').textContent=(e&&String(e.message||e).includes('PERMISSION'))?'İzin verip tekrar dene':'Tekrar Dene'}};
setTimeout(check,2500);})();
