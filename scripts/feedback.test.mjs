import test from 'node:test';
import assert from 'node:assert/strict';
import {filterParams,toForm,preparePatch,distributionPercent} from '../src/features/feedback/feedbackFields.js';
test('server filters omit blank inputs and validate numeric account ID',()=>{
 assert.deepEqual(filterParams({search:' image ',userId:'7',status:'NEW',rating:'1'}),{search:'image',userId:7,status:'NEW',rating:1});
 assert.deepEqual(filterParams({search:' ',rating:'',userId:''}),{});
 assert.throws(()=>filterParams({userId:'-1'}),/positive/);
});
test('update only changed fields and keep private notes separate from reply',()=>{
 const row={revision:3,status:'NEW',category:'OTHER',priority:'NORMAL',reply:'Thanks'};
 assert.equal(preparePatch(row,toForm(row)),null);
 assert.deepEqual(preparePatch(row,{...toForm(row),status:'RESOLVED',reply:' ',note:' internal '}),{revision:3,status:'RESOLVED',reply:null,note:'internal'});
 assert.equal(distributionPercent(0,0),0);assert.equal(distributionPercent(2,5),40);
});
