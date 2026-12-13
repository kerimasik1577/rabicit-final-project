# RabiCit · Altındağ Yürüyüş Radarı

[GitHub Pages](https://kerimasik1577.github.io/rabicit-final-project/)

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

- `index.html` ve `radar/radar.css` — mevcut turist arayüzü, hız kontrolü ve kartlar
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
