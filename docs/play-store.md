# Play Store yayın hazırlığı

Sportner'ın Google Play sürecinde doldurulacak her alan. Sırayla gidilebilir.

---

## 1. Uygulamayı oluştur

Play Console > **Uygulama oluştur**

| Alan | Değer |
|---|---|
| Uygulama adı | `Sportner` |
| Varsayılan dil | `Türkçe (tr-TR)` |
| Uygulama mı oyun mu | Uygulama |
| Ücretsiz / ücretli | **Ücretsiz** (sonradan ücretliye çevrilemez) |

Paket adı build'den gelir, elle girilmez: `com.yagizerdenler.sportner`

---

## 2. Mağaza listesi metinleri

**Nereden:** sol menü > **Kullanıcı sayısını artırın** > Mağaza varlığı >
Mağaza girişleri > Varsayılan mağaza girişi. ("Mağaza varlığı"nı üst seviyede
arama, o başlık altta.) Diller üstteki seçiciden; **her dil ayrı kaydedilir.**

### Uygulama adı (30 karakter)

```
Sportner
```

### Kısa açıklama (80 karakter)

```
Yakınındaki spor etkinliklerini bul, katıl, yeni spor arkadaşları edin.
```

71 karakter. Arama sonuçlarında ve uygulama kartında görünen tek satır bu —
en çok okunan metin burası.

### Tam açıklama (4000 karakter)

3 Ara 2026'da güncellendi: sona "HANGİ SPORLAR VAR?" bölümü eklendi (Play tam
açıklamayı indeksliyor; padel, pickleball, squash gibi aranan ve rekabeti az
terimler hiç geçmiyordu). İngilizce metinde başlıklar gövdeye yapışıktı,
satır sonları geri kondu.

**Türkçe (1884 karakter):**

```
Sportner, birlikte spor yapacak insan bulmanı sağlayan bir topluluk uygulaması.

Halı saha maçına bir kişi mi eksik? Sabah koşusuna eşlik edecek biri mi arıyorsun? Yeni taşındığın şehirde basketbol oynayacak kimse mi tanımıyorsun? Sportner tam bunun için.

YAKININDAKİ ETKİNLİKLERİ KEŞFET
Haritada ya da listede, konumuna en yakın etkinlikleri gör. Spor dalına, tarihe, seviyeye ve kalan kontenjana göre filtrele. İlgini çekeni bul, tek dokunuşla katıl.

KENDİ ETKİNLİĞİNİ OLUŞTUR
Sahayı ayarladın ama kadro eksik mi? Etkinliğini oluştur, kontenjanı ve süreyi belirle, katılımcıları onayla. Kimin geleceğini önceden bil.

SEVİYENE UYGUN İNSANLARLA OYNA
Her spor dalı için kendi seviyeni belirle: yeni başlayan, orta, ileri, uzman ya da profesyonel. Etkinlikler seviyeye göre filtrelenir — ne çok zorlanırsın ne de sıkılırsın.

TOPLULUĞUNU KUR
Birlikte oynadığın insanları arkadaş olarak ekle, profillerini gör, mesajlaş. Etkinlik sonrası değerlendirme bırak, kendi puanını yükselt. Güvenilir oyuncular öne çıkar.

KULÜPLER
Düzenli etkinlik yapan bir grubun mu var? Kulübünü oluştur, üyelerini topla, tüm etkinliklerini tek yerden yönet.

ANILARI SAKLA
Etkinlik albümlerine fotoğraf ekle, sahadan kareleri paylaş. Akışta topluluğun ne yaptığını takip et.

HER ŞEYDEN HABERDAR OL
Katıldığın etkinliğin saati mi değişti, biri seni arkadaş olarak mı ekledi, etkinliğine yeni katılımcı mı geldi — anında bildirim alırsın.

HANGİ SPORLAR VAR?
Futbol ve halı saha, basketbol, voleybol, plaj voleybolu, hentbol, tenis, masa tenisi, badminton, padel, pickleball, squash, koşu, bisiklet, yüzme, doğa yürüyüşü, tırmanış, kayak, snowboard, fitness, CrossFit, pilates, yoga, dans, boks, kickboks, judo, jiu-jitsu, karate, golf, okçuluk, bowling, dalış, yelken, kürek, rugby ve e-spor. Listede olmayan bir şey mi yapıyorsun? "Diğer" seçeneğiyle kendi etkinliğini açabilirsin.

Sportner ücretsizdir.
```

**İngilizce (1814 karakter):**

```
Sportner is a community app that helps you find people to play sports with.

One player short for tonight's football match? Looking for someone to join your morning run? New in town and don't know anyone who plays basketball? That's what Sportner is for.

DISCOVER EVENTS NEARBY
See the events closest to you on a map or in a list. Filter by sport, date, skill level and remaining spots. Find one you like and join with a single tap.

CREATE YOUR OWN EVENT
Booked the pitch but still short on players? Create your event, set the capacity and duration, and approve who joins. Know exactly who is coming.

PLAY WITH PEOPLE AT YOUR LEVEL
Set your own level for each sport: beginner, intermediate, advanced, expert or professional. Events are filtered by level, so you are never out of your depth or bored.

BUILD YOUR COMMUNITY
Add the people you play with as friends, view their profiles and chat. Leave a rating after an event and build up your own. Reliable players stand out.

CLUBS
Got a group that plays regularly? Create a club, gather your members and manage all your events in one place.

KEEP THE MEMORIES
Add photos to event albums and share moments from the pitch. Follow what your community is up to in the feed.

STAY IN THE LOOP
Event time changed, someone added you as a friend, a new player joined your event — you get a notification right away.

WHICH SPORTS?
Football, basketball, volleyball, beach volleyball, handball, tennis, table tennis, badminton, padel, pickleball, squash, running, cycling, swimming, hiking, climbing, skiing, snowboarding, fitness, CrossFit, pilates, yoga, dance, boxing, kickboxing, judo, jiu-jitsu, karate, golf, archery, bowling, diving, sailing, rowing, rugby and esports. Doing something that isn't on the list? Create your own event under "Other".

Sportner is free.
```

---

## 3. Görsel varlıklar

| Varlık | Boyut | Zorunlu | Not |
|---|---|---|---|
| Uygulama simgesi | 512 × 512 PNG | Evet | 32-bit, alfa kanallı |
| Öne çıkan grafik | 1024 × 500 PNG/JPG | Evet | Mağaza başlığında görünür — 3 Ara 2026'da yenilendi, aşağıya bak |
| Telefon ekran görüntüsü | en az 2, en fazla 8 | Evet | 16:9 veya 9:16, kısa kenar ≥ 320px |
| 7" tablet | — | Hayır | iPad desteğini kapattık, atla |
| 10" tablet | — | Hayır | Atla |

App Store için hazırladığın iPhone ekran görüntüleri burada da kullanılabilir,
Play boyut konusunda Apple'dan esnek. Öne çıkan grafik yeni hazırlanmalı —
Apple'da karşılığı yok.

---

## 4. Data safety formu

**Uygulama içeriği > Veri güvenliği**

Tüm veri türleri için ortak cevaplar:

- Veriler aktarım sırasında şifreleniyor mu? → **Evet** (tüm trafik HTTPS)
- Kullanıcılar verilerinin silinmesini isteyebilir mi? → **Evet** (uygulama
  içinde hesap silme var)
- Veri üçüncü taraflarla **paylaşılıyor mu**? → **Hayır**
  (Supabase ve Railway bizim adımıza işlem yapan hizmet sağlayıcılar;
  Google'ın tanımına göre bu "paylaşım" değil)

### Toplanan veriler

| Kategori | Tür | Zorunlu? | Amaç |
|---|---|---|---|
| Kişisel bilgiler | Ad | Zorunlu | Uygulama işlevi, hesap yönetimi |
| Kişisel bilgiler | E-posta adresi | Zorunlu | Hesap yönetimi, iletişim |
| Kişisel bilgiler | Kullanıcı kimlikleri | Zorunlu | Uygulama işlevi |
| Kişisel bilgiler | Diğer (biyografi, cinsiyet, doğum tarihi, şehir) | **İsteğe bağlı** | Uygulama işlevi |
| Konum | Yaklaşık konum | İsteğe bağlı | Uygulama işlevi (yakındaki etkinlikler) |
| Konum | Hassas konum | İsteğe bağlı | Uygulama işlevi (harita, mesafe sıralaması) |
| Fotoğraf ve video | Fotoğraflar | İsteğe bağlı | Uygulama işlevi (profil, albüm, gönderi) |
| Mesajlar | Diğer uygulama içi mesajlar | İsteğe bağlı | Uygulama işlevi |
| Uygulama etkinliği | Uygulama içi etkileşimler | Zorunlu | Uygulama işlevi |

Cinsiyet ve doğum tarihini **isteğe bağlı** işaretlemek önemli — Apple'ın
5.1.1(v) reddini kapatırken bu alanları opsiyonel yaptık, form da bunu
yansıtmalı.

### Hesap silme bağlantısı

Google, hesap oluşturulabilen uygulamalarda **uygulamayı indirmeden
erişilebilen bir web sayfası** istiyor. Uygulama içi hesap silme tek başına
yetmiyor.

```
https://sportner.app/hesap-silme/
```

Sayfa `sportner-site` içinde hazırlandı: uygulama içi kapatma adımları,
e-postayla tam silme talebi, silinen / anonimleştirilen / saklanan verilerin
listesi ve 30 günlük sonuçlandırma süresi yer alıyor. **Site yeniden
dağıtılmadan bu adres canlı olmaz.**

---

## 5. İçerik derecelendirmesi

Anketi doldururken verilecek cevaplar:

- Kullanıcılar birbiriyle **iletişim kurabiliyor** → Evet (mesajlaşma, yorum)
- Kullanıcılar **konumlarını paylaşabiliyor** → Evet
- **Kullanıcı tarafından oluşturulan içerik** var → Evet (gönderi, fotoğraf, biyografi)
- Şiddet, cinsellik, kumar, uyuşturucu, korkutucu içerik → Hayır
- Dijital satın alma → Hayır

Bu cevaplarla Türkiye'de muhtemelen **12+** veya **16+** çıkar. Kullanıcı
içeriği ve mesajlaşma olduğu için moderasyon araçlarının (şikayet, engelleme)
uygulamada bulunduğundan emin ol — Google bunu ayrıca sorabiliyor.

---

## 6. Hedef kitle

**Uygulama içeriği > Hedef kitle ve içerik**

Yaş grubu olarak yalnızca **18 ve üzeri** seçilmesini öneriyorum.

Sebep: 13-17 aralığını işaretlersen uygulama Google'ın **Families Policy**
kapsamına giriyor. Bu da ek gereklilikler demek — reklam ağı kısıtları,
çocuklara uygun tasarım beyanı, ek inceleme. Konum paylaşan ve yabancılarla
buluşmaya yönlendiren bir uygulamada bu kapsamın dışında kalmak hem daha
hızlı hem daha güvenli.

---

## 7. Uygulama erişimi

**Uygulama içeriği > Uygulama erişimi**

"Tüm işlevler kısıtlama olmadan kullanılabilir" **değil** — giriş gerekiyor.
Apple'a verdiğin reviewer hesabının aynısını gir:

- Kullanıcı adı / e-posta: _(Apple'a verdiğin demo hesap)_
- Şifre: _(aynısı)_
- Talimat: Giriş yaptıktan sonra ana akışta etkinlikler listelenir.

---

## 8. Gizlilik politikası

**Mağaza ayarları > Gizlilik politikası**

```
https://sportner.app/gizlilik/
```

Apple'a verilen adresin aynısı. Gizlilik politikasının 6. bölümü artık
hesap silme sayfasına bağlanıyor.

---

## 9. Kapalı test (üretim erişiminin ön koşulu)

Bireysel geliştirici hesabı olduğu için üretime çıkmadan önce zorunlu:

- **12 test kullanıcısı**, kesintisiz **14 gün** boyunca kayıtlı kalmalı
- Sayı 12'nin altına düşerse sayaç sıfırlanır
- 14 gün dolduktan sonra "üretim erişimi" başvurusu yapılır
- Google başvuruyu değerlendirirken test sürecindeki kullanımı ve geri
  bildirimleri de inceliyor — testerların uygulamayı gerçekten açması önemli

Testerları e-posta listesi ya da Google Grubu ile davet edebilirsin. Gmail
adresi şart.

---

## 10. AAB build

Play Store APK değil **AAB** istiyor. `preview` profili APK üretiyor,
`production` profili AAB:

```bash
npx eas build --platform android --profile production
```

İlk yüklemeden sonra yapılacak: Google, uygulamayı kendi imzasıyla yeniden
imzalıyor (Play App Signing). Bu imzanın **SHA-1**'ini
`Play Console > Test ve yayınla > Uygulama bütünlüğü` altından alıp
**Google Cloud projesi 1000243667995** içindeki Android OAuth istemcisine
eklemek gerekiyor. Aksi halde mağazadan inen sürümde Google ile giriş
çalışmaz — geliştirme imzasıyla çalışması yanıltmasın.

### SHA-1'ler eklendi (1 Kas 2026)

Yapıldı. Sayfa taşındı: artık `Google Play ile korunanlar > Uygulama
imzalama` altında. Bulamazsan Play Console'un üst aramasına "imzalama" yaz —
Google bu sayfayı sık taşıyor.

Google Cloud'daki Android OAuth istemcisinde SHA-1 alanı **tek**; ikinci bir
parmak izi aynı istemciye eklenemiyor, aynı paket adıyla yeni istemci açmak
gerekiyor. Projede şu an üç Android istemcisi var:

| İstemci | Hangi imza | Ne zaman devreye girer |
|---|---|---|
| Sportner Android | EAS yükleme anahtarı | EAS'ten indirilen APK doğrudan kurulursa |
| Sportner Android (Play) | Play uygulama imzalama anahtarı | Mağazadan inen her sürüm (dahili/kapalı test dahil) |
| Sportner Android Debug | Yerel hata ayıklama anahtarı | `expo run:android` |

Play'deki "önceki uygulama imzalama anahtarları" listesinde 16 Eki 2026
tarihli bir kayıt duruyor ama yükleme tabanı %0 — kimse o anahtarla
imzalanmış sürümü kullanmıyor, dikkate alınmadı.

---

## 11. Konum izinleri beyanı (3 Ara 2026)

**Uygulama içeriği > Tamamlanması gerekenler > Konum izinleri.** Son tarih
28 Oca 2027; doldurulmazsa **uygulama güncellemeleri yayınlanamaz.**

Pakette yalnızca ön plan konumu var — `ACCESS_FINE_LOCATION` ve
`ACCESS_COARSE_LOCATION`. `ACCESS_BACKGROUND_LOCATION` yok, bu yüzden
Google'ın video kanıtı istediği uzun yoldan geçilmiyor.

Verilen cevaplar:

| Alan | Cevap |
|---|---|
| Arka plan konumu | Hayır |
| Kullanıcıya yönelik özellik | Yakın çevrede ara + Kullanıcı tarafından konum etiketleme |
| Navigasyon | İşaretlenmedi — "yol tarifi" koordinatı harici haritaya devrediyor, cihaz konumunu okumuyoruz |

Beyanda dayanak olan teknik gerçekler (`use-user-location.ts`):

- Tek seferlik okuma (`getCurrentPositionAsync`), `watchPositionAsync` yok
- `Accuracy.Balanced` — en yüksek hassasiyet istenmiyor
- İzin reddedilirse uygulama çalışmaya devam eder, liste tarihe göre sıralanır

## 12. SYSTEM_ALERT_WINDOW manifest'ten çıkarıldı

1.0.4 (vc 2) paketinde `SYSTEM_ALERT_WINDOW` vardı. React Native bunu yalnızca
**debug** manifest'inde tanımlıyor (geliştirici menüsü); release derlemeye
sızmıştı. Uygulama bu izni hiç kullanmıyor ama mağaza sayfasında "Diğer
uygulamaların üzerinde göster" olarak görünüyor ve Google bunu hassas sayıyor.

`app.json > expo.android.blockedPermissions` ile engellendi; prebuild manifeste
`tools:node="remove"` yazıyor, izin kaynağı ne olursa olsun siliniyor.

**Bir sonraki build'de doğrula:** development build'de geliştirici menüsü ve
kırmızı hata ekranı hâlâ açılıyor mu (RN bazı Android sürümlerinde bu izni
kullanıyor). Bozulursa tek satır geri alınır.

Not: manifest'teki `android.permission.DUMP` bir `uses-permission` değil; Play
Core'un modül kurulum receiver'ındaki `android:permission` özelliği, yani
"bu receiver'ı ancak DUMP yetkisi olan tetikleyebilir" koruması. Talep edilen
bir izin değil, dokunulmayacak.

## 13. Öne çıkan grafik (3 Ara 2026)

Eskisi düz zemin üzerinde logo, isim ve slogandan ibaretti; arama sonuçlarında
uygulamanın ne yaptığına dair hiçbir ipucu vermiyordu.

Yenisi "deste" tasarımı: sağda dört spor kartı yelpaze gibi açılıyor, her
kartta spor adı ve "3 yer kaldı" gibi bilgi var; solda logo, başlık ve spor
listesi. Etkinlik paylaşım kartıyla aynı dil.

Kartlardaki fotoğraflar uygulamanın **kendi** spor kapakları (Supabase
`sport-covers` kovası, `/api/sports` yanıtındaki `coverImageUrl`) — stok
görsel değil, kullanıcının uygulamada gördüğü kareler.

Seçim gerekçesi: bu grafik arama sonuçlarında küçük görünüyor. O boyutta
fotoğraf ağırlıklı tasarımlar bulanık bir dokuya dönüşüyor; kart formu ise
küçükken bile "liste/etkinlik" olarak okunuyor.

Tasarım dosyaları: oturumun tasarım kanvasında (Ö1 kolaj, Ö2 deste, Ö3 şerit).
