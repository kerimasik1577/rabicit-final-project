import { snap, streetPath, modelHour, validHour, ankaraHour } from './network.mjs?v=guide';
import { altindagPlaces, walkRoute } from '../radar/route.mjs?v=guide';

const local = id => altindagPlaces.find(p => p.id === 'local/' + id);
const at = (key, name, lat, lng, desc, type, number) => ({
  key, name, lat, lng, desc, type, id: number ? local(number).id : 'plan/' + key,
  category: number ? local(number).category : type === 'Müze' ? 'museum' : type === 'Restoran' ? 'restaurant' : 'attraction'
});

const landmark=(key,name,number,desc,type='Müze')=>
  at(key,name,local(number).lat,local(number).lng,desc,type,number);
export const sites = {
  kale: at('kale', 'Ankara Kalesi', local(10).lat, local(10).lng,
    'İç Kale’ye doğru yürürken surlardaki farklı taşları ve şehre açılan manzarayı keşfet.', 'Kale', 10),
  kelime: at('kelime', 'Kelime Müzesi', 39.9383, 32.86267,
    'Kelimelerin kökenlerini ve Türkçenin farklı dönemlerini sergilerde keşfet.', 'Müze'),
  arslan: at('arslan', 'Arslanhane Camii', 39.9367, 32.86524,
    'Ahşap sütunlara ve mihraptaki desenlere yakından bak.', 'Mimari', 11),
  erimtan: at('erimtan', 'Erimtan Arkeoloji ve Sanat Müzesi', 39.93777, 32.86302,
    'Kale Meydanı’ndaki taş yapılarda arkeoloji ve sanatı bir arada gör.', 'Müze', 9),
  anadolu: at('anadolu', 'Anadolu Medeniyetleri Müzesi', 39.938284, 32.861888,
    'Tarihi bedestende Anadolu’nun farklı dönemlerinden eserleri incele.', 'Müze', 7),
  cengel: at('cengel', 'Çengelhan Rahmi M. Koç Müzesi', 39.93707, 32.86343,
    'Han avlusu çevresinde ulaşım ve sanayi tarihine yolculuk yap.', 'Müze', 8),
  sulu: at('sulu', 'Suluhan', local(3).lat, local(3).lng,
    'Ulus’taki çarşıdan geçerek tarihi hanın avlularını gez.', 'Han', 3),
  cukur: at('cukur', 'Çukurhan', 39.93742, 32.86338,
    'Kale Meydanı yakınında tarihi hanın dış cephesini ve çevresini incele.', 'Han'),
  gate: at('gate','Kale Meydanı',39.937739,32.863656,
    'Saat kulesini bul, Hisar Kapısı’ndan içeri doğru uzanan sokakları izle.', 'Meydan'),
  meclis: landmark('meclis','Kurtuluş Savaşı Müzesi (I. TBMM)',1,
    'İlk Meclisin taş binasında Millî Mücadele yıllarının izini sür.'),
  cumhuriyet: landmark('cumhuriyet','Cumhuriyet Müzesi (II. TBMM)',2,
    'İkinci Meclisin kemerli cephesini Cumhuriyet Caddesi’nden incele.'),
  bayram: landmark('bayram','Hacı Bayram-ı Veli Camii ve Türbesi',4,
    'Tuğla duvarların çevresinden geçip cami ile tapınağın komşuluğunu keşfet.','Mimari'),
  augustus: landmark('augustus','Augustus Tapınağı',5,
    'Taş duvarlardaki yazı satırlarını ve anıtsal girişin izlerini ara.','Arkeoloji'),
  hamam: landmark('hamam','Ulus · Antik Hamam',6,
    'Açık hava örenyerinde döşeme altından geçen ısıtma düzenini keşfet.','Arkeoloji'),
  hamamonu: landmark('hamamonu','Hamamönü Tarihi Konakları',12,
    'Ahşap cumbaların gölgelediği sokaklarda Ankara evlerine yakından bak.','Sokak'),
  tacettin: landmark('tacettin','Tacettin Dergâhı',13,
    'Mehmet Âkif’in İstiklâl Marşı’nı yazdığı evin çevresinde kısa bir edebiyat molası ver.','Mimari'),
  ulucanlar: landmark('ulucanlar','Ulucanlar Cezaevi Müzesi',14,
    'Eski koğuşlar ve avlular boyunca yakın tarihten insan hikâyelerine kulak ver.'),
  ulus: at('ulus','Ulus Meydanı ve Anafartalar',39.941766,32.854778,
    'Zafer Anıtı’nın çevresinden Anafartalar’a açılan kent dokusunu keşfet.','Meydan'),
  kina: at("kina", "Kınacızade Konağı", 39.938809, 32.864704, "Kale içindeki tarihî konakta yemek molası ver.", "Restoran"),
  pilav: at("pilav", "Pilavoğlu Hanı", 39.937139, 32.864056, "Avludaki el işi dükkânlarını gez ve kahve molası ver.", "Han"),
  pul: at("pul", "PTT Pul Müzesi", 39.9381895, 32.8546729, "Eski banka binasında posta tarihini küçük pulların üzerinden oku.", "Müze"),
  etno: at("etno", "Ankara Etnografya Müzesi", 39.9326759, 32.8552834, "Gündelik yaşamı, giyim kuşamı ve ahşap işçiliğini keşfet.", "Müze"),
  vakif: at("vakif", "Ankara Vakıf Eserleri Müzesi", 39.9356321, 32.8549896, "Anadolu’nun farklı yörelerinden halı ve kilimlere yakından bak.", "Müze"),
  isbank: at("isbank", "Türkiye İş Bankası İktisadi Bağımsızlık Müzesi", 39.9427033, 32.8548125, "Eski banka salonlarından kiralık kasa dairesine uzanan bir gezi yap.", "Müze"),
  palas: at("palas", "Ankara Palas Müzesi", 39.9405551, 32.8522805, "İkinci Meclisin karşısında, başkentin diplomasi tarihine adım at.", "Müze"),
  julian: at("julian", "Julianus Sütunu", 39.9433337, 32.8559492, "Meydandaki taş sütunun gövdesini ve işlemeli başlığını incele.", "Arkeoloji")
};
export const origins = {
  ulus: { ...walkRoute[0], name: 'Ulus Meydanı', key: 'ulus' },
  gate: { name: 'Kale Meydanı', key: 'gate', lat: 39.93773, lng: 32.86355 }
};
const group=(title,...priority)=>({title,priority,order:priority});
export const themes = {
  ulus: group('Ulus ve Cumhuriyet','ulus','meclis','cumhuriyet','sulu','gate'),
  heritage: group('Antik kent ve inanç','bayram','augustus','julian','hamam','arslan'),
  east: group('Hamamönü ve Ulucanlar','hamamonu','tacettin','ulucanlar','arslan','gate'),
  food: group("Konaklar ve lezzet molası", "kina", "pilav", "cukur", "gate"),
  collection: group("Koleksiyonlar ve el sanatları", "pul", "vakif", "etno", "pilav"),
  republic: group("Cumhuriyet ve ekonomi", "palas", "isbank", "meclis", "pul", "ulus"),
  all: group(Object.keys(sites).length+' durak · Tam tur', ...Object.keys(sites).filter(k=>k!=='kale')),
  kale: { title: 'Kale çevresi', priority: ['kelime','arslan','erimtan','anadolu','cengel'], order: ['sulu','anadolu','kelime','cengel','arslan','cukur','erimtan'] },
  museum: { title: 'Müzeler', priority: ['anadolu','cengel','erimtan','kelime'], order: ['sulu','anadolu','kelime','erimtan','cengel','cukur','arslan'] },
  han: { title: 'Tarihi hanlar', priority: ['sulu','cukur','pilav','cengel','arslan'], order: ['sulu','pilav','anadolu','kelime','erimtan','cukur','cengel','arslan'] }
};
export const modes = { walk: 'Yürüyüş', bus: 'Otobüs + yürüyüş', car: 'Araç + yürüyüş' };
export const defaults = Object.freeze({ hour:ankaraHour(), start:'ulus', minutes:90, stay:15, theme:'kale', mode:'walk', path:'short', keep:'' });
export const durations = [30,60,90,120];
export const tourDurations = [360,480,600,720];
export const stays = [10,15,20];
const valid = (v, list, fallback) => list.includes(v) ? v : fallback;
export function normalize(input = {}) {
  const start = valid(input.start, ['ulus','gate','gps'], defaults.start);
  return {
    start, hour:validHour(input.hour),
    minutes: input.theme==='all' ? valid(Number(input.minutes),tourDurations,600)
      : valid(Number(input.minutes), durations, defaults.minutes),
    stay: valid(Number(input.stay), stays, defaults.stay),
    theme: valid(input.theme, Object.keys(themes), defaults.theme),
    mode: start === 'ulus' ? valid(input.mode, Object.keys(modes), defaults.mode) : 'walk',
    path: input.path === 'quiet' ? 'quiet' : 'short',
    keep: valid(input.keep, Object.keys(sites).filter(k => k !== 'kale'), '')
  };
}
export function planQuery(options) {
  return new URLSearchParams(normalize(options)).toString();
}
export function validFix(p) {
  return p && Number.isFinite(p.lat) && Math.abs(p.lat) <= 90 && Number.isFinite(p.lng) && Math.abs(p.lng) <= 180;
}

// The first transfer models the sample itinerary in the course demo, not a timetable.
const transfers = {
  bus: { name:'Bent Deresi çevresi', key:'bus', lat:39.944256, lng:32.861812, minutes:7, label:'312 · Anafartalar → Bent Deresi' },
  car: { ...origins.gate, key:'car', minutes:7, label:'Kale çevresinde park et' }
};
const snapped=new WeakMap();
function access(place) {
  if (!snapped.has(place)) snapped.set(place,snap(place));
  return snapped.get(place);
}
export const minutesFor = metres => Math.ceil(metres / 76);
export function measure(legs,transfer) {
  const metres=legs.reduce((v,leg)=>v+leg.metres,0);
  const load=legs.reduce((v,leg)=>v+leg.weighted,0);
  const travel=minutesFor(metres)+(transfer?.minutes||0);
  return {metres,travel,density:metres?Math.round(load/metres):0};
}
export const formatDistance = metres => metres>=1000
  ? (metres/1000).toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2})+' km'
  : Math.round(metres)+' m';

export function buildPlan(input, fix, via='') {
  const options=normalize(input);
  const {start,minutes,stay,theme,mode,path,keep,hour}=options;
  if (start==='gps' && !validFix(fix)) return {error:'Başlangıç için konumunu al veya bir meydan seç.'};
  const origin=start==='gps' ? {lat:fix.lat,lng:fix.lng,key:'gps',name:'Konumum'} : origins[start];
  const transfer=transfers[mode];
  const begin=transfer||origin;
  if (access(begin).distance>100) {
    return {error:'Konumun Kale çevresindeki yaya ağından uzak. Ulus veya Kale Meydanı’nı seç.'};
  }
  modelHour(hour);
  const {priority,order}=themes[theme];
  const pool=order.filter(k=>priority.includes(k));
  if (keep && !pool.includes(keep)) pool.push(keep);
  const pinned=via.split(',').filter(Boolean);
  const fixed=pinned.at(-1)==='kale' && new Set(pinned).size===pinned.length &&
    pinned.slice(0,-1).every(k=>pool.includes(k)) && (!keep||pinned.includes(keep));
  const leg=streetLegs();
  if (theme==='all') {
    // Avoid enumerating every permutation. Start from a nearest-neighbour walk and
    // reverse subpaths only when the complete directed walk improves.
    const quiet=path==='quiet';
    const keys=fixed && pinned.length===pool.length+1 ? pinned : tourOrder(begin,pool,leg,quiet);
    if (!keys) return {error:'Tam tur için yaya ağına bağlanılamadı.'};
    const legs=keys.map((k,i)=>leg(i?sites[keys[i-1]]:begin,sites[k],quiet));
    if (!legs.every(Boolean)) return {error:'Tüm duraklar birbirine bağlanamadı.'};
    const tour=assemble(options,origin,transfer,keys,legs,leg,sites);
    return tour.left<0 ? {minimum:tour.total,error:'Tam tur için '+tour.total+' dk gerekiyor. Gezi süresini artır veya ziyaretleri kısalt.'} : tour;
  }
  let best, minimum=Infinity;
  // Explore feasible orders. The final visit is always the castle.
  function visit(last,keys,legs,metres,cost,score) {
    if (!fixed || keys.length===pinned.length-1) {
      if (!keep || keys.includes(keep)) {
        const end=leg(last,sites.kale,path==='quiet');
        if (!end) return;
        const total=minutesFor(metres+end.metres)+(transfer?.minutes||0)+(keys.length+1)*stay;
        minimum=Math.min(minimum,total);
        if (total<=minutes && (!best || keys.length>best.count ||
            (keys.length===best.count && (score>best.score || (score===best.score && cost+end.cost<best.cost))))) {
          best={keys:[...keys,'kale'],legs:[...legs,end],score,count:keys.length,cost:cost+end.cost};
        }
      }
    }
    if (keys.length>=pool.length || (fixed && keys.length>=pinned.length-1)) return;
    for (const k of fixed ? [pinned[keys.length]] : pool) {
      if (keys.includes(k)) continue;
      const next=leg(last,sites[k],path==='quiet');
      if (!next) continue;
      const distance=metres+next.metres;
      const lower=minutesFor(distance)+(transfer?.minutes||0)+(keys.length+2)*stay;
      if (lower>minutes && lower>=minimum) continue;
      const rank=priority.indexOf(k);
      visit(sites[k],[...keys,k],[...legs,next],distance,cost+next.cost,score+(rank<0?0:2**(priority.length-rank)));
    }
  }
  visit(begin,[],[],0,0,0);
  if (!best) {
    if (!Number.isFinite(minimum)) return {error:'Yaya ağına bağlanılamadı. Başlangıç noktasını değiştir.'};
    return {minimum,error:'Bu seçimler için en az '+minimum+' dk gerekiyor. Süreyi artır veya ziyaretleri kısalt.'};
  }
  return assemble(options, origin, transfer, best.keys, best.legs, leg, sites);
}

function tourOrder(begin,pool,leg,quiet) {
  const remaining=new Set(pool);
  const keys=[];
  let prev=begin;
  while (remaining.size) {
    let best, cost=Infinity;
    for (const k of remaining) {
      const part=leg(prev,sites[k],quiet);
      if (part && part.cost<cost) {best=k;cost=part.cost;}
    }
    if (!best) return null;
    keys.push(best);
    remaining.delete(best);
    prev=sites[best];
  }
  keys.push('kale');
  const score=seq=>seq.reduce((sum,k,i)=>sum+(leg(i?sites[seq[i-1]]:begin,sites[k],quiet)?.cost??Infinity),0);
  let value=score(keys);
  for(let pass=0;pass<keys.length;pass++) {
    let improved=false;
    for(let a=0;a<keys.length-2;a++) for(let b=a+1;b<keys.length-1;b++) {
      const reversed=keys.slice(a,b+1).reverse();
      const next=score([...keys.slice(0,a),...reversed,...keys.slice(b+1)]);
      if (next<value-0.01) {
        keys.splice(a,reversed.length,...reversed);
        value=next;
        improved=true;
      }
    }
    if(!improved) break;
  }
  return keys;
}

export function streetLegs() {
  const cache=new Map();
  return function leg(a,b,quiet) {
    const first=access(a).id, last=access(b).id;
    const key=first+'-'+last+'-'+quiet;
    if (!cache.has(key)) {
      const fast=streetPath(first,last);
      const alt=quiet && fast ? streetPath(first,last,true) : null;
      const better=alt && alt.metres && alt.weighted/alt.metres<fast.weighted/fast.metres;
      cache.set(key,better ? alt : quiet && fast ? {...fast,cost:fast.quietCost} : fast);
    }
    return cache.get(key);
  };
}

// The planner and live revisions share rounding, visit times and the alternative path.
export function assemble(options, origin, transfer, keys, legs, leg, catalog) {
  const {path,stay,minutes}=options;
  const begin=transfer||origin;
  const altLegs=keys.map((k,i)=>leg(i?catalog[keys[i-1]]:begin,catalog[k],path!=='quiet'));
  const main=measure(legs,transfer);
  const visits=keys.length*stay, total=main.travel+visits;
  const alternative=altLegs.every(Boolean)?measure(altLegs,transfer):null;
  let cumulative=0;
  const stops=keys.map((key,i)=>{
    const item=catalog[key], segment=legs[i];
    const before=minutesFor(cumulative);
    cumulative+=segment.metres;
    const elapsed=minutesFor(cumulative);
    return {...item,leg:elapsed-before,stay,arrival:elapsed+(transfer?.minutes||0)+i*stay,
      metres:segment.metres,streets:segment.names,access:access(item)};
  });
  return {origin,transfer,stops,legs,altLegs,alternative,...main,visits,total,left:minutes-total,options};
}
export function readFix() {
  try { return JSON.parse(sessionStorage.getItem('rabicit:origin')); } catch { return null; }
}
