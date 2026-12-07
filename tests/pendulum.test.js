import test from 'node:test';
import assert from 'node:assert/strict';
import { analyze, parseMeasurements, exampleData, linearFit, exportCSV } from '../projects/pendulum-lab/core.js';
test('simulated data recovers the generating g after angle correction',()=>{
  const r=analyze(parseMeasurements(exampleData()),11,30);
  assert.ok(Math.abs(r.correctedG-9.81)<0.001);
  assert.ok(r.fit.r2>.99999);
  assert.ok(r.rows.every(row=>Math.abs(row.squared-(row.average/11)**2)<1e-12));
});
test('changing cycle count rescales T squared by N squared',()=>{
  const data=parseMeasurements(exampleData()),a=analyze(data,11,0),b=analyze(data,22,0);
  assert.ok(Math.abs(b.rows[0].squared*4-a.rows[0].squared)<1e-12);
  assert.ok(Math.abs(b.g-4*a.g)<1e-9);
  assert.equal(a.g,a.correctedG);
});
test('least squares includes a free intercept',()=>{const f=linearFit([{x:1,y:3},{x:2,y:5},{x:3,y:7}]);assert.equal(f.slope,2);assert.equal(f.intercept,1);assert.equal(f.r2,1);});
test('bad measurements, identical lengths and invalid parameters are rejected',()=>{
  for(const text of ['1,2,3','1,2,,4\n2,2,3,4\n3,2,3,4','1,2,3,4\n2,NaN,3,4\n3,2,3,4'])assert.throws(()=>parseMeasurements(text));
  const d=parseMeasurements(exampleData());
  assert.throws(()=>analyze(d,0,30));assert.throws(()=>analyze(d,11,91));assert.throws(()=>analyze(d,1.5,0));
  assert.throws(()=>linearFit([{x:1,y:1},{x:1,y:2},{x:1,y:3}]));
  assert.throws(()=>linearFit([{x:1,y:3},{x:2,y:2},{x:3,y:1}]));
});
test('export contains one numeric row for every input group',()=>{const r=analyze(parseMeasurements(exampleData()),11,30);assert.equal(exportCSV(r).split('\n').length,r.rows.length+1);});
