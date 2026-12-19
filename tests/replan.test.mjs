import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPlan, origins, sites } from '../planner/plan.mjs?v=guide';
import { progress, revision, restore, checkpoint, catalog } from '../planner/replan.mjs?v=guide';
import { streetPath, snap } from '../planner/network.mjs?v=guide';
import { makeTrack } from '../planner/trip.mjs?v=guide';
import { createSimulation } from '../radar/simulation.mjs?v=guide';
import { distanceBetween } from '../radar/places.mjs?v=guide';
import { byKey } from '../culture/bank.mjs';

const noon=Date.parse('2026-12-19T12:00:00+03:00');
const plan=buildPlan({hour:15});
const keys=p=>p.stops.map(s=>s.key);
const begin=p=>revision(p, makeTrack(p)[0],progress(p,0,0,false),noon);
const preview=(ctx, overrides={})=>ctx.preview({...ctx.defaults,...overrides});

test('a real simulation pause subtracts time once and never revisits its completed stop',()=>{
  let tick,here;
  globalThis.requestAnimationFrame=fn=>{tick=fn;return 1;};
  globalThis.cancelAnimationFrame=()=>{tick=null;};
  const route=makeTrack(plan);
  const sim=createSimulation(route,next=>{here=next},()=>{});
  sim.setSpeed(50);
  sim.toggle();
  tick(0);
  tick(100);
  assert.ok(sim.metres>0 && sim.metres<10);
  for(let t=200;t<200000 && sim.state==='walking';t+=100) tick(t);
  assert.equal(sim.state,'paused');
  assert.equal(sim.step,1);
  assert.ok(Math.abs(sim.metres-plan.legs[0].metres)<0.01);
  const spent=progress(plan,sim.step,sim.metres,true);
  assert.deepEqual(spent.done,['kelime']);
  assert.equal(spent.left,61);
  const ctx=revision(plan,here,spent,noon);
  const pinned=preview(ctx,{minutes:41,keep:'arslan'});
  assert.deepEqual(keys(pinned.plan),['arslan','kale']);
  assert.equal(pinned.plan.total,44);
  assert.equal(pinned.plan.left,-3);
  const result=preview(ctx,{minutes:41});
  assert.deepEqual(keys(result.previous),['erimtan','arslan','kale']);
  assert.deepEqual(keys(result.plan),['erimtan','kale']);
  assert.equal(result.plan.legs[0].ids[0],plan.legs[0].ids.at(-1));
  assert.deepEqual(result.skipped,['arslan']);
  assert.equal(result.plan.total,38);
  assert.ok(!result.offers.some(o=>o.key==='kelime'));
  const again=begin(result.plan);
  assert.deepEqual(again.done,['kelime']);
  assert.ok(!preview(again).offers.some(o=>o.key==='kelime'));
  sim.reset();
  assert.equal(sim.metres,0);
  assert.equal(sim.step,0);
});

test('proposals are side effect free, preserve the pinned visit and report infeasible minimum',()=>{
  const original=buildPlan({hour:15,keep:'sulu'});
  const before=structuredClone(original);
  const ctx=begin(original);
  const trial=preview(ctx,{minutes:0});
  assert.equal(ctx.defaults.keep,'sulu');
  assert.deepEqual(keys(trial.plan),['sulu','kale']);
  assert.ok(trial.plan.left<0);
  const exact=preview(ctx,{minutes:trial.plan.total});
  assert.equal(exact.plan.left,0);
  assert.deepEqual(original,before);
  assert.ok(preview(ctx,{minutes:NaN}).error);
  assert.ok(preview(ctx,{extras:['constructor']}).error);
  assert.ok(preview(ctx,{extras:['cukur','cukur']}).error);
  assert.ok(preview(ctx,{keep:'__proto__'}).error);
  assert.ok(revision(original,{lat:0,lng:0},progress(original,0,0,false)).error);
  assert.ok(revision(original,null,progress(original,0,0,false)).error);
  assert.ok(revision(original,sites.kale,progress(original,original.stops.length,original.metres,true)).error);
});

test('each of three additions is priced on streets, keeps quizzes and survives session restore',()=>{
  const ctx=begin(plan);
  const extras=[];
  for (let n=0;n<3;n++) {
    const a=preview(ctx,{minutes:180,extras});
    assert.ok(a.offers.length>0 && a.offers.length<=3);
    for (const offer of a.offers) {
      assert.ok(byKey.has(offer.key));
      assert.ok(!keys(a.plan).includes(offer.key));
      assert.ok(distanceBetween(catalog[offer.key],makeTrack(plan)[0])<=1000);
      const b=preview(ctx,{minutes:180,extras:[...extras,offer.key]});
      assert.equal(b.allTime-a.allTime,offer.extraWalk+15);
      assert.deepEqual(b.skipped,offer.skipped);
      assert.equal(b.plan.stops.at(-1).key,'kale');
      assert.deepEqual(keys(b.plan).filter(k=>keys(plan).includes(k)),keys(plan));
      assert.equal(b.plan.stops.at(-1).arrival+15,b.plan.total);
      for(const l of b.plan.legs) assert.deepEqual(l.ids,streetPath(l.ids[0],l.ids.at(-1)).ids);
    }
    extras.push(a.offers[0].key);
  }
  const b=preview(ctx,{minutes:180,extras});
  assert.equal(b.offers.length,0);
  const data=JSON.parse(JSON.stringify(checkpoint(b.plan)));
  const restored=restore(plan,data);
  assert.deepEqual(keys(restored),keys(b.plan));
  assert.equal(restored.total,b.plan.total);
  assert.deepEqual(makeTrack(restored),makeTrack(b.plan));
  assert.equal(restore(plan,{...data,node:-1}),undefined);
  assert.equal(restore(plan,{...data,keys:['__proto__','kale']}),undefined);
  assert.equal(restore(plan,{...data,keys:['kale','kale']}),undefined);
  assert.equal(restore(plan,{...data,minutes:1}),undefined);
});

test('before departure transfer is charged once, afterwards only walking remains',()=>{
  for (const mode of ['bus','car']) {
    const p=buildPlan({hour:14,mode});
    const fresh=preview(begin(p)).plan;
    assert.equal(fresh.total,p.total);
    assert.equal(fresh.transfer.minutes,7);
    const spent=progress(p,1,p.legs[0].metres,true);
    assert.equal(spent.spent,p.stops[0].arrival+p.options.stay);
    const ctx=revision(p,p.stops[0].access,spent,noon);
    const next=preview(ctx).plan;
    assert.equal(next.options.mode,'walk');
    assert.equal(next.transfer,null);
    assert.equal(next.travel,Math.ceil(next.metres/76));
  }
});

test('GPS elapsed time and explicit check-ins are independent of simulated stays',()=>{
  const elapsed=progress(plan,0,0,false,28);
  elapsed.done=['arslan'];
  const ctx=revision(plan,origins.gate,elapsed,noon);
  assert.equal(ctx.defaults.minutes,62);
  const a=preview(ctx,{path:'quiet',stay:10});
  assert.ok(!keys(a.plan).includes('arslan'));
  assert.equal(a.plan.legs[0].ids[0],snap(origins.gate).id);
  assert.equal(a.plan.options.path,'quiet');
  assert.equal(a.plan.visits,a.plan.stops.length*10);
  assert.ok(a.plan.total<=62);
  const late=revision(plan,origins.gate,elapsed,Date.parse('2026-12-19T20:00:00+03:00'));
  assert.ok(!preview(late).offers.some(o=>['anadolu','cengel'].includes(o.key)));
});

test('insertion cost is minimal for a single detour and deadlines select the most possible visits',()=>{
  const ctx=begin(plan);
  for(const offer of preview(ctx).offers) {
    const extra=preview(ctx,{minutes:180,extras:[offer.key]});
    const ids=[plan.legs[0].ids[0],...plan.stops.map(s=>s.access.id)];
    const k=snap(catalog[offer.key]).id;
    const min=Math.min(...plan.legs.map((leg,i)=>plan.metres-leg.metres+
      streetPath(ids[i],k).metres+streetPath(k,ids[i+1]).metres));
    assert.ok(Math.abs(extra.plan.metres-min)<1e-6);
  }
  for (let budget=1;budget<=90;budget+=4) {
    const r=preview(ctx,{minutes:budget});
    const counts=[];
    for(let mask=0;mask<8;mask++) {
      const order=keys(plan).filter((key,i)=>key==='kale'||(mask&(1<<i)));
      const direct=buildPlan({hour:15,minutes:120},null,order.join(','));
      if (direct.total<=budget) counts.push(order.length);
    }
    if (counts.length) assert.equal(r.plan.stops.length,Math.max(...counts));
    else assert.ok(r.plan.left<0);
  }
});
