import test from 'node:test';
import assert from 'node:assert/strict';
import { byKey, stops, forPlace, walkKeys } from '../culture/bank.mjs';
import { attempt, passport } from '../culture/progress.mjs';
import { sites, origins } from '../planner/plan.mjs?v=guide';
import { altindagPlaces, walkRoute } from '../radar/route.mjs?v=guide';

function storage() {
  const data = new Map();
  return {getItem:key=>data.get(key),setItem:(key,value)=>data.set(key,value)};
}

test('18 distinct panels cover all planner stops, starts, local radar points and walk legs',()=>{
  assert.equal(stops.length,18);
  assert.equal(byKey.size,18);
  assert.equal(walkRoute.length,walkKeys.length);
  walkKeys.forEach(key=>assert.ok(byKey.has(key)));
  const all = [...Object.values(sites),...Object.values(origins),...altindagPlaces];
  assert.equal(new Set(all.map(p=>forPlace(p).key)).size,18);
  for (const p of altindagPlaces) assert.equal(forPlace(p).id,p.id);
  assert.equal(forPlace({name:'Erimtan Arkeoloji ve Sanat Müzesi'}).key,'erimtan');
  assert.equal(forPlace({name:'Bilinmeyen müze'}),undefined);
  assert.equal(new Set(stops.flatMap(s=>s.questions.map(q=>q.prompt))).size,54);
  stops.forEach((s,i)=>{
    assert.equal(s.panel,i);
    assert.ok(s.alt);
    assert.equal(s.questions.length,3);
    for (const q of s.questions) {
      assert.equal(new Set(q.choices).size,3);
      assert.ok(q.why && q.prompt && q.choices.includes(q.answer));
    }
  });
});

test('every quiz scores all eight possible answer patterns with no duplicate answers or early rewards',()=>{
  for (const stop of stops) for (let mask=0;mask<8;mask++) {
    const db=storage(), book=passport(()=>db);
    const run=attempt(stop,book);
    let count=0;
    assert.equal(run.answer(2,run.questions[2].answer),undefined);
    run.questions.forEach((q,i)=>{
      assert.equal(book.read(stop.key),undefined);
      const correct=!!(mask & (1<<i));
      if (correct) count++;
      const choice=q.choices.find(c=>(c===q.answer)===correct);
      const {right,result}=run.answer(i,choice);
      assert.equal(right,correct);
      assert.equal(run.answer(i,choice),undefined);
      if (i<2) assert.equal(result,null);
      else {
        assert.equal(result.best,count);
        assert.equal(!!result.earned,count===3);
        assert.equal(result.attempts,1);
        assert.deepEqual(passport(()=>db).read(stop.key),result);
      }
    });
  }
});

test('retries preserve the first stamp, one per stop, including after reload',()=>{
  const db=storage(), book=passport(()=>db);
  book.complete('kale',2);
  book.complete('kelime',1);
  const stamp=book.complete('kale',3).earned;
  assert.ok(stamp);
  const next=passport(()=>db);
  assert.equal(next.complete('kale',3).earned,stamp);
  assert.deepEqual(next.complete('kale',0),{last:0,best:3,attempts:4,earned:stamp});
  assert.equal(next.read('kelime').earned,null);
  assert.equal(next.read('ulus'),undefined);
  assert.throws(()=>next.complete('ulus',4));
  assert.throws(()=>next.complete('other',3));
});

test('damaged storage is isolated and blocked writes retain in-page scores',()=>{
  const db=storage(), book=passport(()=>db);
  db.setItem('rabicit:culture:v1:kale','{');
  assert.equal(book.read('kale'),undefined);
  db.setItem('rabicit:culture:v1:kale','{"last":3,"best":3,"attempts":1,"earned":null}');
  assert.equal(book.read('kale'),undefined);
  db.setItem=()=>{throw Error('quota')};
  const record=book.complete('kale',3);
  assert.equal(book.temporary,true);
  assert.deepEqual(book.read('kale'),record);
  const denied=passport(()=>{throw Error('blocked')});
  assert.equal(denied.complete('ulus',2).best,2);
  assert.equal(denied.temporary,true);
});
