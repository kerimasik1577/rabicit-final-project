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
