import {sites, normalize, planQuery} from '../planner/plan.mjs?v=guide';
import {museumVisitStatus} from '../radar/museum-hours.mjs?v=guide';

const key=document.body.dataset.place;
const place=sites[key];
const $=id=>document.getElementById(id);
const options=normalize(Object.fromEntries(new URLSearchParams(location.search)));
const back=planQuery(options);
$('go-back').href='../?'+back+'#duraklar';
for (const link of document.querySelectorAll('[data-near]')) link.search=back;
const add=$('add');
const keep=key==='kale' || options.theme==='all' ? options.keep:key;
add.href='../?'+planQuery({...options,keep})+'#plan';
if (key===options.keep || options.theme==='all') add.textContent='Planımı gör →';
if (options.theme!=='all' && key!=='kale' && options.keep && key!==options.keep) {
  $('plan-note').textContent='Bu seçim mevcut sabit durağın ('+sites[options.keep].name+') yerini alır.';
}

const figures=[...document.querySelectorAll('.gallery figure')];
let active=0;
for (const button of document.querySelectorAll('[data-step]')) {
  button.onclick=()=>{
    figures[active].hidden=true;
    active=(active+Number(button.dataset.step)+figures.length)%figures.length;
    figures[active].hidden=false;
  };
}
function refreshHours() {
  const visit=museumVisitStatus(place);
  if (!visit || visit.state==='unknown') return;
  const state=document.createElement('strong');
  state.textContent='Şu anda · '+visit.label;
  if (visit.state!=='open') state.className='attention';
  const details=[visit.weekly,visit.detail,visit.note].filter(Boolean);
  $('hours').replaceChildren(state,...details.map(text=>{
    const line=document.createElement('div');
    line.textContent=text;
    return line;
  }));
  if (visit.source && visit.source!==document.querySelector('.visit a').href) {
    $('schedule').hidden=false;
    $('schedule').href=visit.source;
  }
}
refreshHours();
setInterval(refreshHours,60000);
