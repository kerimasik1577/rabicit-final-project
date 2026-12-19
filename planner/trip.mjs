import { themes, modes, planQuery } from './plan.mjs';
import { museumVisitStatus } from '../radar/museum-hours.mjs';

const byId = id => document.getElementById(id);
const coords = p => [p.lat,p.lng];
export function makeTrack(plan) {
  const route = [{ ...plan.origin, label:plan.origin.name, step:0 }];
  if (plan.transfer) route.push({ ...plan.transfer, label:plan.transfer.label, step:0 });
  const quiet = plan.options.path === 'quiet';
  // Schematic waypoints keep the simulation available even when routing is offline.
  function via(lat,lng) {
    const {label,step} = route.at(-1);
    route.push({lat, lng, label, step});
  }
  plan.stops.forEach((s,i) => {
    const from = route.at(-1);
    if (from.key === 'ulus' && s.key !== 'sulu') {
      if (quiet) {
        via(39.94015,32.85468);
        via(39.9398,32.85724);
        via(39.93820,32.85886);
        via(39.93771,32.86075);
      } else {
        via(39.9419,32.85614);
        via(39.94175,32.85842);
        via(39.94135,32.85973);
      }
      if (s.key === 'kale' && !quiet) via(39.9406,32.8628);
      else via(39.93855,32.86151);
    } else if (from.key === 'bus') {
      via(39.94319,32.86164);
      via(39.94043,32.86041);
    } else if (from.key === 'sulu') {
      via(quiet ? 39.9379 : 39.9396,32.85975);
    }
    if (s.key === 'kale' && (from.key !== 'ulus' || quiet) && from.key !== 'gps') {
      via(39.93773,32.86355);
      if (quiet) via(39.93896,32.8655);
      via(39.93964,32.86461);
    }
    route.push({ ...s, label:s.name, step:i+1, pause:i < plan.stops.length - 1 });
  });
  return route;
}

export function showPanel(on) {
  if (byId('switcher').hidden) return;
  byId('my-plan').setAttribute('aria-pressed', String(on));
  byId('around').setAttribute('aria-pressed', String(!on));
  byId('trip').hidden = !on;
  document.querySelector('.radar-sidebar').classList.toggle('planned',on);
}

export function drawTrip(plan, route, radar, onWalk) {
  const { options, origin, stops, transfer, total, left, visits, travel } = plan;
  byId('switcher').hidden = false;
  byId('my-plan').onclick = () => showPanel(true);
  byId('around').onclick = () => showPanel(false);
  showPanel(true);
  byId('trip-title').textContent = themes[options.theme].title;
  byId('edit-plan').href = './?' + planQuery(options) + '#plan';
  document.querySelector('.site-brand').href = byId('edit-plan').href;
  byId('trip-meta').textContent = [modes[options.mode], options.path === 'quiet' ? 'Sakin rota' : 'Kısa rota', stops.length + ' durak'].join(' · ');
  byId('trip-budget').textContent = total + ' / ' + options.minutes + ' dk · ' + travel + ' dk yol + ' + visits + ' dk ziyaret · ' + left + ' dk kalır';
  byId('trip-note').textContent = 'Başlat ile simülasyonu dene. Her durakta Sürdür ile ilerle. Kesikli çizgi şematiktir. Gerçek konumundan yaya tarifi için bir durakta Buraya yürü’yü seç. Saatler ve doluluk değişebilir.';
  const list = byId('trip-stops');
  const nodes = [];
  const view = radar.plan(route,stops);
  byId('frame-trip').onclick = view.fit;
  function add(point, index, sub) {
    const item = document.createElement('div');
    item.className = 'trip-item';
    const select = document.createElement('button');
    select.className = 'trip-point';
    select.innerHTML = '<b>' + (index || '•') + '</b><span>' + point.name + '<small>' + sub + '</small></span>';
    select.onclick = () => view.focus(point);
    item.append(select);
    if (index) {
      const walk = document.createElement('button');
      walk.className = 'walk-here';
      walk.textContent = 'Buraya yürü';
      walk.onclick = () => onWalk(point);
      item.append(walk);
    }
    list.append(item);
    if (index !== null) nodes.push(item);
  }
  add(origin,0,'Başlangıç');
  if (transfer) add(transfer,null,transfer.label + ' · ' + transfer.minutes + ' dk');
  stops.forEach((stop,i) => {
    const visit = museumVisitStatus(stop);
    const status = visit ? ' · ' + visit.label : '';
    add(stop,i+1,stop.leg + ' dk yürüyüş · ' + stop.stay + ' dk ziyaret' + status);
  });
  function mark(step) {
    nodes.forEach((node,j) => node.classList.toggle('here',j === step));
  }
  mark(0);
  return mark;
}
