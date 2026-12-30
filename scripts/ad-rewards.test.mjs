import test from 'node:test';
import assert from 'node:assert/strict';
import {rewardParams,summaryView} from '../src/features/ad-rewards/rewardFields.js';
test('UTC filters preserve IDs and reject malformed dates',()=>{
 const f={day:'2026-12-30',status:'GRANTED',adUnit:'00123',firebaseUid:'001'};
 assert.deepEqual(rewardParams(f,2),{page:2,limit:20,...f});
 assert.throws(()=>rewardParams({...f,day:'2026-02-30'}),/date/);
 assert.throws(()=>rewardParams({...f,adUnit:'invalid'}),/numeric/);
});
test('counts reflect verified and rejected rows only',()=>{
 assert.deepEqual(summaryView({rows:[{_id:'GRANTED',count:2,credits:3},{_id:'REJECTED',count:1,credits:0}],uniqueUsers:2}),{granted:2,credits:3,rejected:1,users:2});
 assert.deepEqual(summaryView(undefined),{granted:0,credits:0,rejected:0,users:0});
});
