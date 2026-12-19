import { formatDistance, buildPlan, defaults, durations, tourDurations, modes, normalize, origins, planQuery, readFix, sites, stays, themes, validFix } from './plan.mjs?v=guide';
import { icon } from './icons.mjs';

const $ = id => document.getElementById(id);
const form = $('plan');
const storeKey = 'rabicit:plans:v1';
let plan, keep, pending = false, requestId = 0, messageTimer;
let fix = readFix();
document.querySelectorAll('[data-icon]').forEach(i => { i.innerHTML = icon(i.dataset.icon); });

function choices(name, options) {
  $(name).innerHTML = options.map(([value, title, symbol]) =>
    '<label><input type="radio" name="' + name + '" value="' + value + '"><span>' +
    (symbol ? icon(symbol) : '') + title + '</span></label>').join('');
}
for (let h=0;h<24;h++) $('hour').add(new Option(String(h).padStart(2,'0')+':00 · Ankara',String(h)));
function timeChoices(theme) {
  const full=theme==='all';
  choices('minutes',(full?tourDurations:durations).map(n=>[n,full?n/60+' saat':n+' dk']));
  form.elements.minutes.value=full?'600':'90';
}
timeChoices(defaults.theme);
choices('stay', stays.map(n => [n, n + ' dk']));
choices('mode', Object.entries(modes).map(([id,title]) => [id,title,id]));
choices('path', [['short','En kısa','short'],['quiet','Daha sakin','quiet']]);

function notify(message) {
  $('message').textContent = message;
  $('message').hidden = false;
  clearTimeout(messageTimer);
  messageTimer = setTimeout(() => { $('message').hidden = true; },3500);
}
function saved() {
  try {
    const values = JSON.parse(localStorage.getItem(storeKey)) || [];
    return values.map(normalize);
  } catch { return []; }
}
function save(entries) {
  try {
    localStorage.setItem(storeKey, JSON.stringify(entries));
    render();
    return true;
  } catch {
    notify('Bu tarayıcıda kayıt yapılamadı.');
    return false;
  }
}
function match(entries) {
  return entries.findIndex(e => planQuery(e) === planQuery(plan.options));
}
function load(input) {
  const values = normalize(input);
  requestId++;
  pending = false;
  keep = values.keep;
  timeChoices(values.theme);
  for (const [name, value] of Object.entries(values)) {
    if (name !== 'keep') form.elements.namedItem(name).value = String(value);
  }
  $('gps-info').textContent = validFix(fix) ? 'Bu sekmedeki son konum kullanılıyor.' : 'Konum izni isteğe bağlıdır.';
  render();
}
function render() {
  const config = normalize({ ...Object.fromEntries(new FormData(form)), keep });
  const { start, mode, path, minutes } = config;
  $('tour-note').hidden=config.theme!=='all';
  for (const link of document.querySelectorAll('[data-guide]')) {
    link.href='./duraklar/'+link.dataset.guide+'.html?'+planQuery(config);
  }
  form.elements.mode.value = mode;
  for (const input of form.elements.mode) input.disabled = start !== 'ulus' && input.value !== 'walk';
  const info = start !== 'ulus' ? 'Otobüs ve araç örnekleri için Ulus Meydanı’nı seç.' :
    mode === 'bus' ? 'Örnek aktarma · 312 ile Anafartalar’dan Bent Deresi’ne, ardından yürüyüş.' :
    mode === 'car' ? 'Örnek ulaşım · Kale çevresinde park edip yürüyerek devam et.' : '';
  $('transit-info').hidden = !info;
  $('transit-info').textContent = info;
  $('location').hidden = start !== 'gps';
  $('locate').disabled = pending;
  $('locate').textContent = validFix(fix) ? 'Konumu yenile' : 'Konumu al';
  $('pinned').hidden = !keep;
  $('pinned').textContent = keep ? 'Sabit durak · ' + sites[keep].name + '  ×' : '';
  document.querySelectorAll('[data-keep]').forEach(button => {
    const selected = button.dataset.keep === keep;
    button.setAttribute('aria-pressed', String(selected));
    button.textContent = selected ? 'Sabitlemeyi kaldır' : 'Rotada sabitle';
  });
  plan = buildPlan(config,fix);
  const entries = saved();
  $('count').textContent = entries.length;
  $('count').hidden = !entries.length;
  const active = !plan.error && match(entries) >= 0;
  $('bookmark').setAttribute('aria-pressed', String(active));
  $('bookmark').title = active ? 'Kaydı kaldır' : 'Geziyi kaydet';
  $('bookmark').setAttribute('aria-label',$('bookmark').title);
  $('create').disabled = $('bookmark').disabled = Boolean(plan.error) || pending;
  $('itinerary').replaceChildren();
  $('itinerary').scrollTop=0;
  $('breakdown').hidden = !!plan.error;
  if (plan.error) {
    $('summary').innerHTML = '<p class="error"></p>';
    $('summary').firstChild.textContent = pending ? 'GPS konumu bekleniyor…' : plan.error;
    return;
  }
  const { origin, transfer, stops, travel, visits, total, left } = plan;
  $('summary').innerHTML = '<div class="stats"><b>' + stops.length + ' durak</b><span>' + total + ' / ' + minutes +
    ' dk</span><small>' + (left ? left + ' dk kaldı' : 'Tam zamanında') + '</small></div>';
  function row(index, label, duration, key) {
    const line = document.createElement('li');
    line.innerHTML = '<span class="num" aria-hidden="true">' + index + '</span><span>' + label + '</span><small>' + duration + '</small>';
    if (key) {
      const detail=document.createElement('a');
      detail.href='./duraklar/'+key+'.html?'+planQuery(config);
      detail.textContent=key==='cumhuriyet'?label+' · Dış cephe (geçici kapalı)':label;
      line.children[1].replaceChildren(detail);
    }
    $('itinerary').append(line);
  }
  row('', origin.name, 'Başlangıç');
  if (transfer) row(icon(mode), transfer.label, transfer.minutes + ' dk');
  stops.forEach((s,i) => row(i+1,s.name, s.stay + ' dk',s.key));
  $('breakdown').innerHTML = '<div class="progress"><b style="width:' + 100*travel/minutes + '%"></b><b style="width:' +
    100*visits/minutes + '%"></b></div><span><strong>' + travel + ' dk</strong> ulaşım</span><span><strong>' + visits +
    ' dk</strong> ziyaret</span><small>' + formatDistance(plan.metres) + ' yürüyüş · Yoğunluk ' + plan.density + '/100 (simülasyon)' + '</small>';
}

function locate() {
  const id = ++requestId;
  const finish = (point, message) => {
    if (id !== requestId) return;
    pending = false;
    fix = point;
    $('gps-info').textContent = message;
    render();
  };
  if (!navigator.geolocation) return finish(null,'GPS kullanılamıyor. Bir meydan seçebilirsin.');
  pending = true;
  $('gps-info').textContent = 'Konum bekleniyor…';
  render();
  navigator.geolocation.getCurrentPosition(({coords}) => {
    if (id !== requestId) return;
    const point = { lat:coords.latitude, lng:coords.longitude };
    try { sessionStorage.setItem('rabicit:origin',JSON.stringify(point)); }
    catch { return finish(null,'Sekme depolaması kapalı. Bir meydan seçebilirsin.'); }
    finish(point, 'Konum alındı. Yalnızca bu sekmede kullanılır.');
  }, () => finish(null,'Konum alınamadı. Tekrar dene veya bir meydan seç.'), {timeout:10000,enableHighAccuracy:true,maximumAge:30000});
}
$('locate').onclick = locate;
form.addEventListener('change', e => {
  if (e.target.name === 'theme' && (e.target.value==='all' || !durations.includes(Number(form.elements.minutes.value)))) timeChoices(e.target.value);
  if (e.target.name === 'start') {
    if (e.target.value === 'gps') return locate();
    requestId++;
    pending = false;
    fix = null;
    try { sessionStorage.removeItem('rabicit:origin'); } catch { /* storage disabled */ }
  }
  render();
});
form.addEventListener('reset', e => {
  e.preventDefault();
  fix = null;
  try { sessionStorage.removeItem('rabicit:origin'); } catch { /* storage disabled */ }
  load(defaults);
  history.replaceState(null,'',location.pathname);
});
form.addEventListener('submit', e => {
  e.preventDefault();
  render();
  if (plan.error || pending) return;
  const query = planQuery(plan.options);
  history.replaceState(null,'','?' + query + '#plan');
  location.assign('./radar.html?' + query);
});
function pin(key) {
  keep = keep === key ? '' : key;
  render();
  if (keep) {
    form.scrollIntoView({block:'start'});
    notify(sites[keep].name + ' sabitlendi.');
  }
}
$('pinned').onclick = () => pin(keep);
$('tour').onclick=()=>{
  $('theme').value='all';
  timeChoices('all');
  render();
  form.scrollIntoView({block:'start'});
};
for(const type of new Set(Object.values(sites).map(s=>s.type))) $('guide-type').add(new Option(type,type));
function filterCatalog() {
  const clean=text=>text.toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i');
  const search=clean($('guide-search').value.trim());
  const type=$('guide-type').value;
  let count=0;
  for(const card of $('catalog').children) {
    const site=sites[card.dataset.site];
    card.hidden=!!(type && type!==site.type) || !clean(site.name+' '+site.desc).includes(search);
    if(!card.hidden) count++;
  }
  $('guide-count').textContent=count ? count+' durak':'Sonuç yok. Aramayı veya türü değiştir.';
}
$('guide-search').oninput=filterCatalog;
$('guide-type').onchange=filterCatalog;
for (const s of Object.values(sites)) {
  const card = document.createElement('article');
  card.dataset.site=s.key;
  card.innerHTML = '<a class="guide-entry" data-guide="'+s.key+'"><img src="./guide/photos/'+s.key+'.webp" alt="" loading="lazy" width="480" height="320"><span class="place-type">' + icon(s.type === 'Müze' ? 'museum' : 'castle') + s.type +
    '</span><h3>' + s.name + '</h3><span class="guide-link">Detayları gör →</span></a><p>' + s.desc + '</p>';
  if (s.key==='cumhuriyet') card.querySelector('.place-type').append(' · Geçici kapalı');
  if (s.key === 'kale') card.innerHTML += '<span class="fixed">Son durak</span>';
  else {
    const btn = document.createElement('button');
    btn.dataset.keep = s.key;
    btn.type = 'button';
    btn.onclick = () => pin(s.key);
    card.append(btn);
  }
  const quiz = document.createElement('button');
  quiz.type = 'button';
  quiz.dataset.quiz = s.key;
  quiz.textContent = 'Görsel quiz →';
  quiz.setAttribute('aria-label', s.name + ' görsel quizi');
  card.append(quiz);
  const actions=document.createElement('div');
  actions.className='guide-actions';
  actions.append(card.querySelector('[data-keep],.fixed'),quiz);
  card.append(actions);
  $('catalog').append(card);
}
filterCatalog();
$('bookmark').onclick = () => {
  const entries = saved();
  const index = match(entries);
  if (index >= 0) entries.splice(index,1);
  else entries.unshift(plan.options);
  if (save(entries)) notify(index >= 0 ? 'Kayıt kaldırıldı.' : 'Gezi bu tarayıcıya kaydedildi.');
};
function showSaved() {
  const entries = saved();
  $('saved-items').replaceChildren();
  if (!entries.length) $('saved-items').textContent = 'Henüz gezi kaydetmedin. Rota önizlemesindeki yer imi simgesini kullan.';
  entries.forEach((e,i) => {
    const line = document.createElement('div');
    line.className = 'saved-row';
    const open = document.createElement('button');
    open.innerHTML = themes[e.theme].title + ' · ' + e.minutes + ' dk' +
      '<small>' + (origins[e.start]?.name || 'Konumum') + ' · ' + modes[e.mode] + ' · ' + e.hour + ':00 · ' +
      (e.path === 'short' ? 'Kısa' : 'Sakin') + ' · ' + e.stay + ' dk/durak' +
      (e.keep ? ' · ' + sites[e.keep].name : '') + '</small>';
    open.onclick = () => {
      $('saved-list').close();
      load(e);
      form.scrollIntoView({block:'start'});
    };
    const remove = document.createElement('button');
    remove.textContent = 'Sil';
    remove.onclick = () => {
      entries.splice(i,1);
      if (save(entries)) showSaved();
    };
    line.append(open,remove);
    $('saved-items').append(line);
  });
}
$('saved').onclick = () => { showSaved(); $('saved-list').showModal(); };
$('close').onclick = () => $('saved-list').close();
load(Object.fromEntries(new URLSearchParams(location.search)));
window.addEventListener('pageshow', e => { if (e.persisted) render(); });
