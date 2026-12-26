import test from 'node:test';
import assert from 'node:assert/strict';
import {retentionPayload,canRetry} from '../src/features/privacy/utils/privacyFields.js';
test('retention requires explicit valid periods and review reason',()=>{
 assert.deepEqual(retentionPayload({revision:3},{analyticsDays:'30',feedbackDays:0},' policy review '),{revision:3,confirm:true,analyticsDays:30,feedbackDays:0,reason:'policy review'});
 for(const value of ['',-1,1,29,30.5,3651])assert.throws(()=>retentionPayload({revision:0},{analyticsDays:value,feedbackDays:0},'reason'),/whole number/);
});
test('only retry and review states can be retried when activated',()=>{
 assert.equal(canRetry({status:'REVIEW'},true),true);assert.equal(canRetry({status:'RETRY'},false),false);assert.equal(canRetry({status:'COMPLETED'},true),false);
});
