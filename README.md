# PATİ İZİ: Yavruları Kurtar · PAW TRAIL: Kitty Escape

Android için sevimli, dikey ekranda tek parmakla oynanan kedi bulmaca oyunu.
Anne kediyi kaydırarak yürütün; yavrular onun izinden bir "kedi treni" gibi gelir.
Hepsini sıcak kedi evine ulaştırın.

## Telefonda deneme

* **APK (Android uygulaması):** Bu dala her gönderimde GitHub otomatik olarak bir
  test APK'sı üretir. GitHub'da **Releases** bölümünde en yeni
  "Pati İzi test sürümü" kaydındaki `.apk` dosyasını telefonunuza indirip açın.
  (Android "bilinmeyen kaynaklar" izni isteyebilir.)

## İçerik

* 60 bölüm, 6 bölge (Sıcacık Ev, Minik Bahçe, Eski Kütüphane, Şirin Dükkân, Yağmurlu Sokak, Yıldızlı Park)
* Yönlü geçitler (21+), anahtar ve kilitli kapılar (31+)
* Geri al, onaylı yeniden başlat, ipucu (sonraki hamleyi gösterir)
* Yıldızlar, Pati Parası, Kedi Evi ve eşyalar, günlük bulmaca, başarılar
* Türkçe / İngilizce, müzik / ses / titreşim ayarları, cihazda kayıt
* İnternetsiz oynanır; reklamlar yalnızca Android uygulamasında, Google **test** reklam kimlikleriyle

## Geliştirici notları

| Komut | Ne yapar |
| --- | --- |
| `node tools/verify-levels.js` | 60 bölümü çözer, kuralları ve 3 yıldız sınırlarını doğrular |
| `node tools/generate-levels.js` | Bölümleri yeniden üretir (`www/js/levels.js`) |
| `node tools/make-icons.js` | Uygulama simgesi ve açılış görsellerini çizer |
| `npx cap sync android` | Oyunu Android projesine kopyalar (Node 24 gerekir) |

Oyun kodu `www/` klasöründedir (saf HTML/CSS/JavaScript, harici kütüphane yok).
Tüm çizimler ve sesler kodla üretilir; yazı tipi Baloo 2 (SIL Open Font License).

### Yayınlamadan önce yapılması gerekenler

1. AdMob hesabı açıp gerçek uygulama ve reklam kimliklerini girin:
   `android/app/src/main/res/values/strings.xml` (`admob_app_id`) ve
   `www/js/platform.js` (`ADS` ayarları, `TESTING: false`).
2. Google Play için gizli bir yükleme anahtarı (upload key) oluşturup `release` derlemesini onunla imzalayın.
   `android/test-signing/` içindeki anahtar yalnızca test içindir.
3. Gizlilik politikası sayfası hazırlayın (reklam kullanıldığı için Play Store ister).
4. Satın alma (reklamsız sürüm, kedi görünümleri) henüz yoktur; oyunda bu düğmeler gösterilmez.
