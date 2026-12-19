import { sites, streetLegs, assemble, minutesFor, stays, validFix } from './plan.mjs?v=rev1';
import { modelHour, snap, points } from './network.mjs';
import { altindagPlaces } from '../radar/route.mjs';
import { stops as passport } from '../culture/bank.mjs';
import { distanceBetween, crowdEstimate } from '../radar/places.mjs';
import { museumVisitStatus } from '../radar/museum-hours.mjs';

// Only add local, quiz-enabled landmarks with a reliable connection to the network.
export const catalog = {...sites};
for (const place of altindagPlaces) {
  const item = passport.find(s=>s.id===place.id);
  if (item && !catalog[item.key] && snap(place).distance<=50) {
    catalog[item.key]={...place,key:item.key,name:item.name};
  }
}
const known = k => typeof k==='string' && Object.hasOwn(catalog,k);
const unique = keys => new Set(keys).size===keys.length;
const keysOf = plan => plan.stops.map(s=>s.key);
export const limit = 240;

export function progress(plan, step, metres, started, gpsMinutes=null) {
  const done=plan.stops.slice(0,step);
  const transfer=started || gpsMinutes!==null ? null : plan.transfer;
  const spent=gpsMinutes ?? (minutesFor(metres)+done.reduce((sum,s)=>sum+s.stay,0)
    +(started ? plan.transfer?.minutes||0 : 0));
  return {done:done.map(s=>s.key),transfer,spent,left:Math.max(0,plan.options.minutes-spent)};
}

// Preserve the order of existing visits. At each step we may skip an optional
// visit, keep it, or insert one of up to three detours. For identical futures
// (next index, inserted set, last stop, count) only the shortest prefix matters.
function fit(origin, pending, required, extras, options, transfer, leg) {
  const begin=transfer||origin;
  const endMask=(1<<extras.length)-1;
  const layers=Array.from({length:pending.length+extras.length+1},()=>new Map());
  function push(i,mask,last,keys,legs,metres,depth) {
    const id=[i,mask,last.key,keys.length].join(':');
    const row=layers[depth].get(id);
    if (!row || metres<row.metres) layers[depth].set(id,{i,mask,last,keys,legs,metres});
  }
  push(0,0,begin,[],[],0,0);
  for (const [depth,states] of layers.entries()) {
    for (const {i,mask,last,keys,legs,metres} of states.values()) {
      if (i===pending.length) continue;
      function append(k,next,bits) {
        const part=leg(last,catalog[k],options.path==='quiet');
        if (part) push(next,bits,catalog[k],[...keys,k],[...legs,part],metres+part.metres,depth+1);
      }
      const k=pending[i];
      if (k!=='kale' && !required.has(k)) push(i+1,mask,last,keys,legs,metres,depth+1);
      if (k!=='kale' || mask===endMask) append(k,i+1,mask);
      extras.forEach((extra,j)=>{
        if (!(mask & (1<<j))) append(extra,i,mask|(1<<j));
      });
    }
  }
  const variants=[...layers.at(-1).values()].sort((a,b)=>b.keys.length-a.keys.length || a.metres-b.metres);
  if (!variants.length) return null;
  const time=v=>minutesFor(v.metres)+(transfer?.minutes||0)+v.keys.length*options.stay;
  const best=variants.find(v=>time(v)<=options.minutes) ||
    variants.reduce((a,b)=>time(a)<=time(b)?a:b);
  const plan=assemble(options,origin,transfer,best.keys,best.legs,leg,catalog);
  return {plan,allTime:time(variants[0]),allTravel:minutesFor(variants[0].metres),
    skipped:pending.filter(k=>!best.keys.includes(k))};
}

function closed(stop, now) {
  const arrival=now+stop.arrival*60000;
  const status=museumVisitStatus(stop,new Date(arrival));
  if (!status) return false;
  return ['closed','tickets'].includes(status.state) ||
    museumVisitStatus(stop,new Date(arrival+stop.stay*60000-1)).state==='closed';
}

// Create a snapshot once per dialog. The current trip is never modified in preview.
export function revision(plan, position, progress, now=Date.now()) {
  if (!validFix(position)) return {error:'GPS konumu bekleniyor. Konum netleşince tekrar dene.'};
  const node=snap(position);
  if (node.distance>100) return {error:'Konumun Kale çevresindeki yaya ağından uzak. Önce bölgeye dön.'};
  const transfer=progress.transfer;
  const origin=transfer ? plan.origin : {key:'here',lat:node.lat,lng:node.lng,name:'Şu anki konum'};
  const old=keysOf(plan);
  const done=[...new Set([...(plan.completed||[]),...progress.done])];
  const pending=old.filter(k=>!done.includes(k));
  if (!pending.length) return {error:'Ankara Kalesi’ne ulaştın. Bu gezi tamamlandı.'};
  const pin=pending.includes(plan.options.keep) ? plan.options.keep : '';
  const leg=streetLegs();
  const near=Object.keys(catalog).filter(k=>!old.includes(k) && !done.includes(k) &&
    distanceBetween(position,catalog[k])<=1000);
  const defaults={minutes:progress.left,stay:plan.options.stay,keep:pin,path:plan.options.path,extras:[]};

  function preview({minutes,stay,keep,path,extras}) {
    if (!Number.isInteger(minutes) || minutes<0 || minutes>limit) {
      return {error:'Kalan süre için 0–'+limit+' arasında tam dakika gir.'};
    }
    if (!stays.includes(stay) || !['short','quiet'].includes(path) ||
        (keep && !pending.includes(keep)) || !Array.isArray(extras) ||
        extras.length>3 || !unique(extras) || extras.some(k=>!near.includes(k))) {
      return {error:'Durak ve süre seçimlerini kontrol et.'};
    }
    modelHour(plan.options.hour);
    const options={...plan.options, minutes, stay, keep, path, mode:transfer ? plan.options.mode : 'walk'};
    const required=new Set([keep]);
    const base=fit(origin,pending,new Set(pending),[],plan.options,transfer,leg);
    const change=fit(origin,pending,required,extras,options,transfer,leg);
    if (!base || !change) return {error:'Bu konumdan duraklara yaya bağlantısı bulunamadı.'};
    const next=change.plan;
    next.completed=done;
    next.revised=true;
    const warnings=next.stops.filter(s=>closed(s,now)).map(s=>s.key);
    const offers=[];
    if (extras.length<3) for (const key of near) {
      if (extras.includes(key)) continue;
      const trial=fit(origin,pending,required,[...extras,key],options,transfer,leg);
      if (!trial) continue;
      const stop=trial.plan.stops.find(s=>s.key===key);
      if (closed(stop,now)) continue;
      const crowd=crowdEstimate(stop,new Date(now+stop.arrival*60000));
      const visit=museumVisitStatus(stop,new Date(now+stop.arrival*60000));
      const note=visit && visit.state!=='open' ? visit.label : '';
      offers.push({key,crowd,note,extraWalk:trial.allTravel-change.allTravel,
        extra:trial.allTime-change.allTime,skipped:trial.skipped,over:Math.max(0,-trial.plan.left),
        metres:trial.plan.metres});
    }
    offers.sort((a,b)=>a.over-b.over || a.skipped.length-b.skipped.length ||
      a.extra-b.extra || a.metres-b.metres || a.crowd.score-b.crowd.score);
    return {...change,previous:base.plan,offers:offers.slice(0,3),warnings};
  }
  return {preview,defaults,done,pending,offset:node.distance};
}

// Save only the approved order and its starting network node in this tab.
// Rebuild geometry from the local graph, never from stored HTML or coordinates.
export function checkpoint(plan) {
  const {minutes,stay,keep,path}=plan.options;
  return {minutes,stay,keep,path,keys:keysOf(plan),done:plan.completed,
    transfer:!!plan.transfer, node:plan.legs[0].ids[0]};
}

export function restore(original,data) {
  if (!data || !original?.stops) return;
  const {minutes,stay,keep,path,keys,done,transfer,node}=data;
  if (!Array.isArray(keys) || !Array.isArray(done) || !unique([...keys,...done]) ||
      ![...keys,...done].every(known) || keys.at(-1)!=='kale' ||
      !Number.isInteger(minutes) || minutes<1 || minutes>limit || !stays.includes(stay) ||
      !['short','quiet'].includes(path) || (keep!=='' && !keys.includes(keep)) ||
      !Number.isInteger(node) || !points[node] || snap(points[node]).distance>0 ||
      typeof transfer!=='boolean' || (transfer && (!original.transfer || done.length ||
        node!==original.legs[0].ids[0]))) return;
  const origin=transfer ? original.origin : {...points[node],key:'here',name:'Şu anki konum'};
  const options={...original.options,minutes,stay,keep,path,mode:transfer?original.options.mode:'walk'};
  modelHour(options.hour);
  const found=fit(origin,keys,new Set(keys),[],options,transfer?original.transfer:null,streetLegs());
  if (found && found.plan.left>=0) return {...found.plan,completed:done,revised:true};
}
