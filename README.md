# RabiCit · Ankara Kalesi gezi planlayıcısı

[GitHub Pages](https://kerimasik1577.github.io/rabicit-final-project/)

## Gezi planla

Ana ekran `index.html` süre, başlangıç, ilgi alanı, ulaşım, yürüyüş tercihi ve her duraktaki
ziyaret süresine göre düzenlenebilir bir gezi oluşturur. Varsayılan Ulus yürüyüşü
Kelime Müzesi, Erimtan, Arslanhane Camii ve Ankara Kalesi’ni 90 dakikaya sığdırır.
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

### Gezi sırasında yeniden planlama

[90 dakikalık örneği aç](https://kerimasik1577.github.io/rabicit-final-project/radar.html?start=ulus&hour=15&minutes=90&stay=15&theme=kale&mode=walk&path=short).
**Gezim → Rotamı yeniden planla** ile kalan dakikayı, ziyaret süresini,
sabit durağı ve yol tercihini değiştir. **Durak önerileri** aynı önizlemede
alternatifleri gösterir. Yürüyüş sırasında açarsan simülasyon durur.
**Vazgeç** planı olduğu gibi bırakır. **Sürdür** ile yürüyüşe devam edebilirsin.

- Simülasyonda gidilen yol 76 m/dk üzerinden hesaplanır. Varılan durakların
  planlanan ziyaret süreleri ve başlamış aktarma düşülür. Uzayan ziyaretleri
  gecikme düğmeleriyle bildir veya kalan süreyi doğrudan gir (0–240 dk).
  Örnekte ilk durak Kelime Müzesi’nden sonra 61 dk kalır. 20 dk gecikmede
  Erimtan ve Kale 38 dk sürer. Arslanhane’yi sabitlersen en az 44 dk gerekir.
- GPS takibinde geçen gerçek süre kullanılır. Ziyaret ettiğin yerleri kendin
  işaretleyebilirsin. Bir yerin yakınından geçmek ziyaret sayılmaz. Canlı
  konum 35 metreden çok değişirse önizlemeyi yeniden aç. Başlangıç en yakın
  ağ noktasına taşınır. Yaya ağına 100 metreden uzakta işlem yapılmaz.
- Öneriler mevcut konuma kuş uçuşu 1 km içinde, yaya ağına en çok 50 m uzaklıkta
  ve quiz içeriği olan yerel katalog noktalarından gelir. Yeni müze önerileri
  için bugünkü tahmini varış, gişe ve kapanış saatleri kontrol edilir.
  Bilinmeyen saatler belirtilir. Mevcut plandaki olası kapanışlar uyarı verir.
  Mekân doluluğu tahmini şimdi çıkıldığındaki varışa, sokak yoğunluğu seçilen
  saate dayanır. En fazla üç ek durak seçebilirsin.
- [Yeniden planlama](planner/replan.mjs) mevcut durakların göreli sırasını korur.
  Dinamik programlama, ek duraklar için olası konumları ve çıkarılabilecek
  ziyaretleri aynı sokak ağı üzerinde karşılaştırır. Kale en sonda kalır.
  Sabit durak ve seçilen ekler korunur. Süreye sığan en çok ziyaret, eşitlikte
  seçilen yol tercihi için en az yürüyüş mesafesi hedeflenir. Ek süreler tüm
  duraklar korunarak hesaplanır. Süre yetmezse gerekli alt sınır gösterilir.
- **Yeni rotayı uygula** ile harita, simülasyon ve quiz sırası birlikte değişir.
  Son onaylanan rota, başlangıç ağ düğümü ve tamamlanan duraklar sekmenin
  sessionStorage alanında tutulur. Yenileme bu rotayı başından açar.
  Bağlantı ilk planı paylaşır. GPS koordinatları bağlantıya yazılmaz.

### [Kültür pasaportu](https://kerimasik1577.github.io/rabicit-final-project/#pasaport)

18 durakta birer temsili çizim ve üçer soru bulunur. Çizimler yapay zekâyla
üretildi. Mimari ayrıntıları ve eserleri birebir belgelemeyi amaçlamaz.
Planlı gezide ara duraklarda ve son durakta quiz kendiliğinden açılır.
Quizi kapatıp geziye devam edebilirsin. Serbest yürüyüşte **Quiz** ile
ilgili durağa geçebilirsin. Pasaporttan konum izni vermeden de oynayabilirsin.

Her soruyu bir kez yanıtla. Üçüncü yanıt, sonucu bu tarayıcıda saklar.
Yarım kalan denemeler sayılmaz. Aynı denemede üç doğru bir damga ve
bir temsili %10 restoran kuponu kazandırır. Kuponların ticari geçerliliği
ve nakit değeri yoktur. Yeni denemeler ilk kazanım tarihini değiştirmez.
Site verileri silinirse ilerleme kaybolur. Depolama engelliyse sonuçlar
yalnızca mevcut sayfada tutulur. Konum veya hesap bilgisi saklanmaz.

Soru ve çizim eşleştirmeleri [soru bankasında](culture/bank.mjs),
puan ve kayıt kuralları [ilerleme modülünde](culture/progress.mjs) bulunur.
İçerik için başvuru bağlantıları [Zafer Anıtı](https://www.altindag.gov.tr/ulus-ataturk-heykeli),
[Augustus Tapınağı](https://turkishmuseums.kprod.kultur.gov.tr/museum/detail/1946-ankara-augustus-tapinagi/1946/1)
ve [hamam örenyeri](https://muze.gov.tr/muze-detay?DistId=MRK&SectionId=ROM02).

### Sokak ağı ve ısı haritası

Yaya ağı 19 Aralık 2026 tarihinde [OpenStreetMap](https://www.openstreetmap.org/copyright)
verisinden çıkarıldı. 4.949 düğüm ve 5.362 sokak kesimi içerir. Bu türetilmiş veri tabanı
[ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) kapsamında sunulur.
[Veri dosyası](planner/streets.mjs) ve [üretim betiği](scripts/streets.py) herkese açıktır.
Ağı güncellemek için proje kökünde Python 3 ile `python3 scripts/streets.py` çalıştırın.
Çıktıyı `export default ` önekiyle `planner/streets.mjs` olarak kaydedin ve testleri çalıştırın.
Actions altında **Build Ankara pedestrian network** aynı JSON dosyasını üretebilir.

1. `planner/network.mjs` ortak OSM düğümlerinden bağlantı kurar. Yaya erişim
   kısıtlarını, bazı engelleri ve yayaya özel tek yönleri dikkate alır.
   Başlangıç ve duraklar ana ağın en yakın düğümüne bağlanır. GPS başlangıcı
   bu ağdan 100 metreden uzaksa planlayıcı yeni başlangıç ister.
2. Dijkstra kısa rotada kesim uzunluğunu, sakin rotada uzunluğu
   `1 + 1,6 × (yoğunluk / 100)²` ile çarparak elde edilen maliyeti en aza indirir.
   Puan, kesim yoğunluklarının mesafeyle ağırlıklı ortalamasıdır. Yoğunluk
   puanını düşürmeyen alternatiflerde kısa güzergâh kullanılır.
3. `planner/plan.mjs` temaya uygun ziyaret sıralarını karşılaştırır. Son durak
   Kale’dir. Sabitlenmiş durak korunur. Önce süreye sığan durak sayısı,
   ardından tema önceliği, ardından yol maliyeti değerlendirilir. Haritadaki
   iki seçenek aynı durak sırasına aittir. Süre aşımı ayrıca gösterilir.
   Yürüyüş süresi toplam sokak uzunluğunun 76 m/dk hıza bölünmesiyle tahmin edilir.
4. Isı haritası seçilen Ankara saatine, yol sınıfına ve dokuz odak çevresindeki
   örnek yoğunluğa dayanır. Güncel yaya sayımı yoktur. Yeşil düşük, kırmızı yüksek
   tahmindir. Mekânların doluluk etiketleri ayrı bir tahmin kullanır.
5. Kapalı geçitler, eğim, kaldırım durumu ve bina girişleri eksik olabilir.
   Otobüs ve otomobil için Ulus’tan 7 dakikalık örnek aktarım kullanılır.
   Harita aktarma sonrasındaki yürüyüşü gösterir. Trafik, park, bekleme,
   müze saatleri ve dönüş süresi hesaba dahil edilmez.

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

Konum yaya ağından en çok 45 m, hedef en çok 50 m uzaktaysa ve aralarında
bağlantı varsa önce yerel ağda yol hesaplanır. Aksi durumda başlangıç
ve hedef koordinatları FOSSGIS’in OpenStreetMap tabanlı OSRM
yaya sunucusuna gönderilir. Yanıttaki yürüyüş seçenekleri arasından en
kısa olanı gösterilir ve konum en az 50 m değiştiğinde rota yeniden
hesaplanabilir. Harita verisinde bulunmayan anlık yol ve geçit koşulları
rota hesabına yansımaz. Rota servisi için API anahtarı gerekmez.
