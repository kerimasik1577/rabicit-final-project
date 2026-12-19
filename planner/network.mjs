// OSM node IDs remain distinct at crossings without an explicit junction.
import data from './streets.mjs?v=guide';
import { distanceBetween } from '../radar/places.mjs?v=guide';

export const points = data.points.map(([lat,lng])=>({lat,lng}));
const links = points.map(()=>[]);
export const edges = [];
const components = new Int32Array(points.length).fill(-1);
const exposure = { primary:32, secondary:28, tertiary:24, pedestrian:20, residential:10, service:7, steps:5 };
for (const [kind,name,oneWay,ids] of data.ways) {
  for (let i=1;i<ids.length;i++) {
    const a=ids[i-1], b=ids[i];
    const p=points[a], q=points[b];
    const metres=distanceBetween(p,q);
    if (metres<0.01) continue;
    const edge={a,b,kind,name,metres,lat:(p.lat+q.lat)/2,lng:(p.lng+q.lng)/2};
    links[a].push({to:b,edge});
    if (!oneWay) links[b].push({to:a,edge});
    edges.push(edge);
  }
}
// Only snap to the principal connected street network, not isolated courtyards.
const groups=[];
for (let root=0;root<points.length;root++) {
  if (components[root]!==-1) continue;
  const queue=[root];
  components[root]=root;
  for (const id of queue) for (const {to} of links[id]) {
    if (components[to]===-1) {components[to]=root;queue.push(to);}
  }
  groups.push(queue);
}
const main=groups.sort((a,b)=>b.length-a.length)[0];
export function snap(place) {
  let id, distance=Infinity;
  for (const candidate of main) {
    const d=distanceBetween(place,points[candidate]);
    if (d<distance) { distance=d; id=candidate; }
  }
  return {id,distance,...points[id]};
}

// Synthetic footfall peaks. Amplitude, hour of peak, and spread in metres.
const centres=[
  [39.9425,32.8542,72,12,170], [39.9423,32.8577,80,14,152],
  [39.9394,32.8572,64,13,147], [39.938,32.8619,64,13,140],
  [39.9377,32.8635,70,15,102], [39.9411,32.8644,73,17,118],
  [39.9443,32.8581,70,13,148], [39.9367,32.8652,55,13,100],
  [39.9334,32.8641,70,18,184]
];
for (const edge of edges) {
  edge.influence=centres.map(([lat,lng,amp,,spread])=>amp*Math.exp(-0.5*(distanceBetween(edge,{lat,lng})/spread)**2));
}
export function ankaraHour() {
  return Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Istanbul',hour:'2-digit',hourCycle:'h23'}).format(new Date()));
}
export function validHour(value) {
  return /^([0-9]|1[0-9]|2[0-3])$/.test(String(value)) ? Number(value) : ankaraHour();
}
let currentHour;
const trees=new Map();
export function modelHour(hour) {
  if (currentHour===hour) return;
  currentHour=hour;
  trees.clear();
  const peaks=centres.map(([, , ,peak])=>0.15+0.85*Math.exp(-0.5*((hour-peak)/4.5)**2));
  const daylight=0.32+0.68*Math.exp(-0.5*((hour-14)/6)**2);
  for (const edge of edges) {
    const attraction=edge.influence.reduce((sum,v,i)=>sum+v*peaks[i],0);
    edge.density=Math.min(100,Math.round(5+(exposure[edge.kind]??12)*daylight+0.78*attraction));
    edge.quiet=edge.metres*(1+1.6*(edge.density/100)**2);
  }
}
modelHour(ankaraHour());

class Heap {
  items=[];
  push(item) {
    let i=this.items.length;
    while (i>0) {
      const parent=(i-1)>>1;
      if (this.items[parent][0]<=item[0]) break;
      this.items[i]=this.items[parent]; i=parent;
    }
    this.items[i]=item;
  }
  pop() {
    const min=this.items[0], tail=this.items.pop();
    if (this.items.length) {
      let i=0;
      while (2*i+1<this.items.length) {
        let j=2*i+1;
        if (j+1<this.items.length && this.items[j+1][0]<this.items[j][0]) j++;
        if (this.items[j][0]>=tail[0]) break;
        this.items[i]=this.items[j]; i=j;
      }
      this.items[i]=tail;
    }
    return min;
  }
}
function shortestTree(start,quiet) {
  const key=start+':'+quiet;
  if (trees.has(key)) return trees.get(key);
  const cost=new Float64Array(points.length).fill(Infinity);
  const prev=new Array(points.length);
  const heap=new Heap();
  cost[start]=0;
  heap.push([0,start]);
  while (heap.items.length) {
    const [d,id]=heap.pop();
    if (d!==cost[id]) continue;
    for (const {to,edge} of links[id]) {
      const next=d+(quiet?edge.quiet:edge.metres);
      if (next>=cost[to]) continue;
      cost[to]=next;
      prev[to]={id,edge};
      heap.push([next,to]);
    }
  }
  // Keep both route profiles for the 26 stops and starting points.
  if (trees.size>=64) trees.delete(trees.keys().next().value);
  trees.set(key,{cost,prev});
  return {cost,prev};
}
export function streetPath(start,end,quiet=false) {
  const {cost,prev}=shortestTree(start,quiet);
  if (!Number.isFinite(cost[end])) return null;
  const ids=[end], names=new Set();
  let metres=0, weighted=0, quietCost=0;
  for (let at=end;at!==start;) {
    const {edge,id}=prev[at];
    metres+=edge.metres;
    quietCost+=edge.quiet;
    weighted+=edge.metres*edge.density;
    if (edge.name) names.add(edge.name);
    ids.push(id);
    at=id;
  }
  return {ids:ids.reverse(),metres,weighted,quietCost,cost:cost[end],names:[...names].reverse()};
}

// Use OSRM outside the local extract. Never draw a connector through buildings.
export function localDirections(origin,target,quiet=false) {
  const from=snap(origin), to=snap(target);
  if (from.distance>45 || to.distance>50 || from.id===to.id) return null;
  const fast=streetPath(from.id,to.id);
  if (!fast) return null;
  const other=quiet && streetPath(from.id,to.id,true);
  const route=other && other.weighted/other.metres<fast.weighted/fast.metres ? other : fast;
  return {line:route.ids.map(id=>[points[id].lat,points[id].lng]),distance:route.metres,
    duration:route.metres*60/76,local:true};
}
