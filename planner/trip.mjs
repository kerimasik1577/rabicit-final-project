import { byKey } from '../culture/bank.mjs';
import { themes, modes, planQuery, formatDistance } from './plan.mjs?v=guide';
import { points, snap, streetPath } from './network.mjs?v=guide';
import { walkRoute } from '../radar/route.mjs?v=guide';
import { museumVisitStatus } from '../radar/museum-hours.mjs?v=guide';

const byId = id => document.getElementById(id);
export function makeTrack(plan, legs=plan.legs) {
  const start=plan.transfer || plan.origin;
  const route=[{...points[legs[0].ids[0]],label:start.name,step:0}];
  legs.forEach((leg,i)=>{
    const s=plan.stops[i];
    const label=route.at(-1).label;
    for (const id of leg.ids.slice(1,-1)) route.push({...points[id],label,step:i});
    route.push({...points[leg.ids.at(-1)],label:s.name,step:i+1,stay:s.stay,pause:i<legs.length-1});
  });
  return route;
}

export function freeTrack() {
  const stops=walkRoute.map(s=>({...snap(s),name:s.label}));
  const legs=stops.slice(1).map((s,i)=>streetPath(stops[i].id,s.id));
  return makeTrack({origin:stops[0],stops:stops.slice(1),legs}).map(p=>({...p,pause:false}));
}

function compare(plan, onPath) {
  const box=byId('compare');
  box.replaceChildren();
  const {options, alternative, stops, visits}=plan;
  const quiet=options.path==='quiet';
  const different=alternative && plan.legs.some((leg,i)=>leg.ids.join()!==plan.altLegs[i].ids.join());
  function card(data,isQuiet,active) {
    const excess=data.travel+visits-options.minutes;
    const link=document.createElement(active||excess>0?'div':'button');
    link.className='variant'+(active?' active':'');
    const title=document.createElement('b');
    title.textContent=(isQuiet?'Daha sakin':'En kısa')+(active?' · Seçili':excess>0?' · '+excess+' dk fazla':' · Seç');
    const detail=document.createElement('span');
    detail.textContent=formatDistance(data.metres)+' · '+(data.travel-(plan.transfer?.minutes||0))+' dk yürüme · '+data.density+'/100 yoğunluk';
    link.append(title,detail);
    if (!active && excess<=0) {
      link.type='button';
      link.onclick=()=>onPath(isQuiet?'quiet':'short');
    }
    box.append(link);
  }
  card(plan,quiet,true);
  if (different) card(alternative,!quiet,false);
  const label=document.createElement('small');
  label.textContent=different?'Aynı duraklar · Düşük puan daha sakin sokakları gösterir.':'Bu saatte aynı duraklar için iki seçenek örtüşüyor.';
  box.append(label);
  return different ? makeTrack(plan,plan.altLegs) : [];
}

export function showPanel(on) {
  if (byId('switcher').hidden) return;
  byId('my-plan').setAttribute('aria-pressed', String(on));
  byId('around').setAttribute('aria-pressed', String(!on));
  byId('trip').hidden = !on;
  document.querySelector('.radar-sidebar').classList.toggle('planned',on);
}

export function drawTrip(plan, route, radar, onWalk, onPath, initialOptions) {
  const { options, origin, stops, transfer, total, left, visits, travel } = plan;
  byId('switcher').hidden = false;
  byId('my-plan').onclick = () => showPanel(true);
  byId('around').onclick = () => showPanel(false);
  showPanel(true);
  byId('trip-title').textContent = options.theme==='all' && stops.length<byKey.size ? 'Tam tur · Kalan gezi' : themes[options.theme].title;
  byId('edit-plan').href = './?' + planQuery(initialOptions || options) + '#plan';
  document.querySelector('.site-brand').href = byId('edit-plan').href;
  byId('trip-meta').textContent = [modes[options.mode], options.path === 'quiet' ? 'Sakin rota' : 'Kısa rota', stops.length + ' durak'].join(' · ');
  byId('trip-budget').textContent = total + ' / ' + options.minutes + ' dk · ' + travel + ' dk yol + ' + visits + ' dk ziyaret · ' + left + ' dk kalır';
  byId('trip-note').textContent = 'Başlat ile simülasyonu dene. Her durakta quiz açılır. Haritaya dönüp Sürdür ile ilerle. Sokak yoğunluğu seçilen saat için simüle edilir. Duraklar en yakın yaya ağı noktasında gösterilir. Gerçek konumundan yaya tarifi için bir durakta Buraya yürü’yü seç. Saatler ve doluluk değişebilir.';
  if (transfer) byId('trip-note').textContent += ' Harita ve simülasyon örnek aktarmadan sonraki yürüyüşü gösterir.';
  const list = byId('trip-stops');
  list.replaceChildren();
  byId('trip').scrollTop = 0;
  byId('edit-plan').textContent = plan.revised ? 'Yeni gezi' : 'Düzenle';
  const nodes = [];
  const view = radar.plan(route,stops,compare(plan,onPath));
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
    const quizKey = point.key === 'car' ? 'gate' : point.key;
    if (byKey.has(quizKey)) {
      const quiz = document.createElement('button');
      quiz.type = 'button';
      quiz.dataset.quiz = quizKey;
      quiz.textContent = 'Görsel quiz';
      quiz.setAttribute('aria-label',point.name + ' görsel quizi');
      const guide=document.createElement('a');
      guide.href='./duraklar/'+quizKey+'.html?'+planQuery(initialOptions || options);
      guide.target='_blank';
      guide.rel='noopener';
      guide.className='trip-guide';
      guide.textContent='Mekânı incele ↗';
      guide.setAttribute('aria-label',point.name+' detayları (yeni sekme)');
      item.append(quiz,guide);
    }
    if (point.streets?.length) {
      const detail=document.createElement('details');
      const heading=document.createElement('summary');
      heading.textContent='Geçilen sokaklar';
      detail.append(heading,document.createTextNode(point.streets.join(' → ')));
      item.append(detail);
    }
    list.append(item);
    if (index !== null) nodes.push(item);
  }
  add(origin,0,'Başlangıç');
  if (transfer) add(transfer,null,transfer.label + ' · ' + transfer.minutes + ' dk');
  stops.forEach((stop,i) => {
    const visit = museumVisitStatus(stop);
    const status = visit ? ' · ' + visit.label : '';
    add(stop,i+1,formatDistance(stop.metres) + ' · ' + (stop.leg || '<1') + ' dk yürüyüş · ' + stop.stay + ' dk ziyaret' + status);
  });
  function mark(step) {
    nodes.forEach((node,j) => node.classList.toggle('here',j === step));
  }
  mark(0);
  return mark;
}
