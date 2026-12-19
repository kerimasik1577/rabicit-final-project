import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPlan, defaults, normalize, planQuery, durations, stays, modes, themes, sites } from '../planner/plan.mjs';
import { makeTrack } from '../planner/trip.mjs';
import { createSimulation } from '../radar/simulation.mjs';
import { walkRoute } from '../radar/route.mjs';

test('90-minute castle walk matches the source example and survives the round trip', () => {
  const p = buildPlan({});
  assert.deepEqual(p.stops.map(s => s.key), ['kelime','arslan','erimtan','kale']);
  assert.deepEqual([p.total, p.travel, p.visits, p.left], [88,28,60,2]);
  assert.deepEqual(buildPlan(Object.fromEntries(new URLSearchParams(planQuery(p.options)))),p);
  assert.deepEqual(buildPlan({minutes:30}).stops.map(s=>s.key),['kale']);
  assert.equal(buildPlan({minutes:30,path:'quiet'}).minimum,34);
  assert.equal(buildPlan({minutes:30,path:'quiet',stay:10}).total,29);
});

test('corrupt parameters cannot inject a place or modify timing or travel mode', () => {
  const dirty = { start:'__proto__', theme:'constructor', mode:'toString', keep:'<script>', stay:0, minutes: NaN };
  assert.deepEqual(normalize(dirty), defaults);
  assert.equal(buildPlan({start:'gps'}).stops,undefined);
  assert.ok(buildPlan({start:'gps'},{lat:0,lng:0}).minimum>120);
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
  for (const theme of Object.keys(themes))
  for (const path of ['short','quiet'])
  for (const keep of ['', ...Object.keys(sites).filter(k => k!=='kale')]) {
    const args = {start,mode,minutes,stay,theme,path,keep};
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
    assert.deepEqual(route.filter(p=>p.stay).map(p=>p.key),plan.stops.map(s=>s.key));
  }
  assert.equal(checked,2880);
});

test('simulation stops at visits, resumes, resets, and does not pause on the old radar', () => {
  let tick, t = 0;
  globalThis.requestAnimationFrame = fn => {tick=fn;return 1;};
  globalThis.cancelAnimationFrame = () => {tick=null;};
  for (const route of [makeTrack(buildPlan(defaults)), walkRoute]) {
    const pauses = [];
    let here;
    const sim = createSimulation(route, (p,i,at)=>{ if(at) here=i; }, state => {
      if(state==='paused') pauses.push(route[here].name);
    });
    sim.setSpeed(50);
    sim.toggle();
    for(let i=0;i<2000 && sim.state!=='finished';i++) {
      if(sim.state==='paused') { tick=null; sim.toggle(); }
      tick(t+=100);
    }
    assert.deepEqual(pauses,route.filter(p=>p.pause).map(p=>p.name));
    assert.equal(sim.state,'finished');
    sim.toggle();
    assert.equal(here,0);
    sim.reset();
    assert.equal(sim.state,'ready');
  }
});
