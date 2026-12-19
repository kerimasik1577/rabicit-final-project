import { snap, streetPath, modelHour, validHour, ankaraHour } from './network.mjs';
import { altindagPlaces, walkRoute } from '../radar/route.mjs';

const local = id => altindagPlaces.find(p => p.id === 'local/' + id);
const at = (key, name, lat, lng, desc, type, number) => ({
  key, name, lat, lng, desc, type, id: number ? local(number).id : 'plan/' + key,
  category: number ? local(number).category : type === 'Müze' ? 'museum' : 'attraction'
});

export const sites = {
  kale: at('kale', 'Ankara Kalesi', local(10).lat, local(10).lng,
    'İç Kale’ye doğru yürürken surlardaki farklı taşları ve şehre açılan manzarayı keşfet.', 'Kale', 10),
  kelime: at('kelime', 'Kelime Müzesi', 39.9383, 32.86267,
    'Kelimelerin kökenlerini ve Türkçenin farklı dönemlerini sergilerde keşfet.', 'Müze'),
  arslan: at('arslan', 'Arslanhane Camii', 39.9367, 32.86524,
    'Ahşap sütunlara ve mihraptaki desenlere yakından bak.', 'Mimari', 11),
  erimtan: at('erimtan', 'Erimtan Arkeoloji ve Sanat Müzesi', 39.93777, 32.86302,
    'Kale Meydanı’ndaki taş yapılarda arkeoloji ve sanatı bir arada gör.', 'Müze', 9),
  anadolu: at('anadolu', 'Anadolu Medeniyetleri Müzesi', 39.93795, 32.86176,
    'Tarihi bedestende Anadolu’nun farklı dönemlerinden eserleri incele.', 'Müze', 7),
  cengel: at('cengel', 'Çengelhan Rahmi M. Koç Müzesi', 39.93707, 32.86343,
    'Han avlusu çevresinde ulaşım ve sanayi tarihine yolculuk yap.', 'Müze', 8),
  sulu: at('sulu', 'Suluhan', local(3).lat, local(3).lng,
    'Ulus’taki çarşıdan geçerek tarihi hanın avlularını gez.', 'Han', 3),
  cukur: at('cukur', 'Çukurhan', 39.93742, 32.86338,
    'Kale Meydanı yakınında tarihi hanın dış cephesini ve çevresini incele.', 'Han')
};
export const origins = {
  ulus: { ...walkRoute[0], name: 'Ulus Meydanı', key: 'ulus' },
  gate: { name: 'Kale Meydanı', key: 'gate', lat: 39.93773, lng: 32.86355 }
};
export const themes = {
  kale: { title: 'Kale çevresi', priority: ['kelime','arslan','erimtan','anadolu','cengel'], order: ['sulu','anadolu','kelime','cengel','arslan','cukur','erimtan'] },
  museum: { title: 'Müzeler', priority: ['anadolu','cengel','erimtan','kelime'], order: ['sulu','anadolu','kelime','erimtan','cengel','cukur','arslan'] },
  han: { title: 'Tarihi hanlar', priority: ['sulu','cukur','cengel','arslan','kelime'], order: ['sulu','anadolu','kelime','erimtan','cukur','cengel','arslan'] }
};
export const modes = { walk: 'Yürüyüş', bus: 'Otobüs + yürüyüş', car: 'Araç + yürüyüş' };
export const defaults = Object.freeze({ hour:ankaraHour(), start:'ulus', minutes:90, stay:15, theme:'kale', mode:'walk', path:'short', keep:'' });
export const durations = [30,60,90,120];
export const stays = [10,15,20];
const valid = (v, list, fallback) => list.includes(v) ? v : fallback;
export function normalize(input = {}) {
  const start = valid(input.start, ['ulus','gate','gps'], defaults.start);
  return {
    start, hour:validHour(input.hour),
    minutes: valid(Number(input.minutes), durations, defaults.minutes),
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
  const pool=order.filter(k=>priority.includes(k)||k===keep);
  const pinned=via.split(',').filter(Boolean);
  const fixed=pinned.at(-1)==='kale' && new Set(pinned).size===pinned.length &&
    pinned.slice(0,-1).every(k=>pool.includes(k)) && (!keep||pinned.includes(keep));
  const leg=streetLegs();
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

export function streetLegs() {
  const cache=new Map();
  return function leg(a,b,quiet) {
    const key=a.key+'-'+b.key+'-'+quiet;
    if (!cache.has(key)) {
      const first=access(a).id, last=access(b).id;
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
