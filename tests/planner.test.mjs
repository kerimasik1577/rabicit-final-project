import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPlan, defaults, normalize, planQuery, durations, stays, modes, themes, sites } from '../planner/plan.mjs?v=guide';
import { edges,points,modelHour,snap,streetPath,validHour,localDirections } from '../planner/network.mjs?v=guide';
import { makeTrack,freeTrack } from '../planner/trip.mjs?v=guide';
import { createSimulation } from '../radar/simulation.mjs?v=guide';
import { walkRoute } from '../radar/route.mjs?v=guide';

test('90-minute castle walk optimizes the order on OSM streets and survives the round trip', () => {
  const p = buildPlan({});
  assert.deepEqual(p.stops.map(s => s.key), ['kelime','erimtan','arslan','kale']);
  assert.deepEqual([p.total, p.travel, p.visits, p.left], [88,28,60,2]);
  assert.deepEqual(buildPlan(Object.fromEntries(new URLSearchParams(planQuery(p.options)))),p);
  assert.deepEqual(buildPlan({minutes:30}).stops.map(s=>s.key),['kale']);
  assert.equal(buildPlan({minutes:30,stay:20}).minimum,34);
  assert.equal(buildPlan({minutes:30,path:'quiet',stay:10,hour:15}).total,24);
});

test('corrupt parameters cannot inject a place or modify timing or travel mode', () => {
  const dirty = { start:'__proto__', theme:'constructor', mode:'toString', keep:'<script>', stay:0, minutes: NaN };
  assert.deepEqual(normalize(dirty), defaults);
  assert.equal(buildPlan({start:'gps'}).stops,undefined);
  assert.match(buildPlan({start:'gps'},{lat:0,lng:0}).error,/uzak/);
  assert.equal(buildPlan({start:'gate',mode:'car'}).options.mode,'walk');
  const query = planQuery({...defaults,start:'gps',lat:39.94,lng:32.85});
  assert.doesNotMatch(query,/39.94|32.85|lat|lng/);
});

test('budgets, pins, stop order and simulation geometry over all selections', () => {
  let checked = 0;
  for (const start of ['ulus','gate','gps'])
  for (const mode of start === 'ulus' ? Object.keys(modes) : ['walk'])
  for (const minutes of durations)
  for (const stay of stays)
  for (const theme of Object.keys(themes).filter(k=>k!=='all'))
  for (const path of ['short','quiet'])
  for (const keep of ['', ...Object.keys(sites).filter(k => k!=='kale')]) {
    const args = {start,mode,minutes,stay,theme,path,keep,hour:15};
    const plan = buildPlan(args,{lat:39.94001,lng:32.8601});
    checked++;
    if (plan.error) { assert.ok(plan.minimum > minutes); continue; }
    assert.deepEqual(plan.options,args);
    assert.equal(plan.stops.at(-1).key,'kale');
    assert.ok(!keep || plan.stops.some(s => s.key === keep));
    assert.equal(plan.stops.length, new Set(plan.stops.map(s => s.key)).size);
    assert.ok(plan.left>=0);
    assert.equal(plan.total+plan.left,minutes);
    assert.equal(plan.total,plan.visits+plan.travel);
    assert.equal(plan.visits,stay*plan.stops.length);
    assert.equal(plan.stops.at(-1).arrival+stay,plan.total);
    assert.equal(plan.travel,plan.stops.reduce((n,s) => n+s.leg,plan.transfer?.minutes||0));
    const route = makeTrack(plan);
    assert.ok(route.every(p=>Number.isFinite(p.lat)&&Number.isFinite(p.lng)&&p.label));
    assert.equal(route.filter(p=>p.pause).length,plan.stops.length-1);
    assert.deepEqual(route.filter(p=>p.stay).map(p=>p.label),plan.stops.map(s=>s.name));
  }
  assert.equal(checked,28080);
});

test('simulation stops at visits, resumes, resets, and does not pause on the old radar', () => {
  let tick, t = 0;
  globalThis.requestAnimationFrame = fn => {tick=fn;return 1;};
  globalThis.cancelAnimationFrame = () => {tick=null;};
  for (const route of [makeTrack(buildPlan(defaults)), freeTrack(), walkRoute]) {
    const pauses = [];
    let here;
    const sim = createSimulation(route, (p,i,at)=>{ if(at) here=i; }, state => {
      if(state==='paused') pauses.push(route[here].label);
    });
    sim.setSpeed(50);
    sim.toggle();
    for(let i=0;i<2000 && sim.state!=='finished';i++) {
      if(sim.state==='paused') { tick=null; sim.toggle(); }
      tick(t+=100);
    }
    assert.deepEqual(pauses,route.filter(p=>p.pause).map(p=>p.label));
    assert.equal(sim.state,'finished');
    sim.toggle();
    assert.equal(here,0);
    sim.reset();
    assert.equal(sim.state,'ready');
  }
});

test('every track edge exists in the extract and every stop is attached to the street graph',()=>{
  const pairs=new Set();
  const key=p=>p.lat+','+p.lng;
  for (const {a,b} of edges) {
    const x=key(points[a]), y=key(points[b]);
    pairs.add(x+'>'+y); pairs.add(y+'>'+x);
  }
  for (const p of Object.values(sites)) assert.ok(snap(p).distance<50);
  const tracks=[freeTrack()];
  for(const path of ['short','quiet']) for(const theme of Object.keys(themes)) for(const mode of Object.keys(modes)) {
    const plan=buildPlan({hour:15,minutes:120,stay:10,path,mode,theme});
    tracks.push(makeTrack(plan));
  }
  for(const track of tracks) for(let i=1;i<track.length;i++) {
    const x=key(track[i-1]), y=key(track[i]);
    assert.ok(x===y || pairs.has(x+'>'+y));
  }
});

test('same stops, different walk, distance-weighted heat and reversible comparison',()=>{
  const a=buildPlan({hour:15});
  const order=a.stops.map(s=>s.key).join(',');
  const b=buildPlan({...a.options,path:'quiet'},null,order);
  assert.ok(a.density>b.density && a.metres<b.metres);
  assert.deepEqual(a.alternative,{density:b.density,metres:b.metres,travel:b.travel});
  assert.equal(a.metres,b.alternative.metres);
  const night=buildPlan({hour:2});
  assert.ok(night.density<a.density);
  assert.equal(night.metres,a.metres);
  assert.equal(validHour('0'),0);
  assert.equal(validHour('23'),23);
  assert.ok(edges.every(e=>e.density>=0 && e.density<=100));
  assert.equal(buildPlan({hour:15}).density,a.density);
  assert.equal(buildPlan({},null,'__proto__,kale').total,a.total);
});

test('shortest and quiet trees satisfy independent edge optimality checks',()=>{
  modelHour(15);
  const target=snap(sites.kale).id;
  for (const quiet of [false,true]) {
    const source=snap(sites.arslan).id;
    const path=streetPath(source,target,quiet);
    assert.equal(path.ids[0],source);
    assert.equal(path.ids.at(-1),target);
    const dist=new Float64Array(points.length).fill(Infinity);
    dist[source]=0;
    for (let i=0;i<points.length;i++) {
      let changed=false;
      for (const e of edges) {
        const cost=quiet?e.quiet:e.metres;
        if (dist[e.a]+cost<dist[e.b]) {dist[e.b]=dist[e.a]+cost;changed=true;}
        if (dist[e.b]+cost<dist[e.a]) {dist[e.a]=dist[e.b]+cost;changed=true;}
      }
      if (!changed) break;
    }
    assert.ok(Math.abs(path.cost-dist[target])<1e-5);
  }
});

test('GPS uses actual graph segments where covered and yields to OSRM outside',()=>{
  modelHour(15);
  const start=sites.arslan, end=sites.kale;
  const short=localDirections(start,end);
  const quiet=localDirections(start,end,true);
  assert.ok(quiet.line.length>10 && quiet.distance>short.distance);
  assert.equal(localDirections({lat:0,lng:0},end),null);
  assert.ok(quiet.local && short.local);
});
