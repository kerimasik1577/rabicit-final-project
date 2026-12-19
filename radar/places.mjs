import { altindagPlaces, walkRoute } from './route.mjs?v=guide';
import { museumAliases } from './museum-hours.mjs?v=guide';

export const RADIUS_METERS = 1000;
const REFRESH_METERS = 125;
const RETRY_MS = 30_000;
const OVERPASS = 'https://overpass.private.coffee/api/interpreter';
const radians = degrees => degrees * Math.PI / 180;

export function distanceBetween(a, b) {
  const value = Math.sin(radians(b.lat - a.lat) / 2) ** 2
    + Math.cos(radians(a.lat)) * Math.cos(radians(b.lat))
    * Math.sin(radians(b.lng - a.lng) / 2) ** 2;
  return 6_371_000 * 2 * Math.asin(Math.sqrt(Math.min(1, value)));
}

export function nearbyPlaces(places, position) {
  return places.map(place => ({ ...place, distance: distanceBetween(position, place) }))
    .filter(place => place.distance <= RADIUS_METERS)
    .sort((a, b) => a.distance - b.distance);
}

// The margin covers the entire 1 km circle around every segment of the route.
const routeBounds = [
  Math.min(...walkRoute.map(point => point.lat)) - 0.010,
  Math.min(...walkRoute.map(point => point.lng)) - 0.013,
  Math.max(...walkRoute.map(point => point.lat)) + 0.010,
  Math.max(...walkRoute.map(point => point.lng)) + 0.013
];

function inRegion({ lat, lng }) {
  const [south, west, north, east] = routeBounds;
  return lat >= south + 0.0091 && lat <= north - 0.0091
    && lng >= west + 0.0118 && lng <= east - 0.0118;
}

export function buildQuery(position) {
  const area = inRegion(position)
    ? routeBounds.map(value => value.toFixed(6)).join(',')
    : `around:${RADIUS_METERS},${position.lat.toFixed(6)},${position.lng.toFixed(6)}`;
  return `[out:json][timeout:12];(
    nwr["tourism"~"^(museum|attraction)$"](${area});
    nwr["historic"~"^(monument|castle)$"](${area});
  );out center;`;
}

function nameKey(name) {
  return name.toLocaleLowerCase('tr-TR').replace(/\s*\([^)]*\)/g, '').replace(/[^\p{L}\p{N}]/gu, '');
}

const catalogMuseums = altindagPlaces.filter(place => place.category === 'museum').map(place => ({
  place, aliases: museumAliases(place.id).map(nameKey)
}));

function matchMuseum(tags, position) {
  const names = [tags?.['name:tr'], tags?.name, tags?.['name:en'], tags?.alt_name]
    .filter(Boolean).flatMap(name => name.split(';').map(value => nameKey(value).replace(/^ankara/, '')));
  return catalogMuseums.find(({ place, aliases }) => distanceBetween(place, position) < 350
    && names.some(name => aliases.some(alias => name.startsWith(alias))))?.place;
}

function normalize(payload) {
  if (!Array.isArray(payload.elements) || payload.remark) throw new Error('Incomplete Overpass response');
  const places = new Map();
  for (const { type, id, tags, center, lat, lon } of payload.elements) {
    const name = (tags?.['name:tr'] || tags?.name)?.trim();
    const position = { lat: lat ?? center?.lat, lng: lon ?? center?.lon };
    if (!name || !Number.isFinite(position.lat) || !Number.isFinite(position.lng)) continue;
    const museum = matchMuseum(tags, position);
    if (museum) {
      places.set(museum.id, museum);
      continue;
    }
    const category = tags.tourism === 'museum' ? 'museum'
      : tags.historic === 'castle' ? 'castle'
      : tags.historic === 'monument' ? 'monument' : 'attraction';
    const place = { id: `${type}/${id}`, name, category, ...position };
    if (![...places.values()].some(other => nameKey(other.name) === nameKey(name)
        && distanceBetween(other, place) < 100)) {
      places.set(place.id, place);
    }
  }
  return [...places.values()];
}

export function createPlaceService(onUpdate) {
  let regional;
  let local;
  let inFlight = false;
  let lastError = null;

  function read(position) {
    const regionalPosition = inRegion(position);
    const localInRange = local && distanceBetween(local.center, position) < RADIUS_METERS;
    const cached = regionalPosition ? regional : localInRange ? local.places : undefined;
    return {
      places: cached?.length ? cached : altindagPlaces,
      status: lastError && (!cached?.length || !regionalPosition) ? 'error'
        : cached?.length ? 'osm'
        : cached ? 'empty' : 'loading'
    };
  }

  async function refresh(position) {
    const regionalRequest = inRegion(position);
    if (inFlight || (regionalRequest && regional) || (lastError && Date.now() - lastError < RETRY_MS)) return;
    const latestCenter = local?.center;
    if (!regionalRequest && latestCenter && !lastError && distanceBetween(latestCenter, position) < REFRESH_METERS) return;
    inFlight = true;
    try {
      const response = await fetch(`${OVERPASS}?${new URLSearchParams({ data: buildQuery(position) })}`,
        { signal: AbortSignal.timeout(16_000) });
      if (!response.ok) throw new Error(`Overpass HTTP ${response.status}`);
      const osmPlaces = normalize(await response.json());
      const places = osmPlaces.length
        ? [...osmPlaces, ...catalogMuseums.map(({ place }) => place).filter(museum => !osmPlaces.includes(museum))]
        : [];
      if (regionalRequest) regional = places;
      else local = { center: position, places };
      lastError = null;
    } catch {
      lastError = Date.now();
    } finally {
      inFlight = false;
      onUpdate();
    }
  }

  return { read, refresh };
}

const ankaraTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Istanbul', hourCycle: 'h23', hour: '2-digit', minute: '2-digit', weekday: 'short'
});

export function crowdEstimate(place, date = new Date()) {
  const time = Object.fromEntries(ankaraTime.formatToParts(date).map(({ type, value }) => [type, value]));
  const hour = Number(time.hour) + Number(time.minute) / 60;
  const museum = place.category === 'museum';
  const outdoor = place.category === 'castle' || place.category === 'attraction';
  const peak = museum ? 13.5 : outdoor ? 16 : 14.5;
  const daytime = Math.exp(-((hour - peak) ** 2) / (museum ? 15 : 27));
  const weekend = time.weekday === 'Sat' || time.weekday === 'Sun';
  const variation = [...place.name].reduce((value, char) => (value * 31 + char.codePointAt(0)) % 23, 0);
  const score = Math.min(96, Math.round(6 + daytime * ((museum ? 49 : outdoor ? 54 : 44)
    + (weekend ? 15 : 0) + variation)));
  if (score < 40) return { score, level: 'low', label: 'Düşük' };
  if (score < 70) return { score, level: 'medium', label: 'Orta' };
  return { score, level: 'high', label: 'Yoğun' };
}
