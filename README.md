# Hayvanları Kurtar (Save the Animals)

Hayvanları Kurtar (iç adı **VidaKurtar**), vidalı bulmacaları fizikle birleştiren bir Android oyunudur. Oyuncu, cam tüplere sıkışmış hayvanları kurtarmak için doğru vidaları doğru sırayla söker, çubukları düşürür ve yolu açar. Oyun HTML, CSS ve JavaScript ile yazılmıştır; fizik için Planck.js, Android paketi için Capacitor 6 kullanılır. Türkçe ve İngilizce dil desteği vardır. Reklam ve uygulama içi satın alma yoktur.

- **Paket adı:** \`app.erol.vidakurtar\`
- **Android namespace:** \`app.cincagirma.app\` (eski proje adından kalmıştır)
- **Son sürüm:** **3.5.2**
- **Yedek tarihi:** 1 Ocak 2027

## Son sürüm: 3.5.2

| Dağıtım | versionCode | Android sürümleri | İmza | Bu depodaki paket |
|---|---|---|---|---|
| \`side\` (doğrudan indirilen APK) | **47** | minSdk 22, targetSdk 34 | \`android/app/release.keystore\` | \`VidaKurtar-3.5.2-51b84b39.apk\` |
| \`play\` (Google Play) | **1049** | minSdk 24, targetSdk 36 | \`playstore/upload-key/vidakurtar-upload.keystore\` | \`playstore/VidaKurtar-3.5.2-play.aab\` |

İki paket de aynı oyun sürümüdür (3.5.2). \`playstore/PLAY_KIT.md\` dosyasına göre Google Play'in versionCode numarası doğrudan dağıtılan APK'dan bağımsızdır. Notta "Kullanılanlar: 1047, 1048 (Play reddetti)" yazmaktadır; mevcut Play kodu 1049'dur ve sonraki Play sürümü 1049'dan büyük olmalıdır.

- **side:** Uygulama içinden APK indirip kurabilir (\`REQUEST_INSTALL_PACKAGES\`, \`android/app/src/side\`).
- **play:** Uygulama kurma izni istemez; güncellemelerde Google Play sayfasını açar (\`android/app/src/play\`). Sunucudaki güncelleme dosyasında \`playVersionCode\` alanını kontrol eder.
- APK SHA-256: \`51b84b399db347cf3eeaa9f8d1cc1837610758cb86034854721c94bc68fa010e\`
- \`publish/VidaKurtar-latest.apk\`, aynı 3.5.2 APK'sının birebir kopyasıdır.

### 3.5.2 değişiklikleri

\`PROGRESS_352.md\` dosyasına göre bunlar performans iyileştirmeleridir:

- Menü başlığındaki parlama animasyonu yalnızca CSS \`transform\` kullanacak şekilde değiştirildi.
- Menü başka bir ekranla kaplandığında veya uygulama arka plana geçtiğinde menü animasyonları duraklatılır.
- Takım maçı bekleme ekranında sunucu sorgulama aralığı 6 saniyeye çıkarıldı.
- \`publish/version.json\`: "Performans iyileştirmesi: menüdeki takılmalar giderildi, oyun ve geri tuşu daha akıcı." Güncelleme zorunlu (\`force: true\`) olarak yayımlanmış; ilerleme notuna göre yayımlanma saati yaklaşık 17:38.

Not: Doğrudan dağıtılan 3.5.2 APK'sındaki \`update.js\`, Google Play güncelleme desteği eklenmeden önceki hâldedir. \`www/update.js\` ve Play AAB dosyası güncel Play desteğini içerir.

### Oyun özellikleri

- Harita üzerinde ilerlenen Macera Modu; her bölümde bir hayvan kurtarılır.
- Giderek zorlaşan Sonsuz Mod.
- 2 saniyelik süre içinde yapılan kombine hamleler (KOMBO x2–x5).
- Çevrimiçi bire bir düello, hazır emoji tepkileri ve canlı maç izleme.
- 2'ye 2 Takım Düellosu.
- Arkadaşlar, günlük görevler, Pazar turnuvası, haftalık ve genel sıralama.
- Kurtarılan hayvanlar galerisi ve koleksiyon.
- Kodu kullanarak ilerlemeyi başka telefona taşıyan bulut yedekleme.
- Yönetici duyuruları ve yöneticiden oyuncuya özel mesajlar.

## Google Play durumu

Kayıtlara göre oyun, Kasım 2026'da Google Play'de **kapalı test** aşamasındaydı ve herkese açık mağaza sayfası yoktu: [kapalı test bağlantısı](https://play.google.com/apps/testing/app.erol.vidakurtar). Bu yedekte daha yeni bir Play Console durum kaydı yoktur. Üretim sürümünün herkese açıldığına dair bir doğrulama yapılmadı.

## Klasör yapısı

| Yol | İçerik |
|---|---|
| \`www/\` | Güncel oyun kodu, görseller, sesler, yazı tipleri ve kütüphaneler |
| \`android/\` | Android / Capacitor projesi, Gradle dosyaları, Java eklentileri |
| \`server*/\` | Python canlı servis kodu; en yenisi \`server340/hk_api.py\` |
| \`publish/\` | Yayımlanan sürüm bilgisi (\`version.json\`) ve son APK |
| \`playstore/\` | Google Play AAB, mağaza görselleri, açıklamalar, gizlilik politikası ve yükleme anahtarı |
| \`database.rules.json\` | Firebase Realtime Database kuralları |
| \`admin304.mjs\`, \`ld.mjs\`, kökteki diğer \`*.mjs\` | Yönetim, test ve ekran görüntüsü betikleri |
| \`tools*/\`, \`t309/\`, \`t320/\` | Yardımcı araçlar ve testler |
| \`art3/\`, \`res_v160_backup/\` | Görsel çalışmaları ve eski Android kaynakları |
| \`ref/\`, \`ref2/\` … \`ref7/\` | Referans görseller, videolar ve görsel işleme betikleri |
| \`shots/\`, \`shots320/\` … \`shots352/\`, kökteki görseller | Ekran görüntüleri ve karşılaştırmalar |
| \`bug/\` | Gecikme hatasına ait video kaydı |
| \`send22/\` | Paylaşım için hazırlanmış görseller |
| \`game-v*.js\`, \`legacy2x/\`, \`www_v*_backup/\` | Eski oyun sürümlerinin kaynakları |
| \`PROGRESS_*.md\` | Sürüm bazında geliştirme notları |
| \`vida-kurtar-hotfix/\` | Eski **3.0.6.1** (versionCode 37) düzeltme sürümünün ayrı Android projesi |

Eski APK sürümlerinden 3.0.8 ile 3.5.2 arasındakiler [eroltc/VidaKurtar](https://github.com/eroltc/VidaKurtar) deposunda bulunur. Bu deponun boyutunu sınırlamak için eski APK'lar bu yedeğe alınmadı.

Bu yedeğe \`node_modules\`, derleme çıktıları, Python önbelleği ve GitHub sınırı nedeniyle 95 MB'ı aşan iki dosya alınmadı: \`ref6/Digen_image_1792271557039.jpeg\` ve \`ref6/mb/alpha.npy\`. Bunlar yedeğin alındığı bilgisayarda \`/workspace/vida-kurtar\` altında duruyor.

## Derleme

Gerekenler: Node.js ve npm, **JDK 17**, Android SDK (**compileSdk 36**, Platform 36, Build Tools), Gradle 8.2.1 (Gradle Wrapper ile gelir), Android Gradle Plugin 8.2.1 ve Capacitor 6.2.1.

Ana depo kökünden:

\`\`\`bash
npm ci

# Güncel web dosyalarını Android projesine aktar.
# APK'ya gerekmeyen www/shots ekran görüntüleri dışarıda bırakılır.
python3 - <<'PY'
import os, shutil
for name in os.listdir("www"):
    if name == "shots":
        continue
    src = os.path.join("www", name)
    dst = os.path.join("android/app/src/main/assets/public", name)
    if os.path.isdir(src):
        shutil.copytree(src, dst, dirs_exist_ok=True)
    else:
        shutil.copy2(src, dst)
PY

# Android SDK yolunu tanımla (örnek)
echo "sdk.dir=$HOME/Android/Sdk" > android/local.properties

cd android
./gradlew assembleSideRelease   # APK: app/build/outputs/apk/side/release/
./gradlew bundlePlayRelease     # AAB: app/build/outputs/bundle/playRelease/
\`\`\`

Kayıtlı Capacitor yapılandırması \`android/app/src/main/assets/capacitor.config.json\` dosyasındadır ve web dizini olarak \`dist\` gösterir. Proje kökünde ayrı bir Capacitor yapılandırma dosyası bulunmadığı için yukarıdaki doğrudan kopyalama yöntemi kullanıldı. Capacitor senkronizasyonu yapılacaksa kökte \`appId: app.erol.vidakurtar\` ve \`webDir: dist\` içeren bir yapılandırma oluşturup oyun dosyalarını \`dist/\` içine koymak gerekir.

Web sürümünü yerel olarak çalıştırmak için:

\`\`\`bash
python3 -m http.server 8000 --directory www
\`\`\`

## Sunucu ve arka uç

- **Canlı servis:** \`https://165-232-124-20.sslip.io/api/hk\`
  - Python standart kütüphanesiyle yazılmış servis (\`server340/hk_api.py\`). Sunucuda \`127.0.0.1:8096\` (\`HK_PORT\`) üzerinde çalışır; notlara göre servis adı \`hk-api\`, kurulum yolu \`/opt/hk-api/hk_api.py\`.
  - Veriler varsayılan olarak \`/var/lib/hk-api/\` altında tutulur (\`state.json\`, \`hk_x.json\`, \`hk_cloud.json\`, \`hk_team.json\`). Canlı oyuncu verileri bu yedekte yoktur.
  - Uç noktalar (taban adrese eklenir):
    - Bağlantı ve kullanıcı: \`/hello\`, \`/beat\`, \`/bye\`, \`/name\`
    - Düello: \`/duel/poll\`, \`/duel/online\`, \`/duel/invite\`, \`/duel/answer\`, \`/duel/cancel\`, \`/duel/sync\`, \`/duel/leave\`, \`/duel/live\`, \`/duel/watch\`, \`/duel/emo\`
    - Takım: \`/duel/team/state\`, \`/duel/team/invite\`, \`/duel/team/answer\`, \`/duel/team/cancel\`, \`/duel/team/queue\`, \`/duel/team/disband\`, \`/duel/team/sync\`, \`/duel/team/leave\`
    - Sosyal: \`/duel/lb\`, \`/duel/friend\`, \`/duel/friends\`, \`/duel/tour\`
    - Bulut: \`/duel/cloud/code\`, \`/duel/cloud/push\`, \`/duel/cloud/peek\`, \`/duel/cloud/restore\`
    - Yönetici: \`/admin/online\`, \`/admin/msg\`, \`/admin/ann\`, \`/admin/ann/clear\`
- **Firebase Realtime Database:** \`https://vidakurtar-default-rtdb.europe-west1.firebasedatabase.app\` (proje \`vidakurtar\`). Sıralama ve çevrimiçi durum için kullanılır; yapılandırma \`www/lb-config.js\`, kurallar \`database.rules.json\`.
- **Güncelleme bilgisi:** \`https://raw.githubusercontent.com/eroltc/VidaKurtar/main/version.json\`
- Eski 2.x sürümlerinde DreamLo sıralama servisi de kullanılmıştır.
- **Gizlilik politikası:** \`https://165-232-124-20.sslip.io/dl/hayvanlari-kurtar-gizlilik.html\`

Servisi yerel başlatmak için: \`python3 server340/hk_api.py\`.

## Hassas dosyalar

Bu yedek, proje sahibinin isteğiyle hassas dosyaları da içerir. **Depo herkese açık olduğu sürece aşağıdaki dosyalar herkes tarafından okunabilir.**

| Dosya | İçerik |
|---|---|
| \`ADMIN_PASSWORD.txt\` | Yönetici paneli parolası |
| \`ld.mjs\` | Yönetici parolasını test girdisi olarak içerir (8. satır) |
| \`playstore/upload-key/vidakurtar-upload.keystore\` | Google Play yükleme anahtarı (alias \`vidakurtar-upload\`) |
| \`playstore/upload-key/UPLOAD_KEY_SECRET.txt\` | Google Play yükleme anahtarının parolası; Gradle buradan okur |
| \`android/app/release.keystore\` | Doğrudan dağıtılan APK'ların imza anahtarı (alias \`cincagirma\`) |
| \`android/app/build.gradle\` | \`release\` imza yapılandırmasında doğrudan dağıtım anahtarının parolası yazılıdır |
| \`vida-kurtar-hotfix/android/app/release.keystore\` | Eski düzeltme sürümündeki aynı doğrudan dağıtım anahtarı |
| \`vida-kurtar-hotfix/android/app/build.gradle\` | Eski düzeltme sürümünün imza parolası |
| \`www/lb-config.js\` | Firebase istemci yapılandırması ve Firebase web API anahtarı; aynı yapılandırma Android varlıklarında, eski \`www_v*_backup/\` klasörlerinde ve hotfix projesinde de bulunur |

Yönetici betikleri: \`admin304.mjs\`, \`ld.mjs\`. Sunucudaki yönetici yetkisi, \`server340/hk_api.py\` içinde yönetici hesabına bağlanan cihaz anahtarıyla kontrol edilir.

## Sürüm geçmişi

| Sürüm | versionCode | Değişiklikler |
|---|---|---|
| 2.x | — | Eski oyun kodu \`legacy2x/\` ve \`game-v*.js\` içinde. 2.0.9: Sonsuz Mod'da tüp dolmadan oyunun bitmesi ve görülen vidaların renginin değişmesi düzeltildi; başlangıç biraz zorlaştırıldı. |
| 3.0.x | — | Dikey oynanış ve fizik tabanlı oyun alanına geçildi. 3.0.6.1 düzeltme sürümü \`vida-kurtar-hotfix/\` içinde (versionCode 37). |
| 3.1.0 | — | Çevrimiçi düello altyapısı (\`/duel/*\`, 3.1.0 ve sonrası). |
| 3.2.0 | 42 | Emojiler ve düello sıralaması, arkadaşlar, günlük görevler, koleksiyon ve turnuva. |
| 3.3.0 | 43 | Canlı düelloları izleme, izleyici sayısı ve bulut yedekleme/geri yükleme. |
| 3.4.0 | 44 | 2'ye 2 Takım Düellosu: lobi, takım davetleri, dört bölmeli maç ekranı ve sonuçlar. |
| 3.5.0 | 45 | KOMBO zinciri ve efektleri; hareketli, parlayan menü başlığı. |
| 3.5.1 | 46 | Sol üstteki profil rozeti küçültüldü. |
| 3.5.2 | 47 (Play: 1049) | Menü animasyonları ve takım bekleme sorguları için performans iyileştirmeleri. |

Ayrıntılar için ilgili \`PROGRESS_320.md\`, \`PROGRESS_330.md\`, \`PROGRESS_340.md\`, \`PROGRESS_350.md\`, \`PROGRESS_351.md\` ve \`PROGRESS_352.md\` dosyalarına bakın.
