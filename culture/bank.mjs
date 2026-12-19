// Each entry references one panel in the two nine-panel illustration sheets.
// Question rows: prompt, correct answer, two distractors, explanation.
function stop(key, name, panel, local, alt, rows) {
  return {key, name, panel, id: local ? 'local/'+local : 'plan/'+key, alt,
    questions: rows.map(([prompt, answer, b, c, why]) => ({prompt, answer, choices:[answer,b,c], why}))};
}
export const stops = [
  stop('kale','Ankara Kalesi',0,10,'Kayalık tepedeki mazgallı surlar, aşağıda evler ve önde farklı motifler taşıyan taşlar.',[
    ['Kale için bu tepenin seçilmesi savunmaya nasıl katkı sağlar?','Yaklaşanları uzaktan görmeyi sağlar','Suya ulaşmayı kolaylaştırır','Yamaçtaki yolları kısaltır','Yükseklik, çevredeki yolları ve yaklaşanları gözlemlemeyi kolaylaştırır.'],
    ['Duvarın üstündeki dişli sıra nasıl kullanılmış olabilir?','Siperin arkasından çevreyi gözetmek için','Çatının kiremitlerini tutmak için','Avluda yağmur suyu biriktirmek için','Yüksek parçalar koruma sağlar, aralıklar dışarıyı görmeye imkân verir.'],
    ['Öndeki bezemeli taş daha eski bir yapıdan alınmışsa ona ne denir?','Devşirme taş','Kilit taşı','Temel taşı','Başka bir yapıdan alınıp yeniden kullanılan parçaya devşirme malzeme denir.']
  ]),
  stop('kelime','Kelime Müzesi',1,0,'A, Ğ ve S harflerinin büyük modelleri ile açık ve kapalı kitaplar.',[
    ['Çizimdeki hangi harfin üzerinde bir yay var?','Ğ','Ş','Ö','G üzerindeki yay, Türkçedeki yumuşak g harfini oluşturur.'],
    ['Ortadaki harf hangi sözcükte kendinden önceki ünlüyü uzatır?','Dağ','Dal','Dam','Dağ sözcüğünün sonundaki ğ, önceki ünlünün uzamasını sağlar.'],
    ['Açık kitapta “kale” sözcüğünün hangi dilden geldiğini arıyorsun. Hangi kaynağı seçersin?','Köken bilgisi sözlüğü','Yazım kılavuzu','Eş anlamlılar sözlüğü','Etimoloji, sözcüklerin kökenini ve zaman içindeki değişimini araştırır.']
  ]),
  stop('arslan','Arslanhane Camii',2,11,'Halı döşeli salonda ahşap direkler, kirişler, turkuaz bir niş ve sağda basamaklı ahşap bölüm.',[
    ['Tavanın yükünü zemine aktaran uzun direklerde hangi malzeme öne çıkıyor?','Ahşap','Mermer','Tuğla','Arslanhane, ahşap direkli cami mimarisinin Ankara’daki örneklerinden biridir.'],
    ['Turkuaz desenlerle çevrili nişin adı nedir?','Mihrap','Minber','Şadırvan','Mihrap, camide kıble yönünü gösteren duvar nişidir.'],
    ['Görevli hutbe okumak için çizimde nereye çıkar?','Sağdaki basamaklı minbere','Ortadaki mihraba','Sütunların arasındaki halıya','Minber, hutbe okumak için kullanılan basamaklı bölümdür.']
  ]),
  stop('erimtan','Erimtan Arkeoloji ve Sanat Müzesi',3,9,'Vitrinin önünde profilden insan başları taşıyan üç sikke, arkada renkli cam kaplar.',[
    ['Ön sıradaki küçük yuvarlak eserler hangi gruba girer?','Sikkeler','Mühür yüzükleri','Cam boncuklar','Sikke, üzerine işaret veya resim basılmış metal paradır.'],
    ['Üç portrede de yüzler hangi açıdan verilmiş?','Profilden','Tam karşıdan','Tepeden','Burun ve alın çizgisinin yandan görünmesi profil portreyi ayırt ettirir.'],
    ['Arka sıradaki kaplardan hangisi tek elle dökmeye en uygun görünüyor?','Kulplu sürahi','Dar boyunlu küçük şişe','Yuvarlak kulpsuz kap','Kulp kavramayı kolaylaştırır. Bir eserin biçimi kullanımına dair ipucu verir.']
  ]),
  stop('anadolu','Anadolu Medeniyetleri Müzesi',4,7,'Kemerli salonda dairesel bir güneş kursu, içinde dört ayaklı hayvan figürleri ve iki yanda taş kabartmalar.',[
    ['Ortadaki ışınlı, çember biçimli eser hangi adla tanınır?','Güneş kursu','Silindir mühür','Taş tablet','Güneş kursu, Anadolu arkeolojisinin tanınan simgelerindendir.'],
    ['Çemberin içindeki figürler hangi gruba giriyor?','Dört ayaklı hayvanlar','Kanatlı kuşlar','Sıralı insan figürleri','Gövde altındaki ince bacaklara ve yukarı uzanan başlara bak.'],
    ['Yandaki taşta figür yüzeyden yükseliyor. Bu tekniğin adı nedir?','Kabartma','Mozaik','Dokuma','Kabartmada figür, bağlı olduğu yüzeyden öne çıkar.']
  ]),
  stop('cengel','Çengelhan Rahmi M. Koç Müzesi',5,8,'Kemerler altında eski kırmızı otomobil, bisiklet ve büyük çarklı bir makine.',[
    ['Öndeki iki taşıt ile arkadaki makine hangi hareketi paylaşır?','Bir eksen etrafında dönme','Su üstünde yüzme','Ray üzerinde kayma','Tekerlek ve çarklar, dönme hareketinin farklı kullanım alanlarını gösterir.'],
    ['Sağdaki ince tekerlekli taşıtta sürücünün gücü hangi parçadan aktarılır?','Pedal','Gidon','Sele','Bisikletin pedalı bacak kuvvetini aktarma sistemine iletir.'],
    ['Bu eserleri tek başlıkta toplasan hangisi uygun olur?','Sanayi ve ulaşım tarihi','Dokumacılık tarihi','Yazı ve matbaa tarihi','Çengelhan’daki müze, araçlar ve makineler üzerinden teknolojinin değişimini anlatır.']
  ]),
  stop('sulu','Suluhan',6,3,'Açık han avlusunda ortada kubbeli bir yapı, iki katlı kemerler ve renkli ürünlerle dolu tezgâhlar.',[
    ['Avlunun ticaret işlevini en iyi hangi ayrıntı gösterir?','Ürünlerle dolu tezgâhlar','Kubbeli yapı','Taş döşeme','Tezgâhlar, hanın günümüzde de alışveriş için kullanıldığını gösterir.'],
    ['Üst kattaki kemerli, üstü örtülü geçide ne denir?','Revak','Avlu','Cumba','Revak, bir yanı sütun veya ayaklarla dışarı açılan örtülü geçittir.'],
    ['Birbirinden farklı dükkânları aynı anda görebilmek için nereye geçersin?','Ortak avluya','Bir dükkânın arka odasına','Hanın dış cephesine','İçe dönük han düzeninde dolaşım ve karşılaşma avluda toplanır.']
  ]),
  stop('cukur','Çukurhan',7,0,'Kemerli alt kat, ahşap üst kat galerisi, cam çatı altında koltuklar ve sehpalar.',[
    ['Avlunun yağmurdan korunurken gün ışığı almasını ne sağlıyor?','Saydam çatı','Ahşap korkuluk','Taş kemerler','Cam örtü, ışığı geçirirken avluyu dış etkilerden korur.'],
    ['Bugünkü konaklama ve dinlenme işlevine en güçlü ipucu hangisi?','Koltuk ve sehpa grupları','Kemer açıklıkları','Ahşap direkler','Oturma alanları, ortak mekânın günümüzde nasıl kullanıldığını gösterir.'],
    ['Tarihî hanın korunup otel olarak kullanılması hangi yaklaşımdır?','Yeniden işlevlendirme','Arkeolojik kazı','Yapıyı başka yere taşıma','Yeni bir kullanım kazandırmak tarihî yapının yaşamını sürdürmesine yardımcı olabilir.']
  ]),
  stop('gate','Kale Meydanı',8,0,'İki yanda dükkânlar, ortada kemerli kale girişi ve üstünde saat kulesi.',[
    ['Buluşma saatini kontrol etmek için hangi noktaya bakarsın?','Kapının üzerindeki kuleye','Sağdaki sur dişlerine','Dükkânların saçaklarına','Yüksekteki saat meydanın farklı noktalarından görülebilir.'],
    ['Kapı boşluğunun üstünde taşlar nasıl dizilmiş?','Bir kemer oluşturacak biçimde','Yatay bir ahşap kiriş üzerine','Düz bir cam örtü altında','Kemer, üzerindeki yükü iki yandaki ayaklara aktarır.'],
    ['Meydandan surların içine geçişi hangi ayrıntı gösteriyor?','Kemerin ardında devam eden yol','Yan cephedeki pencereler','Saatin altındaki taş sırası','Kapı, dışarıdaki açık alan ile sur içindeki sokakları birbirine bağlar.']
  ]),
  stop('meclis','Kurtuluş Savaşı Müzesi (I. TBMM)',9,1,'Ahşap sıralar bir kürsüye dönük. Kürsünün üzerinde Türk bayrağı asılı.',[
    ['Salondaki sıralar hangi noktaya yöneliyor?','Bayrağın altındaki kürsüye','Yan pencerelere','Orta koridora','Bu düzen, konuşmacının görülmesini ve dinlenmesini kolaylaştırır.'],
    ['Bu sıralarda milletvekillerinin ilk kez toplandığı tarih hangisi?','23 Nisan 1920','19 Mayıs 1919','29 Ekim 1923','Türkiye Büyük Millet Meclisi 23 Nisan 1920’de Ankara’da açıldı.'],
    ['Bu salonun temsil ettiği millî egemenlik ilkesine göre yetkinin kaynağı kimdir?','Millet','Yalnızca meclis başkanı','Tek bir aile','Milletvekilleri, halkı temsil etmek için Mecliste bir araya gelir.']
  ]),
  stop('cumhuriyet','Cumhuriyet Müzesi (II. TBMM)',10,2,'Kiremit çatılı iki katlı yapının ortasında merdivenli giriş, üstünde üç kemer ve iki yanda benzer kanatlar.',[
    ['Çizimdeki cepheyi ortadan dikey olarak bölersen hangi tasarım ilkesi belirginleşir?','Simetri','Rastgele dağılım','Spiral düzen','Ana girişin iki yanındaki pencere grupları birbirini dengeler.'],
    ['Ana kapının hemen üstündeki açık bölümde kaç büyük kemer var?','Üç','İki','Beş','Ortadaki üç kemer giriş eksenini vurguluyor.'],
    ['Bu bina hangi yıllar arasında Meclise ev sahipliği yaptı?','1924–1960','1920–1924','1961–1980','İkinci Meclis binası 1924’te kullanılmaya başlandı. Günümüzde Cumhuriyet Müzesi’dir.']
  ]),
  stop('bayram','Hacı Bayram-ı Veli Camii ve Türbesi',11,4,'Kiremit çatılı, kırmızı tuğla duvarlı cami, ince bir minare ve avluda kubbeli su yapısı.',[
    ['Ana yapının dış duvarında hangi malzeme öne çıkıyor?','Kırmızı tuğla','Beyaz mermer','Cam blok','Pencere aralarındaki küçük kırmızı birimler tuğla örgüyü gösteriyor.'],
    ['Çizimde ana ibadet alanının üzerini ne örtüyor?','Eğimli kiremit çatı','Tek büyük kubbe','Düz taş teras','Avludaki küçük kubbe ile ana yapının geniş, eğimli çatısına ayrı ayrı bak.'],
    ['Avludaki küçük, üstü örtülü su yapısına ne ad verilir?','Şadırvan','Minare','Mihrap','Şadırvanlar cami avlularında abdest almak için kullanılabilir.']
  ]),
  stop('augustus','Augustus Tapınağı',12,5,'Açık havada üst kısmı yıkılmış taş duvar ve taş yüzeyde yatay satırlar hâlinde işaretler.',[
    ['Duvarda bir yazıt bulunduğunu en iyi hangi ayrıntı gösteriyor?','Satırlar hâlinde tekrarlanan harfler','Taşlar arasındaki derzler','Duvarın kırık üst kenarı','Bir yüzey üzerindeki düzenli yazı, geçmişten doğrudan bilgi taşıyabilir.'],
    ['Bu duvardaki gibi eski yazıtları hangi bilim dalı inceler?','Epigrafi','Nümismatik','Botanik','Epigrafi yazıtları, nümismatik ise sikke ve benzeri nesneleri inceler.'],
    ['Ankara’daki ünlü yazıtın ana konusu nedir?','Augustus’un yaptıkları','Hanın ticaret kuralları','Kalenin onarım masrafları','Tapınaktaki metin Augustus’un yaptıklarını anlatır. Çizimdeki harfler temsili.']
  ]),
  stop('hamam','Ulus · Antik Hamam',13,6,'Kazı alanında düzenli sıralanmış alçak, yuvarlak tuğla ayaklar ve bir bölümde üst döşeme.',[
    ['Öndeki tuğla ayakların asıl görevi neydi?','Yükseltilmiş döşemeyi taşımak','Avlu sınırını çizmek','Çatıdaki kiremitleri tutmak','Arka tarafta döşemenin ayaklar üzerine nasıl oturduğunu görebilirsin.'],
    ['Döşeme altında kalan boşluk ısıtmaya nasıl yardım ederdi?','Sıcak havanın dolaşmasını sağlardı','Yağmur suyunu toplardı','Güneş ışığını yansıtırdı','Ocaktan gelen sıcak hava döşemenin altını dolaşarak zemini ısıtırdı.'],
    ['Çizimde bu düzenin tek bir odanın geniş bir bölümünü kapladığını nasıl anlıyoruz?','Ayaklar her iki yönde de sıralanıyor','Tek sıra bir duvar uzanıyor','Bütün ayaklar tek noktada birleşiyor','Düzenli aralıklar, döşemenin yükünü geniş bir alana dağıtır.']
  ]),
  stop('hamamonu','Hamamönü Tarihi Konakları',14,12,'Dar taş döşeli sokakta beyaz evler, ahşap çerçeveli pencereler ve sokağa taşan üst katlar.',[
    ['Sokağa doğru uzanan kapalı, pencereli çıkmanın adı nedir?','Cumba','Saçak','Revak','Cumba, üst katta dışarı taşan kapalı bölümdür.'],
    ['Çıkmanın yan pencereleri evde oturana hangi imkânı sağlar?','Sokağın iki yönünü de görebilmeyi','Giriş katını genişletmeyi','Çatıyı yükseltmeyi','Yan açıklıklar, cepheye paralel doğrultuda görüş sağlar.'],
    ['Sokaktaki evleri bir bütün gibi gösteren ortak ayrıntı hangisi?','Beyaz yüzeyler ve koyu ahşap çerçeveler','Kesintisiz cam cepheler','Üstü açık taş teraslar','Renk ve malzeme tekrarı, sokak boyunca görsel bir bütünlük kurar.']
  ]),
  stop('tacettin','Tacettin Dergâhı',15,13,'Pencere önünde desenli minderler, masada yazılı kâğıt, kalem, mürekkep hokkası ve lamba.',[
    ['Masadaki hangi ikili elle yazı yazıldığını düşündürüyor?','Kalem ve mürekkep hokkası','Kitap ve lamba','Minder ve örtü','Hokka yazı için kullanılan mürekkebi tutar.'],
    ['Bu odanın çağrıştırdığı şair kimdir?','Mehmet Âkif Ersoy','Yahya Kemal Beyatlı','Orhan Veli Kanık','Mehmet Âkif, Ankara’da bulunduğu dönemde Tacettin Dergâhı’nda kaldı.'],
    ['Şair burada hangi eserin sözlerini kaleme aldı?','İstiklâl Marşı','Onuncu Yıl Marşı','Gençlik Marşı','Tacettin Dergâhı, İstiklâl Marşı’nın yazıldığı yer olarak tanınır.']
  ]),
  stop('ulucanlar','Ulucanlar Cezaevi Müzesi',16,14,'Karşılıklı demir ranzalar, ortada dar geçit ve arka duvarda parmaklıklı pencere.',[
    ['Buranın ortak bir koğuş olduğunu düşündüren ayrıntı hangisi?','Karşılıklı çok sayıda yatak','Tek bir pencere','Ortadaki boşluk','Aynı odadaki ranzalar, alanı birden fazla kişinin paylaştığını gösterir.'],
    ['Mekândan çıkışın kısıtlandığını en açık hangi ayrıntı anlatıyor?','Penceredeki demir parmaklıklar','Yatakların yüksekliği','Duvarın rengi','Parmaklıklar ışık geçişine izin verirken hareketi sınırlar.'],
    ['Bu koğuşu gezen bir tarihçi hangi soruyu yanıtlamak için ek belgeye ihtiyaç duyar?','Belirli bir tarihte burada kimler kaldı?','Ranzalar kaç katlı gösterilmiş?','Pencere odanın neresinde?','Mekân fiziksel koşullara dair ipucu verir. Kişileri ve tarihleri öğrenmek için arşiv kayıtları gerekir.']
  ]),
  stop('ulus','Ulus Meydanı ve Anafartalar',17,0,'Yüksek bir taş kaide üzerinde atlı figür, kaidede kabartma, çevrede mağazalar ve yayalar.',[
    ['Meydanın ortasındaki atlı figür kimi temsil ediyor?','Mustafa Kemal Atatürk','Mehmet Âkif Ersoy','Mimar Sinan','Ulus’taki Zafer Anıtı’nda Atatürk, Sakarya adlı atının üzerindedir.'],
    ['Atlı heykeli yerden yükselten taş bölüme ne denir?','Kaide','Kubbe','Kemer','Kaide heykeli taşır ve kalabalıkta daha uzaklardan görülebilmesini sağlar.'],
    ['Ulus’ta buluşacağın birine bu anıtı hangi adıyla tarif edebilirsin?','Zafer Anıtı','Güven Anıtı','Hitit Güneş Kursu Anıtı','Ulus Meydanı’ndaki atlı anıtın adı Zafer Anıtı’dır.']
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
    stops.find(s => aliases[s.panel].test((place.name || '').toLocaleLowerCase('tr-TR')));
}
