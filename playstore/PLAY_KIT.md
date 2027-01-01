# Hayvanları Kurtar – Google Play kiti (3.5.2, versionCode 1049, minSdk 24, targetSdk/compileSdk 36)
- AAB: VidaKurtar-3.5.2-play.aab (play flavor, package app.erol.vidakurtar, targetSdk 36, compileSdk 36)
- Upload key: upload-key/vidakurtar-upload.keystore, alias vidakurtar-upload, SHA-1 21:F5:83:1C:23:AC:B5:9E:B5:48:EB:88:28:88:D0:43:7A:A4:43:21. Şifre YALNIZCA upload-key/UPLOAD_KEY_SECRET.txt (gradle oradan okur). Kutu dışına yedekle.
- icon_512.png, feature_1024x500.png, screenshots/1-6.png (1080x2160, TR), aciklamalar.txt (TR+EN)
- Gizlilik: https://165-232-124-20.sslip.io/dl/hayvanlari-kurtar-gizlilik.html ([İLETİŞİM E-POSTASI] doldurulmalı)

## Flavor'lar
- side: sideload (REQUEST_INSTALL_PACKAGES + ApkInstallerPlugin, src/side). ./gradlew assembleSideRelease → app/build/outputs/apk/side/release/ (eski cincagirma release.keystore ile, vc 47).
- play: izin yok, ApkInstallerPlugin stub (src/play) sadece isPlay()/openStore() → market://details?id=app.erol.vidakurtar. ./gradlew bundlePlayRelease
- update.js: Play build'de version.json içindeki **playVersionCode** alanına bakar (yoksa popup çıkmaz). Play'e yeni sürüm çıkınca version.json'a "playVersionCode": <Play'deki vc> ekle; force:true ise Play kullanıcısına zorunlu popup → Play Store açılır. Sideload mantığı (versionCode/apkUrl/sha256) aynen.
- Play versionCode artık sideload vc'den BAĞIMSIZ (1047 Play'de kullanılmış). Kullanılanlar: 1047, 1048 (Play reddetti). Şu an 1049; bir sonraki Play sürümü >1049 olmalı (1050, 1051…). version.json "playVersionCode" her zaman Play'deki son vc ile aynı olmalı.

## İçerik derecelendirme notları
- Şiddet/korku/kumar yok; reklam YOK, satın alma YOK.
- Kullanıcı etkileşimi: EVET – online düello/takım maçı, hazır emoji tepkileri, canlı maç izleme; serbest metin sohbet yok (sadece admin→oyuncu özel mesaj ve admin duyurusu).
- Kullanıcı tarafından üretilen içerik: oyuncu adı (16 karakter) herkese görünür.
- Konum paylaşımı yok. Hedef kitle: 13+ önerilir (Aileler politikasından kaçınmak için; karakterler çocuksu olduğu için Play "çocuklara hitap ediyor" sorabilir).

## Data safety
- Toplanıyor: Kişisel bilgi > Ad (oyuncu takma adı) – uygulama işlevi; Kullanıcı kimlikleri (rastgele uid + bulut kodu) – işlev/hesap; Uygulama etkinliği > oyun içi etkileşim/skor – işlev; online durum.
- Paylaşılmıyor (Firebase/kendi sunucun "hizmet sağlayıcı" sayılır). Reklam ID yok, analitik/crash SDK yok, konum/e-posta/telefon yok.
- Şifreli aktarım: Evet (HTTPS). Silme: e-posta ile talep (URL: gizlilik sayfası).

## Android 15/16 edge-to-edge (targetSdk 36)
- MainActivity.applySafeInsets(): targetSdk>=35 ise WebView'e systemBars+displayCutout inset'i kadar padding (arka plan siyah). Sistem çubukları immersive gizli olduğundan pratikte sadece çentik/kamera boşluğu kadar pay kalır; çubuk kaydırılıp açılınca oyun altında kalmaz. Side build (targetSdk 34) bu koddan etkilenmez.
- Gerçek Android 15/16 cihazda/emülatörde TEST EDİLMEDİ (kutuda KVM yok).
- minifyEnabled false → R8 mapping dosyası yok/gerekmiyor.
