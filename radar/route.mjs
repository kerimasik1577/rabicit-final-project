export const altindagPlaces = [
  { id: 'local/1', name: "Kurtuluş Savaşı Müzesi (I. TBMM)", category: "museum", lat: 39.9419, lng: 32.8544, desc: "23 Nisan 1920'de açılan ilk Türkiye Büyük Millet Meclisi binası." },
  { id: 'local/2', name: "Cumhuriyet Müzesi (II. TBMM)", category: "museum", lat: 39.9427, lng: 32.8535, desc: "1924-1960 yılları arasında kullanılan tarihi meclis binası." },
  { id: 'local/3', name: "Suluhan (Hasanpaşa Hanı)", category: "attraction", lat: 39.9394, lng: 32.8572, desc: "16. yüzyıl Osmanlı döneminden kalma tarihi iki avlulu şehir hanı." },
  { id: 'local/4', name: "Hacı Bayram-ı Veli Camii ve Türbesi", category: "monument", lat: 39.9442, lng: 32.8579, desc: "15. yüzyıldan kalma tarihi cami ve Ankara'nın manevi merkezi." },
  { id: 'local/5', name: "Augustus Tapınağı", category: "monument", lat: 39.9445, lng: 32.8583, desc: "Roma İmparatoru Augustus adına inşa edilen antik tapınak kalıntıları." },
  { id: 'local/6', name: "Roma Hamamı Açık Hava Müzesi", category: "museum", lat: 39.9488, lng: 32.8594, desc: "3. yüzyıl Roma İmparatoru Caracalla dönemi antik hamam kalıntıları." },
  { id: 'local/7', name: "Anadolu Medeniyetleri Müzesi", category: "museum", lat: 39.9383, lng: 32.8619, desc: "Paleolitik çağdan Osmanlı'ya uzanan dünya çapında arkeoloji müzesi." },
  { id: 'local/8', name: "Rahmi M. Koç Müzesi (Çengelhan)", category: "museum", lat: 39.9377, lng: 32.8633, desc: "Tarihi kervansaray içerisinde sanayi, denizcilik ve ulaşım müzesi." },
  { id: 'local/9', name: "Erimtan Arkeoloji ve Sanat Müzesi", category: "museum", lat: 39.9386, lng: 32.8636, desc: "Kale meydanında yer alan Roma ve antik dönem koleksiyon müzesi." },
  { id: 'local/10', name: "Ankara Kalesi & İç Kale", category: "castle", lat: 39.9412, lng: 32.8644, desc: "MÖ 2. yüzyıla uzanan tarihi surlar ve panoramik Ankara seyir terası." },
  { id: 'local/11', name: "Arslanhane Camii (Ahi Şerafettin)", category: "monument", lat: 39.9367, lng: 32.8653, desc: "13. yüzyıl Anadolu Selçuklu ahşap direkli mimarisinin eşsiz örneği." },
  { id: 'local/12', name: "Hamamönü Tarihi Konakları", category: "attraction", lat: 39.9333, lng: 32.8639, desc: "Restore edilmiş 19. yüzyıl sivil Osmanlı mimarisi ve kültür sokakları." },
  { id: 'local/13', name: "Tacettin Dergâhı", category: "monument", lat: 39.9319, lng: 32.8669, desc: "Mehmet Akif Ersoy'un İstiklal Marşı'nı kaleme aldığı tarihi mekân." },
  { id: 'local/14', name: "Ulucanlar Cezaevi Müzesi", category: "museum", lat: 39.938163, lng: 32.873268, desc: "1925'te inşa edilen ve müzeye dönüştürülen tarihi cezaevi." }
];

// Ulus → Hacı Bayram → Kale → Hamamönü
export const walkRoute = [
  { lat: 39.9425, lng: 32.8542, label: "Ulus Meydanı & I. TBMM Önü" },
  { lat: 39.9438, lng: 32.8568, label: "Hacı Bayram Veli Bulvarı" },
  { lat: 39.9441, lng: 32.8585, label: "Augustus Tapınağı Çevresi" },
  { lat: 39.9415, lng: 32.8598, label: "Anafartalar Caddesi Yokuşu" },
  { lat: 39.9392, lng: 32.8622, label: "Kale Meydanı & Müzeler Bölgesi" },
  { lat: 39.9404, lng: 32.8640, label: "Ankara Kalesi Giriş Kapısı" },
  { lat: 39.9368, lng: 32.8648, label: "Arslanhane & Samanpazarı" },
  { lat: 39.9335, lng: 32.8642, label: "Hamamönü Tarihi Meydanı" }
];
