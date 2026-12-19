// Stable display order. Each of the first 18 stops uses three different photographs.
// Question rows: prompt, correct answer, two distractors, explanation.
function stop(key, name, panel, local, alt, rows) {
  return {key, name, panel, id: local ? 'local/'+local : 'plan/'+key, alt,
    questions: rows.map(([prompt, answer, b, c, why]) => ({prompt, answer, choices:[answer,b,c], why}))};
}
export const stops = [
  stop('kale','Ankara Kalesi',0,10,'Ankara Kalesi',[
    ["Kale surlarının hemen altındaki arazi nasıl görünüyor?","Dik ve kayalık","Düz ve kumlu","Sazlık ve sulak","Surlar, fotoğrafın solundaki sarp kayalıkların üzerinde yükseliyor."],
    ["Burcun duvarında taşların renkleri nasıl bir düzen oluşturuyor?","Açık ve koyu yatay sıralar","Tek renkli bir yüzey","Dikey mavi şeritler","Farklı tonlardaki taş sıraları burcun köşesini dönerek devam ediyor."],
    ["İç surların üst bölümündeki açıklıkların üst kenarı nasıl?","Kemerli","Üçgen","Düz ve yatay","Koyu renkli açıklıkların üstünde taşlar birer yay oluşturuyor."]
  ]),
  stop('kelime','Kelime Müzesi',1,0,'Kelime Müzesi',[
    ["Yuvarlak parçalarla yazılan metnin ilk satırında ne yazıyor?","O ÖYLE","O BÖYLE","ÖYLE Mİ","Açık renkli parçalar ilk satırda “O ÖYLE” sözünü oluşturuyor."],
    ["Sergi alanının ortasındaki dikey taşıyıcı hangi malzemeyle kaplı görünüyor?","Kırmızı tuğla","Beyaz mermer","Mavi çini","Dikdörtgen tuğlalar, cam bölmenin yanındaki sütunda açıkça görülüyor."],
    ["Alfabe panosunun altındaki vitrinde neler sergileniyor?","Yazılı kâğıtlar ve belgeler","Seramik vazolar","Metal paralar","Çerçevenin önündeki yatay yüzeyde açık renkli belgeler sıralanmış."]
  ]),
  stop('arslan','Arslanhane Camii',2,11,'Arslanhane Camii',[
    ["Ahşap tavanı taşıyan uzun direklerin gövdeleri nasıl?","Yuvarlak","Burgu biçimli","Yassı ve geniş","Direklerin silindirik gövdeleri üstte daha geniş başlıklara bağlanıyor."],
    ["Mihrapta geometrik desenlerin hemen üzerindeki yatay kuşakta ne var?","Hat yazısı","Çiçek resimleri","Hayvan figürleri","Turkuaz bordürler arasındaki yazı şeridi mihrabı boydan boya geçiyor."],
    ["Karşıdaki minarenin çevresini ne sarıyor?","İnşaat iskelesi","Ahşap balkonlar","Sarmaşıklar","Dikey ve yatay çubuklar minarenin etrafında bir iskele oluşturmuş."]
  ]),
  stop('erimtan','Erimtan Arkeoloji ve Sanat Müzesi',3,9,'Erimtan Arkeoloji ve Sanat Müzesi',[
    ["Loş salonda eserler nasıl öne çıkarılmış?","Aydınlatılmış cam vitrinlerle","Tavana asılan afişlerle","Yerdeki renkli oklarla","Koyu renkli salonun içinde ışık doğrudan vitrinlere yöneltilmiş."],
    ["Müzenin dış cephesinde hangi doku baskın?","Taş örgü","Parlak metal levha","Boyalı ahşap çıta","Farklı tonlardaki taşlar hem girişte hem yan duvarda görülüyor."],
    ["Duvardaki figürün hemen üstünde hangi küçük nesne asılı?","Mavi nazar boncuğu","Pirinç çan","Kırmızı fener","Taş nişin üst kenarında mavi, göz biçimli bir boncuk var."]
  ]),
  stop('anadolu','Anadolu Medeniyetleri Müzesi',4,7,'Anadolu Medeniyetleri Müzesi',[
    ["Metal eserde hayvan figürlerini üstten çevreleyen parça nasıl biçimlendirilmiş?","Burgu gibi kıvrılmış","Düz bir levha hâlinde","Kare kafes şeklinde","Üstteki yay boyunca birbirine dolanmış görünen metal şeritler uzanıyor."],
    ["Müzenin girişinin arkasında çatıda hangi biçim tekrarlanıyor?","Kubbe","Sivri kule","Üçgen alınlık","Ağaçların arasında yan yana yuvarlak kubbeler seçiliyor."],
    ["Sergilenen kabın omuz kısmındaki boya bezemesi nasıl?","Açılı ve paralel çizgiler","İç içe daireler","Çiçek demetleri","Koyu çizgiler kabın iki yanında yön değiştirerek köşeli desenler oluşturuyor."]
  ]),
  stop('cengel','Çengelhan Rahmi M. Koç Müzesi',5,8,'Çengelhan Rahmi M. Koç Müzesi',[
    ["Öndeki koyu renkli otomobilin arkasına ne takılmış?","Yedek tekerlek","Bagaj sandığı","Bisiklet taşıyıcı","Aracın arkasında mavi kapaklı yuvarlak yedek tekerlek görülüyor."],
    ["Hanın kemerli girişinin hemen üstünde hangi bölüm var?","Çok pencereli ahşap çıkma","Taş bir saat kulesi","Üstü açık teras","Ahşap çerçeveli pencereler girişin üzerindeki çıkma boyunca sıralanıyor."],
    ["Avludaki masaların üstüne gün ışığı nereden geliyor?","Şeffaf çatıdan","Zemindeki camlardan","Duvarın dibindeki menfezlerden","Üst kat kemerlerinin üzerinde ışığı geçiren geniş bir çatı görülüyor."]
  ]),
  stop('sulu','Suluhan',6,3,'Suluhan',[
    ["Suluhan avlusunun ortasındaki küçük yapıya nasıl ulaşılıyor?","Merdivenle","Asma köprüyle","Yürüyen bantla","Sol taraftaki korkuluklu basamaklar ortadaki yapıya çıkıyor."],
    ["Üst kattaki kemerlerin hemen altında alt katı ne örtüyor?","Eğimli bir sundurma","Renkli bir cam kubbe","Düz bir beton teras","Dükkânların üzerinde avlu boyunca uzanan eğimli örtü görülüyor."],
    ["Çarşı geçidinde ürünlerin yerleşimi nasıl?","Geçidin iki yanında","Yalnız ortada tek bir tezgahta","Tamamı kapalı dolaplarda","İki yandaki tezgâhlar arasında dar bir yürüme alanı kalmış."]
  ]),
  stop('cukur','Çukurhan',7,0,'Çukurhan',[
    ["Çukurhan’ın üst katında pencereler arasındaki eğik ahşaplar hangi şekli oluşturuyor?","Üçgen","Daire","Kemer","Çapraz ahşaplar dikey parçalarla birleşerek üçgenler oluşturuyor."],
    ["Sokaktan bakıldığında Çukurhan’ın üst katı boyunca ne tekrarlanıyor?","Ahşap çerçeveli pencereler","Yuvarlak taş balkonlar","Üçgen çatı pencereleri","Uzun cephenin üst katında benzer boyda pencereler sıralanıyor."],
    ["Hisar Kapısı’ndan Çukurhan’a bakarken hanın cephesini hangi biçimde bir açıklık çerçeveliyor?","Üstü kemerli bir geçit","Tam daire biçiminde bir pencere","Üçgen bir çatı aralığı","Karanlık geçidin aydınlık ucunda kemerin altında Çukurhan’ın ahşap cephesi seçiliyor."]
  ]),
  stop('gate','Kale Meydanı',8,0,'Kale Meydanı',[
    ["Kaleye giriş için fotoğrafta nereden geçiliyor?","Kulenin sağındaki kemerli kapıdan","Kulenin tepesindeki açıklıktan","Soldaki otoparktan","Yayaların önünde durduğu geniş kemer surların içinden geçiş sağlıyor."],
    ["Ağaçların arkasındaki kulenin zaman gösteren parçası ne biçimde?","Daire","Üçgen","Dikdörtgen","Üstteki açıklıkların hemen altında yuvarlak bir saat kadranı var."],
    ["Saat kulesinin altındaki burç ile sağındaki burcun ortak özelliği ne?","Kavisli taş duvarlar","Camla kaplı yüzeyler","Sivri külahlı çatılar","İki burcun da duvarı yol yönüne doğru yuvarlak bir çıkıntı yapıyor."]
  ]),
  stop('meclis','Kurtuluş Savaşı Müzesi (I. TBMM)',9,1,'Kurtuluş Savaşı Müzesi (I. TBMM)',[
    ["Birinci Meclisin önünde sağ alt köşede hangi tarihî araç görülüyor?","Tekerlekli bir top","At arabası","Buharlı lokomotif","Yeşil namlu ve büyük tekerlek topun ayırt edici parçaları."],
    ["Kıvrımlı saçağın altında yan yana kaç büyük kemerli pencere var?","Üç","İki","Dört","Ortadaki yüksek pencerenin iki yanında birer pencere bulunuyor."],
    ["Binanın yan cephesindeki kaldırım boyunca hangi yapı malzemesi belirgin?","İri taş bloklar","Renkli seramik levhalar","Ahşap kütükler","Alt duvarda üst üste sıralanmış dikdörtgen taşlar görülüyor."]
  ]),
  stop('cumhuriyet','Cumhuriyet Müzesi (II. TBMM)',10,2,'Cumhuriyet Müzesi (II. TBMM)',[
    ["İkinci Meclisin ana girişinin üstünde kaç büyük sivri kemer görünüyor?","Üç","Beş","Bir","Ortadaki kapının üzerinde bir, iki yanında da birer kemer var."],
    ["Tarihî salondaki koltuk grubunun üstünde ne asılı?","Çok kollu avize","Duvar saati","Küre biçimli tek lamba","Salonda tavandan sarkan avizenin pek çok aydınlatma kolu var."],
    ["Cumhurbaşkanlığı salonundaki koyu renkli panonun merkezinde hangi hayvan motifi var?","Uzun kuyruklu kuş","Kanatlı at","Yeleli aslan","Dalın üzerinde duran kuşun kuyruğu panonun altına doğru uzanıyor."]
  ]),
  stop('bayram','Hacı Bayram-ı Veli Camii ve Türbesi',11,4,'Hacı Bayram-ı Veli Camii ve Türbesi',[
    ["Meydanın üzerindeki uzun minarenin gövdesinde hangi bölüm dışa taşıyor?","Şerefe","Ana giriş kapısı","Kiremitli çatı","Şerefe, minarenin gövdesini çevreleyen dar balkondur."],
    ["Tuğla cephede alt kattaki geçitlerle üst kattaki pencereler arasında nasıl bir fark var?","Alt geçitler daha geniş","Üst pencereler daha geniş","Hepsi aynı genişlikte","Geniş kemerli geçitlerin üzerinde daha dar pencere açıklıkları sıralanıyor."],
    ["Caminin içinde ortadaki büyük avizenin arkasında hangi bölüm var?","Mihrap","Avlu kapısı","Şadırvan","Ortadaki avize, kıble duvarındaki süslü mihrabın önünde görülüyor."]
  ]),
  stop('augustus','Augustus Tapınağı',12,5,'Augustus Tapınağı',[
    ["Tapınağın iki yüksek duvarı arasında ne görülüyor?","Gökyüzüne açılan dar bir boşluk","Ahşap kanatlı bir kapı","Renkli camlı bir pencere","Sol taraftaki dikey açıklıktan gün ışığı geçiyor."],
    ["Duvardaki soluk harfler nasıl sıralanmış?","Yatay satırlar hâlinde","İç içe halkalar hâlinde","Tek bir dikey sütunda","Taşın orta kısmında birbirini izleyen ince yazı satırları seçiliyor."],
    ["Tapınak duvarının üstünde hangi iki unsur birlikte görülüyor?","Minare ve metal iskelet","Saat kulesi ve bayrak","Kubbeler ve bacalar","Solda ince bir minare, duvarın üstünde metal bir taşıyıcı sistem var."]
  ]),
  stop('hamam','Ulus · Antik Hamam',13,6,'Ulus · Antik Hamam',[
    ["Hamamın tabanında çok sayıda küçük tuğla destek nasıl dizilmiş?","Düzenli sıralar hâlinde","Yalnız kenarlarda tek sıra","Birbirine bitişik tek duvar olarak","Aralıklı ayaklar, sıcak havanın döşeme altında dolaşmasına imkân veriyordu."],
    ["Kazı alanında eski bölümlerin sınırlarını ne belirginleştiriyor?","Alçak taş duvarlar","Yüksek ahşap çitler","Boyalı yol çizgileri","Taş sıralarının yön değiştirdiği yerlerde eski mekânların planı okunabiliyor."],
    ["Alçak kalıntıların arkasında bugünkü kente ait hangi yapılar yükseliyor?","Çok katlı binalar","Bir su kemeri","Ahşap yel değirmenleri","Arka plandaki yüksek binalar antik kalıntılarla aynı karede."]
  ]),
  stop('hamamonu','Hamamönü Tarihi Konakları',14,12,'Hamamönü Tarihi Konakları',[
    ["Hamamönü evinde üst katın sokağa doğru taşan kapalı bölümüne ne denir?","Cumba","Avlu","Sundurma","Pencereli çıkma üst katı genişleten bir cumba örneği."],
    ["Meydanın solunda bankların arkasında hangi yapı yükseliyor?","Saat kulesi","Taş köprü","Çeşme","Kulenin üst kısmında yuvarlak saat kadranı görülüyor."],
    ["Eğimli sokakta açık renkli evlerin altında ne görülüyor?","Sokağa açılan dükkânlar","Kapalı garajlar","Sıra sıra sütunlar","Sağdaki dükkânların ürünleri ve tabelaları sokağa bakıyor."]
  ]),
  stop('tacettin','Tacettin Dergâhı',15,13,'Tacettin Dergâhı',[
    ["Mehmet Âkif Ersoy Evi’nin giriş kapısı fotoğrafta nerede?","İki pencerenin sağında","İki pencerenin arasında","İki pencerenin solunda","Koyu renkli kapının solunda aynı boyda iki pencere var."],
    ["Taceddin Sultan Camii’nde mihrabın sağındaki merdivenli bölümün adı ne?","Minber","Şadırvan","Mahya","Hutbe okunan minbere korkuluklu basamaklarla çıkılıyor."],
    ["Taceddin Sultan Türbesi’nde ön plandaki sandukanın örtüsü hangi renk?","Yeşil","Beyaz","Kırmızı","Avizenin altındaki sanduka yeşil bir örtüyle kaplı."]
  ]),
  stop('ulucanlar','Ulucanlar Cezaevi Müzesi',16,14,'Ulucanlar Cezaevi Müzesi',[
    ["Cezaevi binasının üst kat pencerelerinin üst kenarları nasıl?","Kemerli","Üçgen","Düz ve yatay","Üst sıradaki pencereler yuvarlak kemerlerle sonlanıyor."],
    ["Koğuşta yatakların yerleştirilme biçimi ne?","İki katlı ranzalar","Tek kişilik yer yatakları","Tavana asılı hamaklar","Metal çerçeveler üst üste iki yatak taşıyor."],
    ["Dar koridorun sol tarafında hangi unsur tekrarlanıyor?","Hücre kapıları","Açık balkonlar","Geniş vitrinler","Kalın kapılar aynı duvar boyunca art arda dizilmiş."]
  ]),
  stop('ulus','Ulus Meydanı ve Anafartalar',17,0,'Ulus Meydanı ve Anafartalar',[
    ["Zafer Anıtı’nın en üstündeki figür neyin üzerinde?","At","Savaş arabası","Kaya","Atatürk heykelinin altında atın gövdesi ve bacakları seçiliyor."],
    ["Meydanın geniş açıdan görünümünde anıtın çevresinde ne var?","Taşıt yolu ve yüksek binalar","Yalnızca ağaçlar","Bir göl ve iskele","Anıt, yol ve çok katlı kent yapılarıyla çevrili."],
    ["Kaidenin önündeki askerin elinde hangi uzun nesne var?","Tüfek","Kürek","Meşale","Asker figürünün yanından yukarı doğru uzanan tüfeğin namlusu görülüyor."]
  ]),
  stop("kina","Kınacızade Konağı",18,null,"Konağın ahşap çıkmalı cephesi",[
    ["Kınacızade ilk olarak hangi amaçla kullanıldı?","Konut","Kervansaray","Banka","Konak bir Ankara eviydi."],
    ["Konak hangi yüzyılın sonundan kalma?","19. yüzyıl","16. yüzyıl","13. yüzyıl","Yapının tarihi 1800’lerin sonuna uzanıyor."],
    ["Konak hangi sokakta yer alıyor?","Kale Kapısı","Türkocağı","Depo","Konağın adresi Kale Kapısı Sokak 28."]
  ]),
  stop("pilav","Pilavoğlu Hanı",19,null,"Pilavoğlu Hanı’nın açık avlusu",[
    ["Pilavoğlu Hanı’nda hangi ürünleri görmeyi beklersin?","El işleri","Tren motorları","Tıbbi malzeme","Handa el sanatı ürünleri satılıyor."],
    ["Pilavoğlu Hanı’nın çatısında hangi malzeme kullanılmış?","Kiremit","Cam levha","Çadır bezi","Kiremitler çatıyı yağıştan korur."],
    ["Pilavoğlu Hanı’nda duvara yatay yerleştirilen ahşap elemana ne denir?","Hatıl","Kubbe","Sütun başlığı","Hatıllar duvar örgüsünü bağlar."]
  ]),
  stop("pul","PTT Pul Müzesi",20,null,"Pul Müzesi’nin giriş kapısı",[
    ["Pul Müzesi’nin binasında eskiden ne vardı?","Banka","Darphane","Hamam","Bina Emlak ve Eytam Bankası için yapıldı."],
    ["PTT Pul Müzesi hangi yıl açıldı?","2013","1926","1881","Restorasyonun ardından 2013’te açıldı."],
    ["Pul koleksiyonculuğu hangi adla bilinir?","Filateli","Nümismatik","Epigrafi","Filateli posta pullarını ve posta tarihini konu alır."]
  ]),
  stop("etno","Ankara Etnografya Müzesi",21,null,"Etnografya Müzesi’nin kubbeli girişi",[
    ["Etnografya neyi inceler?","Toplumların yaşam biçimlerini","Gök cisimlerini","Kaya katmanlarını","Eşyalar ve gelenekler toplumsal yaşamı anlatır."],
    ["Etnografya koleksiyonunda giyim kuşamı hangi eser belgeler?","İşlemeli bir cepken","Sütun başlığı","Posta damgası","Cepken kısa bir üst giysisidir."],
    ["Ahşap bir yüzeyde kesici aletlerle desen oluşturma tekniği hangisi?","Oyma","Dokuma","Sırlama","Oyma işleminde malzemenin bir kısmı çıkarılır."]
  ]),
  stop("vakif","Ankara Vakıf Eserleri Müzesi",22,null,"Koleksiyondan geometrik desenli kilim",[
    ["Vakıf Eserleri Müzesi’nde hangi zanaatın örnekleri var?","Halı dokumacılığı","Saatçilik","Gemi yapımı","Koleksiyonda farklı Anadolu halıları bulunuyor."],
    ["Halının çevresini saran süslü şeride ne denir?","Bordür","Kubbe","Kitabe","Bordür orta alanı çevreler."],
    ["Halı koleksiyonunda hangi iki yöre temsil ediliyor?","Bergama ve Kırşehir","Londra ve Paris","Oslo ve Berlin","İki yöre de Anadolu’da dokuma merkezidir."]
  ]),
  stop("isbank","Türkiye İş Bankası İktisadi Bağımsızlık Müzesi",23,null,"Ulus’taki banka binasının tavanı",[
    ["İktisadi Bağımsızlık Müzesi hangi kurumun binasında?","Türkiye İş Bankası","PTT","Devlet Demiryolları","Bina bankanın genel müdürlüğüne ev sahipliği yaptı."],
    ["Müzenin adındaki iktisat ne demektir?","Ekonomi","Mimarlık","Arkeoloji","Sergiler ekonomi ve bankacılık tarihini ele alıyor."],
    ["Bankadaki kiralık kasaların amacı nedir?","Değerli eşyaları korumak","Para basmak","Pul tasarlamak","Kilitli bölmeler güvenli saklama sağlar."]
  ]),
  stop("palas","Ankara Palas Müzesi",24,null,"Cumhuriyet Caddesi’nden Ankara Palas",[
    ["Ankara Palas’ın karşısında hangi yapı var?","II. TBMM","Arslanhane Camii","Suluhan","İki yapı Cumhuriyet Caddesi’nde karşı karşıya."],
    ["Ankara Palas’ı hangi mimar tamamladı?","Kemalettin Bey","Mimar Sinan","Sedefkâr Mehmet Ağa","İlk tasarım Vedat Tek’e, tamamlanan proje Kemalettin Bey’e ait."],
    ["Ankara Palas ilk kez hangi yıl açıldı?","1928","1888","1968","Yapı Cumhuriyet’in ilk yıllarında hizmete girdi."]
  ]),
  stop("julian","Julianus Sütunu",25,null,"Julianus Sütunu ve çevresi, 2024",[
    ["Julianus Sütunu hangi olayla ilişkilendirilir?","İmparatorun Ankara ziyareti","İlk Meclisin açılışı","Kalenin onarımı","362 yılındaki ziyareti anmak için dikilmiş olabileceği düşünülüyor."],
    ["Sütunun en üstündeki süslü parçaya ne denir?","Başlık","Kaide","Eşik","Başlık gövdenin üzerinde bulunur."],
    ["Julianus Sütunu hangi meydanda?","Hükümet Meydanı","Kale Meydanı","Kızılay Meydanı","Sütun Ulus’taki Hükümet Meydanı’nda yer alır."]
  ])
];
export const byKey = new Map(stops.map(stop => [stop.key, stop]));
export const walkKeys = ['meclis','bayram','augustus','ulus','gate','kale','arslan','hamamonu'];
const aliases = [
  /ankara kalesi|iç kale/, /kelime müzesi/, /arslanhane|ahi şera/, /erimtan/, /anadolu medeniyetleri/,
  /çengelhan|rahmi m[.]? koç/, /suluhan|hasanpaşa hanı/, /çukurhan/, /kale meydanı/,
  /kurtuluş savaşı müzesi/, /cumhuriyet müzesi/, /hacı bayram.*cami/, /augustus tapınağı/,
  /roma hamamı|antik hamam/, /hamamönü/, /tacc?ettin derg/, /ulucanlar cezaevi/, /ulus meydanı|zafer anıtı/
];
export function forPlace(place) {
  return byKey.get(place.key) || stops.find(s => s.id === place.id) ||
    stops.find(s => s.name === place.name || aliases[s.panel]?.test((place.name || '').toLocaleLowerCase('tr-TR')));
}
