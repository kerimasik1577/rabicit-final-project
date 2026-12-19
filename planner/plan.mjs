// Offline, deterministic demo. Times model sightseeing trips, not turn-by-turn directions.
import { distanceBetween } from '../radar/places.mjs';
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
export const defaults = Object.freeze({ start:'ulus', minutes:90, stay:15, theme:'kale', mode:'walk', path:'short', keep:'' });
export const durations = [30,60,90,120];
export const stays = [10,15,20];
const valid = (v, list, fallback) => list.includes(v) ? v : fallback;
export function normalize(input = {}) {
  const start = valid(input.start, ['ulus','gate','gps'], defaults.start);
  return {
    start,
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
  bus: { name:'Bent Deresi', key:'bus', lat:39.9443, lng:32.863, minutes:7, label:'312 · Anafartalar → Bent Deresi' },
  car: { ...origins.gate, key:'car', minutes:7, label:'Kale çevresinde park et' }
};
function walkTime(from, to, quiet) {
  if (from.key === 'ulus' && to.key === 'kale') return quiet ? 19 : 13;
  const metres = distanceBetween(from, to);
  if (metres < 12) return 0;
  return Math.max(1, Math.round(metres * (quiet ? 1.47 : 1.2) / 76));
}

export function buildPlan(input, fix) {
  const options = normalize(input);
  const { start, minutes, stay, theme, mode, path, keep } = options;
  if (start === 'gps' && !validFix(fix)) return { error:'Başlangıç için konumunu al veya bir meydan seç.' };
  const origin = start === 'gps' ? { lat:fix.lat, lng:fix.lng, key:'gps', name:'Konumum' } : origins[start];
  const transfer = transfers[mode];
  const { priority, order } = themes[theme];
  const candidates = order.filter(key => key === keep || priority.includes(key));
  let best, minimum = Infinity;
  // Enumerate at most 64 subsets. Every route ends at the castle and respects the pin.
  for (let mask = 0; mask < 2 ** candidates.length; mask++) {
    const keys = candidates.filter((_, i) => mask & (1 << i));
    if (keep && !keys.includes(keep)) continue;
    keys.push('kale');
    let previous = transfer || origin;
    let travel = transfer?.minutes || 0;
    const stops = keys.map((key, i) => {
      const place = sites[key];
      const leg = walkTime(previous, place, path === 'quiet');
      previous = place;
      travel += leg;
      return { ...place, leg, stay, arrival:travel + i * stay };
    });
    const visits = stops.length * stay;
    const total = travel + visits;
    minimum = Math.min(minimum, total);
    if (total > minutes) continue;
    const score = priority.reduce((s, key, i) => s + (keys.includes(key) ? 2 ** (priority.length-i) : 0), 0);
    if (!best || stops.length > best.stops.length ||
        (stops.length === best.stops.length && score > best.score)) {
      best = { origin, transfer, stops, travel, visits, total, left:minutes-total, options, score };
    }
  }
  if (best) return best;
  const extra = minimum > 120 ? 'Başlangıç noktasını değiştir.' : 'Süreyi artır veya durak başına daha az zaman ayır.';
  return { error:'Bu seçimler için en az ' + minimum.toLocaleString('tr-TR') + ' dk gerekiyor. ' + extra, minimum };
}

export function readFix() {
  try { return JSON.parse(sessionStorage.getItem('rabicit:origin')); } catch { return null; }
}
