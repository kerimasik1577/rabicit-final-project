import { forPlace } from '../culture/bank.mjs';
import { attachHeat } from '../planner/heat.mjs?v=guide';
import { RADIUS_METERS } from './places.mjs?v=guide';
import { createVisitDetails, updateCrowdBadge } from './visit-details.mjs';

const DISTRICT_CENTER = [39.9410, 32.8615];
const ANKARA_BOUNDARY = [
  [39.9560, 32.8480], [39.9585, 32.8660], [39.9520, 32.8850],
  [39.9360, 32.8860], [39.9280, 32.8710], [39.9305, 32.8520], [39.9415, 32.8465]
];

function asLatLng({ lat, lng }) {
  return [lat, lng];
}

function pinIcon(L, level) {
  return L.divIcon({
    className: 'radar-map-icon',
    html: `<span class="radar-pin crowd-${level}"></span>`,
    iconSize: [20, 20], iconAnchor: [10, 10], popupAnchor: [0, -12]
  });
}

function popupContent(place, onWalkTo) {
  const card = document.createElement('div');
  card.className = 'radar-popup';
  const title = document.createElement('strong');
  title.textContent = place.name;
  const distance = document.createElement('span');
  distance.className = 'radar-popup-distance';
  const badge = document.createElement('span');
  const visit = createVisitDetails(true);
  const routeButton = document.createElement('button');
  routeButton.type = 'button';
  routeButton.className = 'radar-route-button';
  routeButton.textContent = 'Buraya yürü';
  routeButton.addEventListener('click', () => onWalkTo(place));
  card.append(title, distance, visit.container, badge, routeButton);
  const stop = forPlace(place);
  if (stop) {
    const quiz = document.createElement('button');
    quiz.type = 'button';
    quiz.dataset.quiz = stop.key;
    quiz.textContent = 'Görsel quiz';
    const guide=document.createElement('a');
    guide.href='./duraklar/'+stop.key+'.html';
    guide.target='_blank';
    guide.rel='noopener';
    guide.textContent='Mekânı incele ↗';
    card.append(quiz,guide);
  }
  return {
    card,
    update(current) {
      distance.textContent = `Yayaya ${Math.round(current.distance)} m`;
      visit.update(current.visit);
      updateCrowdBadge(badge, current.crowd);
    }
  };
}

export function createRadarMap(L, start, onSelectPosition, onWalkTo, hour) {
  const map = L.map('map', { zoomControl: false }).setView(asLatLng(start), 14);
  L.control.zoom({ position: 'bottomright' }).addTo(map);
  const street = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
  }).addTo(map);
  const satellite = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 19,
    attribution: '&copy; Esri'
  });
  L.control.layers({ 'Altındağ Sokak Haritası': street, 'Altındağ Uydu Görünümü': satellite },
    null, { position: 'bottomleft' }).addTo(map);
  L.polygon(ANKARA_BOUNDARY, {
    color: '#1d4ed8', weight: 2, opacity: 0.65, fillOpacity: 0.04, dashArray: '8, 6'
  }).addTo(map).bindTooltip('Altındağ Tarihi ve Kültürel Bölge Sınırı', { sticky: true });

  attachHeat(L,map,hour);
  const circle = L.circle(asLatLng(start), {
    radius: RADIUS_METERS, color: '#2563eb', fillColor: '#3b82f6',
    fillOpacity: 0.10, weight: 2, dashArray: '6, 6', interactive: false
  }).addTo(map);
  const path = L.polyline([asLatLng(start)], { color: '#2563eb', weight: 4, interactive: false }).addTo(map);
  const routeOutline = L.polyline([], { color: '#fff', weight: 10, interactive: false }).addTo(map);
  const routeLine = L.polyline([], {
    className: 'radar-route-line', color: '#1d4ed8', weight: 6, interactive: false,
    attribution: '<a href="https://routing.openstreetmap.de/about.html">OSRM / FOSSGIS</a> · <a href="https://www.openstreetmap.org/fixthemap">Haritayı düzelt</a>'
  });
  const destination = L.circleMarker(asLatLng(start), {
    radius: 7, color: '#fff', weight: 3, fillColor: '#1d4ed8', fillOpacity: 1, interactive: false
  });
  const walker = L.marker(asLatLng(start), {
    icon: L.divIcon({
      className: 'radar-map-icon', html: '<span class="radar-walker" aria-hidden="true">🚶</span>',
      iconSize: [28, 28], iconAnchor: [14, 14]
    }),
    zIndexOffset: 1000, interactive: false, keyboard: false
  }).addTo(map);
  const tripLayers = L.layerGroup().addTo(map);
  const pins = new Map();
  const queue = new Set();
  let autoTimer;
  let autoId;
  let openCount = 0;

  function nextPopup() {
    if (openCount > 0 || !queue.size) return;
    const id = queue.values().next().value;
    queue.delete(id);
    const pin = pins.get(id);
    if (!pin) return;
    autoId = id;
    pin.marker.openPopup();
    autoTimer = setTimeout(() => pin.marker.closePopup(), 5000);
  }

  function setPlaces(places, announcements) {
    const visible = new Set(places.map(place => place.id));
    for (const [id, pin] of pins) {
      if (visible.has(id)) continue;
      queue.delete(id);
      pin.marker.remove();
      pins.delete(id);
    }

    for (const place of places) {
      const level = place.crowd?.level ?? 'inactive';
      let pin = pins.get(place.id);
      if (!pin) {
        const popup = popupContent(place, onWalkTo);
        const marker = L.marker(asLatLng(place), {
          icon: pinIcon(L, level), title: place.name, alt: place.name
        }).bindPopup(popup.card, { autoPan: false, maxWidth: 225, closeOnClick: false }).addTo(map);
        marker.on('popupopen', () => {
          openCount += 1;
          queue.delete(place.id);
        });
        marker.on('popupclose', () => {
          openCount -= 1;
          if (autoId === place.id) {
            clearTimeout(autoTimer);
            autoId = undefined;
          }
          // Give a marker click time to finish switching between popups.
          queueMicrotask(nextPopup);
        });
        pin = { marker, popup, level };
        pins.set(place.id, pin);
      }
      if (pin.level !== level) {
        pin.marker.setIcon(pinIcon(L, level));
        pin.level = level;
      }
      pin.popup.update(place);
    }

    for (const place of announcements) {
      if (pins.has(place.id) && !pins.get(place.id).marker.isPopupOpen()) queue.add(place.id);
    }
    nextPopup();
  }

  function move(position, follow, gps = false) {
    const location = asLatLng(position);
    walker.setLatLng(location);
    circle.setLatLng(location);
    if (!follow) return;
    const point = map.latLngToContainerPoint(location);
    const size = map.getSize();
    const outside = gps
      ? point.x < 36 || point.x > size.x - 36 || point.y < 64 || point.y > size.y - 100
      : point.distanceTo(size.divideBy(2)) > 38;
    if (outside) map.panTo(location, { animate: false });
  }

  function frameDirections() {
    if (!map.hasLayer(routeLine)) return;
    map.closePopup();
    map.fitBounds(routeLine.getBounds().extend(destination.getLatLng()), {
      paddingTopLeft: [28, 76], paddingBottomRight: [28, 100], maxZoom: 18, animate: false
    });
  }

  map.on('click', event => onSelectPosition(event.latlng));
  return {
    move, setPlaces, frameDirections,
    plan(route, stops, alternate) {
      tripLayers.clearLayers();
      if (alternate.length) L.polyline(alternate.map(asLatLng), {
        color:'#4d3b9b', weight:5, dashArray:'6 7', opacity:.95, interactive:false
      }).addTo(tripLayers);
      L.polyline(route.map(asLatLng),{color:'#fff',weight:9,interactive:false}).addTo(tripLayers);
      const track = L.polyline(route.map(asLatLng), {
        color: '#103e38', weight: 5, opacity: 1, interactive: false
      }).addTo(tripLayers);
      const markers = new Map();
      for (const [i, stop] of stops.entries()) {
        const marker = L.marker(asLatLng(stop.access), {
          title: (i + 1) + '. ' + stop.name, zIndexOffset: 700,
          icon: L.divIcon({
            className: 'trip-pin' + (i === stops.length - 1 ? ' trip-end' : ''),
            html: String(i + 1), iconSize: [30,30], iconAnchor: [15,15]
          })
        }).bindTooltip(stop.name).addTo(tripLayers);
        markers.set(stop.key, marker);
      }
      function fit() {
        map.closePopup();
        map.fitBounds(track.getBounds(), {
          paddingTopLeft: [38,95], paddingBottomRight: [38,48], maxZoom: 17, animate: false
        });
      }
      fit();
      return {
        fit,
        focus(point) {
          map.closePopup();
          map.setView(asLatLng(point.access || point), 17, { animate:false });
          markers.get(point.key)?.openTooltip();
        }
      };
    },
    setDirections(line, target) {
      routeOutline.setLatLngs(line);
      routeLine.setLatLngs(line);
      if (!line.length) {
        routeLine.remove();
        destination.remove();
        return;
      }
      destination.setLatLng(asLatLng(target)).addTo(map);
      routeLine.addTo(map);
    },
    trace: position => path.addLatLng(asLatLng(position)).bringToFront(),
    clearPath: position => path.setLatLngs([asLatLng(position)]),
    overview: () => map.setView(DISTRICT_CENTER, 14),
    center: position => map.panTo(asLatLng(position), { animate: false }),
    showPlace(place) {
      map.panTo(asLatLng(place), { animate: false });
      pins.get(place.id)?.marker.openPopup();
    }
  };
}
