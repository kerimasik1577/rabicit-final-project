import { walkRoute } from './route.mjs';
import { createPlaceService, crowdEstimate, distanceBetween, nearbyPlaces } from './places.mjs';
import { createRadarMap } from './map.mjs';
import { createSimulation } from './simulation.mjs';
import { museumVisitStatus } from './museum-hours.mjs';
import { createVisitDetails, updateCrowdBadge } from './visit-details.mjs';

const byId = id => document.getElementById(id);
const start = walkRoute[0];
let position = start;
let title = start.label;
let tracePoint = start;
let gpsWatch = null;
let gpsRun = 0;
let filter = 'all';
let follow = true;
let lastRender = -Infinity;
let previousNearby;
let previousStatus;
let radar;

const list = byId('places-list');
const notice = byId('radar-notice');
const cards = new Map();
const statuses = {
  loading: 'OpenStreetMap yükleniyor. Yerel noktalar gösteriliyor.',
  error: 'OpenStreetMap’e şu anda ulaşılamıyor. Mevcut noktalar gösteriliyor.',
  empty: 'OpenStreetMap bu alan için sonuç döndürmedi. Yerel noktalar gösteriliyor.',
  osm: 'OpenStreetMap ve yerel müze verileri. Doluluk tahminidir.'
};

function clearGps() {
  gpsRun += 1;
  if (gpsWatch !== null) navigator.geolocation.clearWatch(gpsWatch);
  gpsWatch = null;
  byId('btn-gps').setAttribute('aria-pressed', 'false');
}

function setLocation(next, nextTitle, trace = false) {
  position = next;
  title = nextTitle;
  radar.move(next, follow);
  if (trace && distanceBetween(tracePoint, next) >= 8) {
    radar.trace(next);
    tracePoint = next;
  }
}

function resetTrace(next) {
  tracePoint = next;
  radar.clearPath(next);
}

function makeCard(place) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'radar-place-card';
  const name = document.createElement('strong');
  name.className = 'text-sm';
  name.textContent = place.name;
  const distance = document.createElement('span');
  distance.className = 'radar-place-details';
  const badge = document.createElement('span');
  const visit = createVisitDetails();
  button.append(name, distance, visit.container, badge);
  if (place.desc) {
    const description = document.createElement('span');
    description.className = 'radar-place-description';
    description.textContent = place.desc;
    button.append(description);
  }
  button.addEventListener('click', () => {
    follow = false;
    radar.showPlace(place);
  });
  return { button, distance, badge, visit };
}

function renderList(places) {
  const visibleIds = new Set(places.map(place => place.id));
  for (const [id, card] of cards) {
    if (visibleIds.has(id)) continue;
    card.button.remove();
    cards.delete(id);
  }

  byId('nearby-count').textContent = places.length;
  byId('places-empty').hidden = places.length > 0;
  byId('places-empty').textContent = filter === 'all'
    ? '1 km yarıçapında kayıtlı mekân bulunamadı.'
    : 'Bu filtreye uygun mekân bulunamadı. Tümü seçeneğini deneyebilirsiniz.';

  places.forEach((place, index) => {
    let card = cards.get(place.id);
    if (!card) {
      card = makeCard(place);
      cards.set(place.id, card);
    }
    const current = list.children[index + 1];
    if (current !== card.button) list.insertBefore(card.button, current ?? null);
    card.distance.textContent = `${Math.round(place.distance)} m · Kuş uçuşu`;
    card.visit.update(place.visit);
    updateCrowdBadge(card.badge, place.crowd);
  });
}

function render() {
  const result = service.read(position);
  const now = new Date();
  const nearby = nearbyPlaces(result.places, position)
    .map(place => {
      const visit = museumVisitStatus(place, now);
      const crowd = !visit || visit.state === 'open' ? crowdEstimate(place, now) : null;
      return { ...place, visit, crowd };
    });
  const visible = nearby.filter(place => filter === 'all'
    || (filter === 'calm' && place.crowd?.level === 'low')
    || (filter === 'museum' && place.category === 'museum')
    || (filter === 'open-museums' && place.visit?.state === 'open'));

  // Loading a catalog announces its nearest place once. Movement then announces boundary entries.
  const newCatalog = previousStatus !== 'osm' && result.status === 'osm';
  const announcements = previousNearby && !newCatalog
    ? visible.filter(place => !previousNearby.has(place.id))
    : visible.slice(0, 1);

  previousNearby = new Set(nearby.map(place => place.id));
  previousStatus = result.status;
  radar.setPlaces(visible, announcements);
  renderList(visible);

  const calmest = visible.filter(place => place.crowd).reduce((best, place) => (best && best.crowd.score <= place.crowd.score ? best : place), null);
  byId('quiet-stop').textContent = calmest
    ? `${calmest.name} · ${Math.round(calmest.distance)} m · Tahmini %${calmest.crowd.score}`
    : 'Gösterilen mekânlar arasında durak önerisi yok.';
  byId('status-title').textContent = title;
  byId('status-coords').textContent = `${position.lat.toFixed(5)}, ${position.lng.toFixed(5)} · Yarıçap: 1 km`;
  if (notice.textContent !== statuses[result.status]) notice.textContent = statuses[result.status];
}

function update() {
  render();
  void service.refresh(position);
}

const service = createPlaceService(render);
const clock = byId('ankara-clock');
const ankaraClock = new Intl.DateTimeFormat('tr-TR', {
  timeZone: 'Europe/Istanbul', hourCycle: 'h23', hour: '2-digit', minute: '2-digit'
});

function updateClock() {
  const now = new Date();
  const display = ankaraClock.format(now);
  if (clock.textContent === display) return;
  clock.textContent = display;
  clock.dateTime = now.toISOString();
}

updateClock();
setInterval(updateClock, 1000);
document.addEventListener('visibilitychange', updateClock);

if (!globalThis.L) {
  notice.textContent = 'Harita yüklenemedi. Bağlantınızı kontrol edip sayfayı yenileyin.';
  byId('btn-sim').disabled = byId('sim-speed').disabled = byId('btn-gps').disabled = true;
} else {
  initialize();
}

function initialize() {
  radar = createRadarMap(globalThis.L, start, next => {
    simulation.reset();
    clearGps();
    follow = true;
    resetTrace(next);
    setLocation(next, 'Haritada seçilen konum');
    update();
  });

  const simulation = createSimulation(walkRoute, (next, index, waypoint) => {
    setLocation(next, index === walkRoute.length - 1 ? 'Yürüyüş tamamlandı' : walkRoute[index].label, true);
    const now = performance.now();
    if (waypoint || now - lastRender >= 200) {
      lastRender = now;
      byId('sim-step-label').textContent = `${index + 1}/${walkRoute.length} · ${walkRoute[index].label}`;
      update();
    }
  }, state => {
    const labels = { ready: 'Başlat', walking: 'Duraklat', paused: 'Sürdür', finished: 'Yeniden başlat' };
    byId('sim-text').textContent = labels[state];
    byId('sim-icon').textContent = state === 'walking' ? '⏸' : '🚶';
    byId('sim-progress-card').classList.toggle('hidden', state === 'ready');
    if (state === 'paused') render();
  });

  function toggleWalk() {
    clearGps();
    if (simulation.state === 'ready' || simulation.state === 'finished') {
      resetTrace(start);
      radar.center(start);
    }
    follow = true;
    simulation.toggle();
  }

  function setFilter(next) {
    filter = next;
    document.querySelectorAll('.filter-btn').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
    });
    update();
  }

  byId('btn-sim').addEventListener('click', toggleWalk);
  byId('sim-speed').addEventListener('change', event => simulation.setSpeed(event.target.value));
  byId('btn-gps').addEventListener('click', () => {
    if (gpsWatch !== null) {
      clearGps();
      title = 'GPS takibi durduruldu';
      render();
      return;
    }
    if (!navigator.geolocation) {
      title = 'Bu tarayıcı konum servisini desteklemiyor';
      render();
      return;
    }
    simulation.reset();
    follow = true;
    const run = ++gpsRun;
    title = 'GPS konumu alınıyor…';
    render();
    let firstFix = true;
    gpsWatch = navigator.geolocation.watchPosition(({ coords }) => {
      if (run !== gpsRun) return;
      const next = { lat: coords.latitude, lng: coords.longitude };
      if (firstFix) resetTrace(next);
      firstFix = false;
      setLocation(next, 'Cihaz konumu', true);
      update();
    }, error => {
      if (run !== gpsRun) return;
      title = error.code === 1 ? 'GPS izni verilmedi' : 'GPS konumu alınamadı';
      if (error.code === 1) clearGps();
      render();
    }, { enableHighAccuracy: true, maximumAge: 5000, timeout: 10_000 });
    byId('btn-gps').setAttribute('aria-pressed', 'true');
  });

  document.querySelectorAll('.filter-btn').forEach(button => {
    button.addEventListener('click', () => setFilter(button.dataset.filter));
  });
  document.querySelectorAll('.tab-btn').forEach(button => {
    button.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(tab => {
        tab.classList.toggle('text-blue-600', tab === button);
        tab.classList.toggle('text-slate-400', tab !== button);
      });
      if (button.dataset.tab === 'walk') toggleWalk();
      if (button.dataset.tab === 'calm') setFilter('calm');
      if (button.dataset.tab === 'district') {
        follow = false;
        radar.overview();
      }
      if (button.dataset.tab === 'radar') {
        follow = true;
        radar.center(position);
        setFilter('all');
      }
    });
  });

  update();
  setInterval(update, 1000);
}
