# Kasa Görüntüsü → Excel (Android)

Kasa ekran görüntüsünü telefonda okuyup aynı görünümde Excel'e çeviren uygulama.
**Giriş, hesap ya da internet gerekmez; ücretsizdir.**

- Yazıları telefonun kendi metin tanıma motoru (Google ML Kit, cihaz üzerinde) okur
- Hücre çizgilerini, arka plan ve yazı renklerini, birleşik başlıkları görüntüden çıkarır
- Toplam ciroyu ve kasa eksik/fazla satırını bulup üstte gösterir
- Her hücreye dokunup düzeltebilirsin
- Excel'i "Telefona kaydet" ile seçtiğin klasöre yazar ya da WhatsApp/Drive'a paylaşır
- Birden fazla görüntü seçilirse her biri ayrı sayfa olur

Not: Claude'daki sürüm görüntüyü yapay zekâyla okuyor ve kasa farkını kendisi hesaplıyordu.
Bu sürümde okuma cihaz üzerinde yapılır; kasa farkı ekrandaki satırdan alınır, hesaplanmaz.

## APK

`main` dalına her gönderimde GitHub Actions APK'yı derler ve deponun
**Releases** bölümüne `KasaExcel.apk` olarak koyar.

## Geliştirme

Sayfa `web/kasa.html` içindedir. Değiştirince `npm run html` çalıştır (src/kasaHtml.ts yenilenir).
