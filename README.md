# RabiCit · Ankara Kalesi gezi planlayıcısı

[GitHub Pages](https://kerimasik1577.github.io/rabicit-final-project/)

## Gezi planla

Ana ekran `index.html` süre, başlangıç, ilgi alanı, ulaşım, yürüyüş tercihi ve her duraktaki
ziyaret süresine göre düzenlenebilir bir gezi oluşturur. Varsayılan Ulus yürüyüşü
Kelime Müzesi, Arslanhane Camii, Erimtan ve Ankara Kalesi’ni 90 dakikaya sığdırır.
Örnekte 28 dakika yol ve 60 dakika ziyaret öngörülür. Her gezi kalede biter.
Duraklar bölümünden ek bir yer sabitlenebilir. Seçimler süreye sığmazsa
gereken en kısa süre gösterilir.

- **Rotamı oluştur** ile seçimler doğrulanarak `radar.html` adresine taşınır.
  Numaralı duraklar, gezi özeti ve simülasyon aynı plandan üretilir.
- **Başlat** ile simülasyon varsayılan 20x hızda başlar. Her ara ziyarette
  otomatik durur. **Sürdür** geziye devam eder. **Düzenle** seçimlere geri döner.
- **Yakındakiler** radarı, **Gezim** planı açar. Doğrudan serbest kullanım için
  [Yürüyüş radarı](https://kerimasik1577.github.io/rabicit-final-project/radar.html).
- Yer imi, yalnızca seçimleri bu tarayıcının localStorage alanına yazar.
  GPS başlangıcı isteğe bağlıdır ve koordinatlar plan bağlantısına veya
  kaydedilen tercihlere eklenmez. Sekmede sessionStorage kullanılır.
  Harita, yakındaki noktalar ve yaya tarifi için aşağıdaki dış servisler kullanılır.

### Modelin sınırları

`planner/plan.mjs` temaya göre sıralı durak kümelerini karşılaştırır.
Kale ve sabit durak korunur. Süreye sığan en çok durağı, eşitlikte tema
önceliklerini seçer. Yürüyüş süresi kuş uçuşu mesafeden 76 m/dk hızla,
kısa seçenekte 1,20 ve sakin senaryoda 1,47 yol katsayısıyla tahmin edilir.
Doğrudan Ulus–Kale örneği proje tanıtımındaki 13 ve 19 dakikayı kullanır.
Haritadaki kesikli çizgi şematik bir simülasyondur. Sakin seçeneği anlık
yaya sayımı ya da en sakin sokağın doğrulanmış hesabını yapmaz.
Otobüs ve otomobil için Ulus’tan örnek 7 dakikalık aktarım varsayılır.
Gerçek sefer, trafik, park, bekleme, müze saatleri ve dönüş yolculuğu süreye
katılmaz. GPS ile **Buraya yürü** ayrı bir yaya tarifi ister.

Örnek güzergâhlar Grup 05 proje tanıtımından ve mevcut Altındağ kataloğundan
uyarlanmıştır. Ek konumlar © [OpenStreetMap katkıcıları](https://www.openstreetmap.org/copyright)
(ODbL), Mapcarta üzerinden
[Kelime](https://mapcarta.com/W874846758),
[Arslanhane](https://mapcarta.com/W363095476),
[Erimtan](https://mapcarta.com/W871035195),
[Anadolu Medeniyetleri](https://mapcarta.com/34821044),
[Çengelhan](https://mapcarta.com/W874846748) ve
[Çukurhan](https://mapcarta.com/tr/N10778181412).
Kapak illüstrasyonu proje için yapay zekâyla oluşturulmuştur.

### Kontroller

Node.js 20 veya üzeriyle proje kökünde `node --test tests/*.test.mjs` çalıştırın.
Testler 2.880 tercih birleşimini, süre ve durak sınırlarını, parametre doğrulamasını,
duraklarda beklemeyi ve serbest simülasyonu kontrol eder.

## Serbest radar

RabiCit, Ulus Meydanı’ndan Hamamönü’ne kadar uzanan demo rotasında bir yayayı
simüle eder. Radarın yarıçapı **1.000 m**. Mesafeler kuş uçuşu hesaplanır.
Yürüyüş duraklatılıp aynı noktadan sürdürülebilir. 1x yaklaşık 1,45 m/s’dir.
Konumu GPS ile almak veya haritadan seçmek de mümkündür.

Yakına giren noktalar haritada belirir. Otomatik bilgi kartları sırayla açılır
ve beş saniye sonra kapanır. İmleç veya listedeki kart seçilerek bilgi yeniden
açılabilir. Doluluk, Ankara yerel saatine, haftanın gününe ve mekân türüne göre
hesaplanan simülasyon tahminidir.

## Çalıştırma

```sh
python3 -m http.server 8000
```

Tarayıcıda `http://localhost:8000` adresini açın. Overpass API için anahtar
veya `.env` gerekmez. Harita katmanları ve Overpass için internet bağlantısı
gerekir. Overpass erişilemezse uygulama mevcut noktaları veya yerel Altındağ
listesini gösterir.

## Dosyalar

- `index.html` ve `planner/` — gezi ayarları, süre modeli, kayıtlar ve harita aktarımı
- `radar.html` ve `radar/radar.css` — mevcut turist arayüzü, hız kontrolü ve kartlar
- `radar/app.mjs` — GPS, manuel konum, filtreler ve arayüz güncellemeleri
- `radar/map.mjs` — Leaflet katmanları, yaya, çember, imleçler ve bilgi kartı sırası
- `radar/simulation.mjs` ve `radar/route.mjs` — animasyon döngüsü, rota ve yerel veri
- `radar/places.mjs` — Overpass sorguları, önbellek, Haversine ve doluluk tahmini

Rota bölgesindeki OpenStreetMap noktaları oturum başında toplu yüklenir.
Bölge dışındaki GPS ve manuel konumlar için 1.000 m sorgusu, sorgu merkezinden
en az 125 m uzaklaşıldığında yenilenir. Ekrandaki noktalar her iki modda da
yayanın mevcut konumundan 1.000 m ile filtrelenir.

## Müze ziyaret saatleri

Müze kartları ve harita bilgi kutuları varsa bugünkü ziyaret saatini, gişe
kapanışını ve açık/kapalı durumunu Ankara saatine göre gösterir. Açık müzeler
filtresi, şu anda ziyaretçi kabul ettiği doğrulanabilen müzeleri listeler.

`radar/museum-hours.mjs` yedi müzenin ziyaret programını ve kaynaklarını
içerir. Geçici kapanışlar işlenir. Yılı belirtilmeyen kapanış duyuruları
teyit gerektirir. Saat verisi bulunmayan müzelerde açık/kapalı tahmini
gösterilmez. Saatler 13 Aralık 2026’da kontrol edildi. Türk resmî takvimi
için [2026–2027 akademik takvimi](https://oidb.ankara.edu.tr/wp-content/uploads/sites/91/2026/06/2026-2027_Yili_Akademik_Takvimi-SON.pdf#page=10)
kullanıldı.

## GPS ile yaya rotası

**Konum al**, cihazın konumunu haritada izler ve seçilen mekâna yaya rotası
çizer. Henüz hedef seçilmediyse yakındaki ziyaret edilebilir bir durak,
yakında uygun bir durak yoksa Ulus Meydanı seçilir. Bir mekân kartındaki
**Buraya yürü** düğmesi doğrudan o hedef için konum alır.

Başlangıç ve hedef koordinatları FOSSGIS’in OpenStreetMap tabanlı OSRM
yaya sunucusuna gönderilir. Yanıttaki yürüyüş seçenekleri arasından en
kısa olanı gösterilir ve konum en az 50 m değiştiğinde rota yeniden
hesaplanabilir. Harita verisinde bulunmayan anlık yol ve geçit koşulları
rota hesabına yansımaz. Rota servisi için API anahtarı gerekmez.
