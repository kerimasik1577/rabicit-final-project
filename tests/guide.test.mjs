import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {sites,buildPlan,normalize,planQuery,tourDurations,stays} from '../planner/plan.mjs?v=guide';
import {progress,revision,restore,checkpoint} from '../planner/replan.mjs?v=guide';
import {makeTrack} from '../planner/trip.mjs?v=guide';
import {snap} from '../planner/network.mjs?v=guide';
import {stops,forPlace} from '../culture/bank.mjs';
import {details} from '../guide/content.mjs';
import {museumVisitStatus} from '../radar/museum-hours.mjs?v=guide';

test('each passport entry has a real local photo, attribution, static page, nearby links and planner pin',()=>{
  const media=JSON.parse(readFileSync('guide/photos.json'));
  const files=new Set();
  assert.equal(Object.keys(sites).length,18);
  assert.equal(readdirSync('duraklar').length,18);
  execFileSync(process.execPath,['scripts/build-guide.mjs','--check']);
  for (const stop of stops) {
    const key=stop.key;
    const place=sites[key];
    assert.equal(place.name,stop.name);
    assert.equal(forPlace(place).key,key);
    assert.ok(snap(place).distance<50);
    const html=readFileSync('duraklar/'+key+'.html','utf8');
    assert.ok(html.includes('data-quiz="'+key+'"') && html.includes('<h1>'+stop.name+'</h1>'));
    assert.ok(details[key][7].every(near=>near!==key && sites[near]));
    assert.ok(media[key].length);
    for(const item of media[key]) {
      const image=readFileSync('guide/photos/'+item.file);
      assert.equal(image.toString('ascii',8,12),'WEBP');
      assert.ok(image.length>10000 && !files.has(item.file));
      files.add(item.file);
      assert.match(item.source,/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
      assert.ok(item.author && item.license && item.terms.startsWith('https://creativecommons.org/'));
      assert.ok(html.includes(item.file) && html.includes(item.terms));
    }
    for(const [,url] of html.matchAll(/(?:src|href)="((?:\.\.?\/)[^"]+)"/g)) {
      assert.ok(existsSync('duraklar/'+url.split(/[?#]/)[0]),url);
    }
    const plan=buildPlan({keep:key,minutes:120});
    assert.ok(plan.stops.some(x=>x.key===key));
  }
  assert.equal(files.size,35);
});

test('full tours visit 18 distinct sites, finish at the castle and retain the budget',()=>{
  for(const path of ['short','quiet']) for(const start of ['ulus','gate','gps'])
  for(const mode of start==='ulus'?['walk','bus','car']:['walk']) {
    const position={lat:39.94,lng:32.86};
    for(const stay of stays) for(const minutes of tourDurations) {
      const plan=buildPlan({theme:'all',start,mode,path,stay,minutes,keep:'ulucanlar',hour:15},position);
      if(plan.error){assert.ok(plan.minimum>minutes && minutes<600);continue;}
      assert.equal(plan.stops.length,18);
      assert.deepEqual(new Set(plan.stops.map(s=>s.key)),new Set(Object.keys(sites)));
      assert.equal(plan.stops.at(-1).key,'kale');
      assert.equal(plan.total+plan.left,minutes);
      assert.equal(plan.visits,stay*18);
      assert.equal(makeTrack(plan).filter(p=>p.stay).length,18);
      assert.deepEqual(normalize(Object.fromEntries(new URLSearchParams(planQuery(plan.options)))),plan.options);
      assert.ok(!plan.stops.some(s=>s.access.distance>50));
    }
  }
});

test('long itinerary revisions preserve the original stop order and checkpoint',()=>{
  const initial=buildPlan({theme:'all',minutes:480,hour:15});
  const ctx=revision(initial,initial.stops[0].access,progress(initial,1,initial.legs[0].metres,true));
  const result=ctx.preview(ctx.defaults);
  assert.deepEqual(result.plan.stops.map(s=>s.key),initial.stops.slice(1).map(s=>s.key));
  assert.ok(result.plan.options.minutes>240);
  assert.deepEqual(makeTrack(restore(initial,checkpoint(result.plan))),makeTrack(result.plan));
  const shorter=ctx.preview({...ctx.defaults,minutes:90});
  assert.ok(shorter.plan.total<=90 && shorter.skipped.length>0);
  assert.equal(shorter.plan.stops.at(-1).key,'kale');
  assert.equal(museumVisitStatus(sites.cumhuriyet).state,'closed');
});
