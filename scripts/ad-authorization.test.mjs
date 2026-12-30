import test from 'node:test';
import assert from 'node:assert/strict';
import {approvalPayload,changedApprovals,toggleApproval} from '../src/features/ads/rewardAuthorizationFields.js';
const a='ca-app-pub-1234567890123456/111',b='ca-app-pub-1234567890123456/222';
const doc={revision:3,configuredAdUnitIds:[a,b],approvedAdUnitIds:[a]};
test('approval payload preserves full IDs, revision and change note',()=>{
 assert.deepEqual(approvalPayload(doc,[b,a],'  approve second  '),{revision:3,approvedAdUnitIds:[a,b],changeNote:'approve second'});
 assert.equal(changedApprovals([a,b],[b,a]),false);
 assert.deepEqual(toggleApproval([a],a,false),[]);
 assert.deepEqual(toggleApproval([a],a,true),[a]);
});
test('reject stale shape, unknown IDs, missing note and no-op changes',()=>{
 assert.throws(()=>approvalPayload({...doc,revision:undefined},[b],'note'),/Reload/);
 assert.throws(()=>approvalPayload(doc,['123'],'note'),/valid rewarded/);
 assert.throws(()=>approvalPayload(doc,[a,b,b],'note'),/valid rewarded/);
 assert.throws(()=>approvalPayload(doc,[b],' '),/change note/);
 assert.throws(()=>approvalPayload(doc,[a],'note'),/change first/);
 assert.deepEqual(approvalPayload(doc,[],'revoke').approvedAdUnitIds,[]);
});
