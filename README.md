# TaskFlow Web

Canlı demo: https://aslicakir.github.io/taskflow-web/

React ile geliştirilen, görevleri planlamaya yardımcı olan web uygulaması.

## Özellikler

- Görev ekleme, listeleme, düzenleme ve onayla silme
- Yapılacak, devam ediyor ve tamamlandı durumları
- Öncelik ve bitiş tarihi belirleme
- Türkçe karakterleri destekleyen arama ve öncelik filtresi
- Pano ve liste görünümü; bugün ve tamamlanan görevler
- Mobil uyumlu arayüz ve ilerleme özeti
- LocalStorage ile tarayıcıda kalıcı kayıt

İlk açılışta beş örnek görev gösterilir. Veriler yalnızca kullanılan tarayıcıda saklanır; farklı cihazlar arasında eşitlenmez. Tarayıcı verileri temizlenirse görevler kaybolur. Backend bağlantısı veya kullanıcı hesabı gerektirmez.

## Çalıştırma

Node.js 20.19+ veya 22.12+ gereklidir.

```sh
npm ci
npm run dev
```

```sh
npm test
npm run build
npm run preview
```

`src/components` ortak arayüz bileşenlerini, `src/pages` ana sayfayı, `src/lib` görev ve kayıt işlemlerini içerir. Netlify için derleme komutu `npm run build`, yayın klasörü `dist` olarak ayarlanmıştır.

## Doğrulama

Beş otomatik test; görev oluşturma, veri doğrulama, filtreleme, boş liste, bozuk kayıt ve depolama hatalarını denetler. Tarayıcıda ekleme, düzenleme, durum değiştirme, silme ve sayfa yenilendikten sonra kayıtların korunması kontrol edildi. 390 piksel mobil görünümde yatay taşma görülmedi. Üretim derlemesi başarılıdır.

## Ekran görüntüleri

![Masaüstü görev panosu](docs/desktop.jpg)

![Mobil görev panosu](docs/mobile.jpg)

Geliştiren: Aslı Çakır
