import { progress } from '../planner/replan.mjs?v=guide';
import { installRevision, recoverTrip } from '../planner/revision-ui.mjs?v=guide';
import { openQuiz } from '../culture/passport.mjs';
import { forPlace, walkKeys } from '../culture/bank.mjs';
import { buildPlan, readFix, sites } from '../planner/plan.mjs?v=guide';
import { drawTrip, makeTrack, freeTrack, showPanel } from '../planner/trip.mjs?v=guide';
import { walkRoute } from './route.mjs?v=guide';
import { createPlaceService, crowdEstimate, distanceBetween, nearbyPlaces } from './places.mjs?v=guide';
import { createRadarMap } from './map.mjs?v=guide';
import { createSimulation } from './simulation.mjs?v=guide';
import { createWalkingDirections } from './directions.mjs?v=guide';
import { museumVisitStatus } from './museum-hours.mjs?v=guide';
import { createVisitDetails, updateCrowdBadge } from './visit-details.mjs';

const byId = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const request = params.has('minutes') ? buildPlan(Object.fromEntries(params),readFix(),params.get('via') || '') : null;
let plan = request?.stops ? recoverTrip(request) || request : null;
let route = plan ? makeTrack(plan) : freeTrack();
let start = route[0];
let markStep;
let position = start;
let title = start.label;
let tracePoint = start;
let gpsWatch = null;
let gpsRun = 0;
let gpsFix = null;
let selectedTarget = plan?.stops[0];
let automaticTarget;
let requestWalkTo;
let filter = 'all';
let follow = true;
let lastRender = -Infinity;
let previousNearby;
let previousStatus;
let radar;

const list = byId('places-list');
const notice = byId('radar-notice');
const cards = new Map();
const directionCard = byId('directions-card');
const directionTitle = byId('directions-target');
const directionSummary = byId('directions-summary');
const directionOverview = byId('directions-overview');
const directionNote = byId('directions-note');
let directions = createWalkingDirections(showDirections,plan?.options.path==='quiet');
const defaultDestination = { ...walkRoute[0], id: 'ulus-square', name: 'Ulus Meydanı' };
const statuses = {
  loading: 'OpenStreetMap yükleniyor. Yerel noktalar gösteriliyor.',
  error: 'OpenStreetMap’e şu anda ulaşılamıyor. Mevcut noktalar gösteriliyor.',
  empty: 'OpenStreetMap bu alan için sonuç döndürmedi. Yerel noktalar gösteriliyor.',
  osm: 'OpenStreetMap ve yerel müze verileri. Doluluk tahminidir.'
};

function clearGps() {
  gpsRun += 1;
  if (gpsWatch !== null) navigator.geolocation.clearWatch(gpsWatch);
  gpsWatch = gpsFix = null;
  automaticTarget = undefined;
  directions.clear();
  byId('btn-gps').setAttribute('aria-pressed', 'false');
  byId('gps-label').textContent = 'Konum al';
}

function setLocation(next, nextTitle, trace = false) {
  position = next;
  title = nextTitle;
  radar.move(next, follow, Boolean(gpsFix));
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
  name.className = 'radar-place-title';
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
    selectedTarget = place;
    if (gpsWatch !== null) {
      requestWalkTo(place);
    } else {
      follow = false;
      radar.showPlace(place);
    }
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
  // Keep guide stops available even when Overpass returns an incomplete catalogue.
  const extra=result.places.filter(place=>{
    if (place.id.startsWith('local/')) return false;
    const stop=forPlace(place);
    return !stop || distanceBetween(sites[stop.key],place)>150;
  });
  const nearby = nearbyPlaces([...Object.values(sites), ...extra], position)
    .map(place => {
      const visit = museumVisitStatus(place, now);
      const crowd = !visit || visit.state === 'open' ? crowdEstimate(place, now) : null;
      return { ...place, visit, crowd };
    });
  if (gpsFix) {
    if (!selectedTarget && !automaticTarget) {
      automaticTarget = nearby.find(place => place.distance > 35 && (!place.visit || place.visit.state === 'open'))
        ?? defaultDestination;
    }
    void directions.update(gpsFix, selectedTarget ?? automaticTarget);
  }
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
  radar.setPlaces(visible, !plan && gpsWatch === null ? announcements : []);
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

function showDirections({ state, target, route, fit }) {
  const ready = state === 'ready';
  directionCard.hidden = state === 'idle';
  directionOverview.hidden = directionNote.hidden = !ready;
  radar?.setDirections(route?.line ?? [], target);
  const near = state === 'near' && forPlace(target);
  byId('near-quiz').hidden = !near;
  if (near) byId('near-quiz').dataset.quiz = near.key;
  if (state === 'idle') return;

  directionTitle.textContent = target.name;
  const labels = {
    loading: 'Yaya rotası hesaplanıyor…',
    locating: 'Rota için daha hassas bir GPS konumu bekleniyor…',
    near: 'Hedefin yakınındasın.',
    missing: 'Bu hedefe haritalanmış bir yaya rotası bulunamadı.',
    error: 'Yaya rota hizmeti şu anda yanıt vermiyor.'
  };
  let summary = labels[state];
  if (ready) {
    directionNote.textContent = route.local
      ? 'Yerel yaya ağı · En yakın sokak noktaları arasındaki tahmini yol. Geçitleri yerinde kontrol et.'
      : 'OSRM yaya tarifi · Yoğunluk tercihi uygulanmaz. Geçitleri yerinde kontrol et.';
    const distance = route.distance >= 1000
      ? `${(route.distance / 1000).toLocaleString('tr-TR', { maximumFractionDigits: 1 })} km`
      : `${Math.round(route.distance)} m`;
    summary = `${distance} · Yaklaşık ${Math.max(1, Math.round(route.duration / 60))} dk yürüyüş`;
  }
  if (directionSummary.textContent !== summary) directionSummary.textContent = summary;
  if (fit) radar.frameDirections();
}

function initialize() {
  radar = createRadarMap(globalThis.L, start, next => {
    if (plan || gpsWatch !== null) return;
    simulation.reset();
    follow = true;
    resetTrace(next);
    setLocation(next, 'Haritada seçilen konum');
    update();
  }, target => requestWalkTo(target), plan?.options.hour);

  let gpsStart, gpsDone=[];
  function moveSimulation(next,index,waypoint) {
    const point = route[index];
    setLocation(next, index === route.length - 1 ? 'Yürüyüş tamamlandı' : point.label, true);
    if (waypoint && plan && (index===0 || point.stay)) {
      markStep(point.step);
      if (point.stay) {
        const stop = plan.stops[point.step-1];
        queueMicrotask(() => openQuiz(stop.key));
      }
      selectedTarget = plan.stops[point.step] ?? plan.stops.at(-1);
    }
    if (!plan && waypoint) {
      byId('sim-quiz').hidden = false;
      byId('sim-quiz').dataset.quiz = walkKeys[point.step];
    }
    const now = performance.now();
    if ((waypoint && (!plan || point.stay || index===0)) || now - lastRender >= 200) {
      lastRender = now;
      byId('sim-step-label').textContent = plan
        ? `${point.step}/${plan.stops.length} · ${point.label}`
        : `${point.step + 1}/${walkRoute.length} · ${point.label}`;
      update();
    }
  }
  function simulationState(state) {
    const labels = { ready: 'Başlat', walking: 'Duraklat', paused: 'Sürdür', finished: 'Yeniden başlat' };
    byId('sim-text').textContent = labels[state];
    byId('sim-icon').textContent = state === 'walking' ? '⏸' : '🚶';
    byId('sim-progress-card').hidden = state === 'ready';
    if (state === 'paused') render();
    if (state === 'ready') markStep?.(0);
    byId('sim-replan').hidden = !plan || state==='finished';
  }
  let simulation = createSimulation(route, moveSimulation, simulationState);

  window.addEventListener('culture:open', () => {
    if (simulation.state === 'walking') simulation.toggle();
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
    showPanel(false);
    filter = next;
    document.querySelectorAll('.filter-btn').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
    });
    update();
  }

  byId('btn-sim').addEventListener('click', toggleWalk);
  byId('sim-speed').addEventListener('change', event => simulation.setSpeed(event.target.value));
  function startGps() {
    if (!navigator.geolocation) {
      title = 'Bu tarayıcı konum servisini desteklemiyor';
      render();
      return;
    }
    const prior=plan && simulation.state!=='finished' && simulation.state!=='ready'
      ? progress(plan,simulation.step,simulation.metres,true) : null;
    gpsDone=prior?.done || [];
    gpsStart=Date.now()-(prior?.spent||0)*60000;
    simulation.reset();
    follow = true;
    const run = ++gpsRun;
    title = 'GPS konumu alınıyor…';
    render();
    let firstFix = true;
    gpsWatch = navigator.geolocation.watchPosition(({ coords }) => {
      if (run !== gpsRun) return;
      const next = { lat: coords.latitude, lng: coords.longitude };
      if (firstFix) {
        resetTrace(next);
        radar.center(next);
      }
      firstFix = false;
      if (coords.accuracy <= 100) {
        gpsFix = next;
      } else if (!gpsFix) {
        showDirections({ state: 'locating', target: selectedTarget ?? { name: 'Yaya rotası' } });
      } else {
        return;
      }
      setLocation(next, 'Cihaz konumu', true);
      update();
    }, error => {
      if (run !== gpsRun) return;
      title = error.code === 1 ? 'GPS izni verilmedi' : 'GPS konumu alınamadı';
      if (error.code === 1) clearGps();
      render();
    }, { enableHighAccuracy: true, maximumAge: 5000, timeout: 10_000 });
    byId('btn-gps').setAttribute('aria-pressed', 'true');
    byId('gps-label').textContent = 'Takibi durdur';
  }

  requestWalkTo = target => {
    selectedTarget = target;
    follow = true;
    if (gpsWatch === null) startGps();
    else if (!gpsFix) showDirections({ state: 'locating', target });
    else update();
  };

  if (plan) {
    function snapshot() {
      if (simulation.state==='walking') simulation.toggle();
      const gps=gpsWatch!==null;
      return {plan,position:gps?gpsFix:position,step:simulation.step,metres:simulation.metres,
        started:simulation.state!=='ready',gpsDone,gpsMinutes:gps?Math.floor((Date.now()-gpsStart)/60000):null};
    }
    const onPath=installRevision(snapshot, next=>{
      simulation.reset();
      directions.clear();
      plan=next;
      route=makeTrack(plan);
      start=route[0];
      selectedTarget=plan.stops[0];
      directions=createWalkingDirections(showDirections,plan.options.path==='quiet');
      simulation=createSimulation(route,moveSimulation,simulationState);
      simulation.setSpeed(byId('sim-speed').value);
      follow=true;
      if (gpsWatch!==null) { gpsStart=Date.now(); gpsDone=[]; }
      resetTrace(gpsFix || start);
      setLocation(gpsFix || start, gpsFix?'Cihaz konumu':start.label);
      markStep=drawTrip(plan,route,radar,requestWalkTo,onPath,request.options);
      update();
    });
    markStep = drawTrip(plan, route, radar, requestWalkTo,onPath,request.options);
    if (plan.revised) byId('revision-note').textContent='Son onayladığın rota bu sekmede yeniden açıldı.';
    byId('sim-speed').value = '20';
    simulation.setSpeed(20);
  } else if (request?.error) {
    const note = document.createElement('a');
    note.href = './?' + params.toString() + '#plan';
    note.textContent = request.error + ' Planı düzenle.';
    note.className = 'radar-directions';
    document.querySelector('.radar-sidebar').prepend(note);
  }

  byId('btn-gps').addEventListener('click', () => {
    if (gpsWatch === null) {
      startGps();
    } else {
      clearGps();
      title = 'GPS takibi durduruldu';
      render();
    }
  });
  directionOverview.addEventListener('click', () => {
    follow = true;
    radar.frameDirections();
  });

  document.querySelectorAll('.filter-btn').forEach(button => {
    button.addEventListener('click', () => setFilter(button.dataset.filter));
  });
  document.querySelectorAll('.tab-btn').forEach(button => {
    button.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(tab => {
        tab.classList.toggle('active', tab === button);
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
