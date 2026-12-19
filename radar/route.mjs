export const altindagPlaces = [
  { id: 'local/1', name: "Kurtuluş Savaşı Müzesi (I. TBMM)", category: "museum", lat: 39.941887, lng: 32.853716, desc: "23 Nisan 1920'de açılan ilk Türkiye Büyük Millet Meclisi binası." },
  { id: 'local/2', name: "Cumhuriyet Müzesi (II. TBMM)", category: "museum", lat: 39.941420, lng: 32.851665, desc: "1924-1960 yılları arasında kullanılan tarihi meclis binası." },
  { id: 'local/3', name: "Suluhan (Hasanpaşa Hanı)", category: "attraction", lat: 39.9394, lng: 32.8572, desc: "16. yüzyıl Osmanlı döneminden kalma tarihi iki avlulu şehir hanı." },
  { id: 'local/4', name: "Hacı Bayram-ı Veli Camii ve Türbesi", category: "monument", lat: 39.944370, lng: 32.857985, desc: "15. yüzyıldan kalma tarihi cami ve Ankara'nın manevi merkezi." },
  { id: 'local/5', name: "Augustus Tapınağı", category: "monument", lat: 39.944186, lng: 32.858149, desc: "Augustus adına inşa edilen antik tapınak kalıntıları." },
  { id: 'local/6', name: "Ulus · Antik Hamam", category: "museum", lat: 39.946541, lng: 32.852922, desc: "Tuğla ayakları ve ısıtma sistemi görülebilen antik hamam kalıntıları." },
  { id: 'local/7', name: "Anadolu Medeniyetleri Müzesi", category: "museum", lat: 39.938284, lng: 32.861888, desc: "Paleolitik çağdan Osmanlı'ya uzanan dünya çapında arkeoloji müzesi." },
  { id: 'local/8', name: "Rahmi M. Koç Müzesi (Çengelhan)", category: "museum", lat: 39.93707, lng: 32.86343, desc: "Tarihi kervansaray içerisinde sanayi, denizcilik ve ulaşım müzesi." },
  { id: 'local/9', name: "Erimtan Arkeoloji ve Sanat Müzesi", category: "museum", lat: 39.93777, lng: 32.86302, desc: "Kale meydanında yer alan arkeoloji ve sanat koleksiyonu." },
  { id: 'local/10', name: "Ankara Kalesi & İç Kale", category: "castle", lat: 39.9412, lng: 32.8644, desc: "MÖ 2. yüzyıla uzanan tarihi surlar ve panoramik Ankara seyir terası." },
  { id: 'local/11', name: "Arslanhane Camii (Ahi Şerafettin)", category: "monument", lat: 39.9367, lng: 32.86524, desc: "13. yüzyıl Anadolu Selçuklu ahşap direkli mimarisinin eşsiz örneği." },
  { id: 'local/12', name: "Hamamönü Tarihi Konakları", category: "attraction", lat: 39.933397, lng: 32.865055, desc: "Restore edilmiş 19. yüzyıl sivil Osmanlı mimarisi ve kültür sokakları." },
  { id: 'local/13', name: "Tacettin Dergâhı", category: "monument", lat: 39.932608, lng: 32.864865, desc: "Mehmet Akif Ersoy'un İstiklal Marşı'nı kaleme aldığı tarihi mekân." },
  { id: 'local/14', name: "Ulucanlar Cezaevi Müzesi", category: "museum", lat: 39.937454, lng: 32.873301, desc: "1925'te inşa edilen ve müzeye dönüştürülen tarihi cezaevi." }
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
