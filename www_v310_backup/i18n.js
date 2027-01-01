'use strict';
// 3.0.7 language: device locale (tr -> Türkçe, anything else -> English) unless the player picked one in Ayarlar/Settings.
(function(){
const KEY='hk_lang';
function detect(){try{const s=localStorage.getItem(KEY);if(s==='tr'||s==='en')return s}catch(e){}
 const ls=(navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||'']);
 return String(ls[0]||'').toLowerCase().startsWith('tr')?'tr':'en'}
const lang=detect();const EN=lang==='en';
document.documentElement.lang=lang;if(EN)document.documentElement.classList.add('en');
// Turkish -> English (HTML + JS). Admin panel (#hkAdmin) stays Turkish on purpose.
const D={
"Oyuncu":"Player","{n} isteği reddetti":"{n} declined your request","{n} yanıt vermedi":"{n} didn't answer","{w}G · {l}M · {d}B":"{w}W · {l}L · {d}D","Çevrimiçi oyuncular yükleniyor…":"Loading online players…","Bağlantı yok — internetini kontrol et":"No connection — check your internet","Çevrimiçi: {n}":"Online: {n}","Çevrimiçi: –":"Online: –","Şu an çevrimiçi başka oyuncu yok.<br>Arkadaşına oyunu açmasını söyle!":"No other players are online right now.<br>Ask a friend to open the game!","Düelloda / meşgul":"In a duel / busy","Müsait":"Available","Düello":"Duel","MEŞGUL":"BUSY","DÜELLO":"DUEL","{n} şu an meşgul":"{n} is busy right now","{n} artık çevrimiçi değil":"{n} is no longer online","İstek gönderilemedi":"Couldn't send the request","RÖVANŞ İSTEĞİ":"REMATCH REQUEST","İSTEK GÖNDERİLDİ":"REQUEST SENT","RÖVANŞ!":"REMATCH!","DÜELLO!":"DUEL!","rövanş istiyor!":"wants a rematch!","seni düelloya çağırıyor!":"challenges you to a duel!","Bu istek artık geçerli değil":"This request has expired","Bölüm {n}":"Level {n}","Bölüm 1":"Level 1","Bölüm bitti! Yenisi geliyor":"Level cleared! Next one coming","Tüp doldu! Yeni bölüm":"Tube full! New level","BAŞLA!":"GO!","SÜRE DOLDU!":"TIME'S UP!","KAZANDIN!":"YOU WIN!","KAYBETTİN":"YOU LOSE","BERABERE":"DRAW","BAĞLANTI KOPTU":"CONNECTION LOST","{n} düellodan ayrıldı":"{n} left the duel","Tebrikler, rakibini geçtin!":"Well done, you beat your rival!","Düellodan ayrıldın":"You left the duel","Az kaldı, rövanş al!":"So close — get a rematch!","İkiniz de aynı sayıda vida çifti topladınız":"You both collected the same number of screw pairs","Düello yarıda kaldı, sonuç sayılmadı":"The duel was cut short and won't count","⚔ 3 dk düello":"⚔ 3 min duel","Galibiyet":"Wins","Geri":"Back","Rakibin bağlantısı zayıf…":"Rival's connection is weak…","Çık":"Quit","3 dakika · aynı bölümler · en çok vida çifti toplayan kazanır":"3 minutes · same levels · most screw pairs wins","REDDET":"DECLINE","KABUL ET":"ACCEPT","yanıt bekleniyor…":"waiting for an answer…","İPTAL":"CANCEL","ÇIKILSIN MI?":"QUIT?","Düellodan çıkarsan rakibin kazanır.":"If you leave the duel, your rival wins.","ÇIK":"QUIT","DEVAM":"STAY","vida çifti":"screw pairs","VS":"VS","MENÜ":"MENU","RÖVANŞ":"REMATCH","0G · 0M · 0B":"0W · 0L · 0D",

'Hayvanları Kurtar':'Save the Animals','Sonsuz Mod':'Endless Mode','Macera Modu':'Adventure','Sıralama':'Leaderboard','Kurtarılanlar Galeri':'Rescued Gallery','Ayarlar':'Settings',
'Müzik aç/kapat':'Toggle music','BAŞLA':'PLAY','Oyun çok yakında!<br>Minikleri kurtarmak için yeni bölümler hazırlanıyor.':'Coming very soon!<br>New levels are being prepared to save the little ones.',
'Tamam':'OK','Duraklat':'Pause','SONSUZ':'ENDLESS','Temizle':'Clear','Karıştır':'Shuffle','DURAKLATILDI':'PAUSED','Devam':'Resume','Yeniden Başla':'Restart','Ana Menü':'Main Menu',
'MÜZİK: AÇIK':'MUSIC: ON','MÜZİK: KAPALI':'MUSIC: OFF','TÜP DOLDU!':'TUBE FULL!',
'Aynı renkten 2 vida üst üste gelmedi.<br>Tüpü temizleyip devam edebilirsin.':'No two screws of the same colour lined up.<br>Clear the tube and keep going.',
'TEMİZLE':'CLEAR','TEKRAR DENE':'TRY AGAIN','HARİTA':'MAP','OYUN BİTTİ':'GAME OVER','ULAŞILAN SEVİYE':'LEVEL REACHED','Sökülen vida:':'Screws removed:','Rekor:':'Best:',
'YENİ REKOR!':'NEW RECORD!','TEKRAR':'RETRY','ANA MENÜ':'MAIN MENU','KURTARILDI!':'RESCUED!','DEVAM':'NEXT','Ana menüye dön':'Back to main menu','GERİ':'BACK','OYNA':'PLAY',
'Örn: Aslan07':'e.g. Lion07','Öneri':'Suggest','BİR AD YAZ VEYA SEÇ':'TYPE OR PICK A NAME','Seç ve devam et':'Pick & go','İptal':'Cancel',
'Tüm Zamanlar':'All Time','Haftalık':'Weekly','Senin sıran':'Your rank','Geri':'Back','KURTARILANLAR GALERİSİ':'RESCUED GALLERY',
'Galeri çok yakında açılıyor!<br>Kurtardığın hayvanlar burada sergilenecek.':'The gallery opens very soon!<br>The animals you rescue will be shown here.',
'AYARLAR':'SETTINGS','Müzik':'Music','Ses Efektleri':'Sound Effects','Titreşim':'Vibration','Dil':'Language','ÇIKIŞ':'EXIT',
'Oyundan çıkmak istiyor musun?<br>Hayvanlar seni bekliyor! 🦁':'Do you want to quit the game?<br>The animals are waiting for you! 🦁','Hayır':'No','Çık':'Quit',
'Yeni güncelleme':'New update','Güncelle':'Update','İndiriliyor…':'Downloading…','Kapat':'Close','Sonra':'Later','Daha sonra':'Later',
// JS
'Rekor: Lv ':'Best: Lv ','Hayvanları Kurtar v':'Save the Animals v','Müzik açık 🎵':'Music on 🎵','Müzik kapalı':'Music off',
'Bölge ':'Area ','OYNA · Lv ':'PLAY · Lv ','Önce Lv {n} bölümünü geç 🔒':'Beat Lv {n} first 🔒',
'Oyuncu':'Player','Sonsuz Lv ':'Endless Lv ','Yükleniyor…':'Loading…','Bu hafta henüz başka oyuncu yok':'No other players this week yet','Henüz başka oyuncu yok':'No other players yet','⚠ İnternet bağlantısı yok':'⚠ No internet connection',
'Sürüm ':'Version ','Bir hata oldu — tekrar dene':'Something went wrong — try again','Bu cihazda uygulama içi güncelleme desteklenmiyor':'In-app update isn’t supported on this device',
'“Bilinmeyen uygulamaları yükle” iznini açıp geri dön — indirme kendiliğinden başlayacak':'Allow “Install unknown apps”, then come back — the download starts by itself',
'Doğrulanıyor…':'Verifying…','Yükleyici açılıyor…':'Opening installer…','Yükleyicide “Güncelle”ye dokun':'Tap “Update” in the installer',
'İzni açıp geri dön — indirme kendiliğinden başlayacak':'Allow it and come back — the download starts by itself','İndirilemedi ({e}) — GÜNCELLE ile tekrar dene':'Download failed ({e}) — tap UPDATE to retry',
'EN AZ 3 KARAKTER':'AT LEAST 3 CHARACTERS','EN FAZLA 16 KARAKTER':'16 CHARACTERS MAX','SADECE HARF, RAKAM VE _':'LETTERS, DIGITS AND _ ONLY','BU AD KULLANILAMAZ':'THIS NAME CAN’T BE USED',
'KONTROL EDİLİYOR…':'CHECKING…','BU AD ALINMIŞ':'NAME ALREADY TAKEN','BU AD KULLANILABİLİR!':'NAME AVAILABLE!',
'Bölüm hazırlanamadı':'Couldn’t prepare the level','Temizle hakkın bitti':'No Clears left','Karıştır hakkın bitti':'No Shuffles left','Bölüm hazırlanıyor…':'Preparing level…',
' tamamlandı!':' complete!','MENÜ':'MENU','Dil: Türkçe':'Language: English'
};
const ASSETS=['menu3_bg.webp','mb_sonsuz.webp','mb_macera.webp','mb_sirala.webp','mb_galeri.webp','mb_online.webp','mb_ayar.webp','menu_tablet.webp','update_scroll.webp',
 'game/space_bg.webp','game/space_bg_duel.webp','game3/b_clear.webp','game3/b_shuf.webp','rank3/rank3_bg.webp','rank3/online3_bg.webp','rank3/bomb.webp',
 'ui3/pz_blue.webp','ui3/pz_green.webp','ui3/pz_red.webp','ui3/set_sign.webp','ui3/set_tamam.webp','ui3/sign_pause.webp',
 'user/user_bg.jpg','user/btn_sec.png','user/btn_iptal.png','win3/first.jpg','win3/sevinme.mp4'];
function L(s,v){let r=EN&&Object.prototype.hasOwnProperty.call(D,s)?D[s]:s;if(v)for(const k in v)r=r.split('{'+k+'}').join(v[k]);return r}
function asset(p){if(!EN||typeof p!=='string')return p;const m=p.match(/^(\.?\/?)media\/(.+)$/);return m&&ASSETS.includes(m[2])?m[1]+'media/en/'+m[2]:p}
function swapEl(el){if(!EN||!el||el.nodeType!==1)return;for(const a of ['src','poster']){const v=el.getAttribute&&el.getAttribute(a);if(v){const n=asset(v);if(n!==v)el.setAttribute(a,n)}}}
function apply(root){if(!EN)return;root=root||document.body;if(!root)return;document.title=L(document.title.trim());
 const skip=el=>el.closest&&el.closest('#hkAdmin');
 root.querySelectorAll('img,video').forEach(swapEl);
 root.querySelectorAll('[aria-label],[alt],[placeholder],[title]').forEach(el=>{if(skip(el))return;for(const a of ['aria-label','alt','placeholder','title']){const v=el.getAttribute(a);if(v&&D[v.trim()])el.setAttribute(a,D[v.trim()])}});
 // whole-element HTML (paragraphs with <br>)
 root.querySelectorAll('p,h2,div,span,b,small,button,label,i').forEach(el=>{if(skip(el))return;if([...el.children].some(c=>c.tagName!=='BR'))return;const h=el.innerHTML.trim();if(h&&el.children.length&&D[h])el.innerHTML=D[h]});
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const ns=[];while(w.nextNode())ns.push(w.currentNode);
 ns.forEach(n=>{const p=n.parentNode;if(!p||skip(p)||p.tagName==='SCRIPT'||p.tagName==='STYLE')return;const t=n.nodeValue.trim();if(t&&D[t])n.nodeValue=n.nodeValue.replace(t,D[t])})}
// rewrite img/video sources as the parser creates them (avoids loading the Turkish art first)
if(EN&&window.MutationObserver){const mo=new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes){if(n.nodeType!==1)continue;if(n.matches&&n.matches('img,video'))swapEl(n);n.querySelectorAll&&n.querySelectorAll('img,video').forEach(swapEl)}});
 mo.observe(document.documentElement,{childList:true,subtree:true});document.addEventListener('DOMContentLoaded',()=>setTimeout(()=>mo.disconnect(),0))}
function set(l){if(l!=='tr'&&l!=='en')return;try{localStorage.setItem(KEY,l)}catch(e){}if(l!==lang)location.reload()}
window.HKI18N={lang,en:EN,L,asset,apply,set,D};window.TL=L;
})();
