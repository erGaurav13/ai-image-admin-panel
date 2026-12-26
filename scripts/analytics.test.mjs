import test from 'node:test';
import assert from 'node:assert/strict';
import {number,percent,bytes,chartValues,chartSegments} from '../src/features/analytics/utils/metrics.js';
test('unavailable metrics are distinct from zero',()=>{
  assert.equal(number(null),'—');assert.equal(number(0),'0');assert.equal(percent(null),'—');assert.equal(percent(0),'0.0%');
  assert.equal(bytes(1048576),'1.00 MiB');
});
test('chart gaps do not connect untracked days',()=>{
  const rows=[{v:null},{v:2},{v:3},{v:null},{v:0}];
  assert.deepEqual(chartSegments(rows,'v',(i,n)=>[i,n]),[[[1,2],[2,3]],[[4,0]]]);
  assert.deepEqual(chartValues(rows,['v']),{max:3,available:true});
  assert.deepEqual(chartValues([{v:null}],['v']),{max:1,available:false});
});
