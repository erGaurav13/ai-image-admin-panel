import test from 'node:test';
import assert from 'node:assert/strict';
import {adjustmentPayload,attemptFor,filterParams,summarize} from '../src/features/credit-ledger/utils/ledgerFields.js';
test('signed adjustment validated and retry reuses ID',()=>{
 const p=adjustmentPayload({userId:'1',amount:'-4',reason:'correction'});
 assert.deepEqual(p,{userId:1,amount:-4,reason:'correction'});
 const first=attemptFor(null,p,()=> 'one');
 assert.equal(attemptFor(first,p,()=> 'two').requestId,'one');
 assert.equal(attemptFor(first,{...p,amount:5},()=> 'two').requestId,'two');
 assert.throws(()=>adjustmentPayload({userId:'1',amount:'0',reason:'test'}),/nonzero/);
});
test('filters omit empty values and summary distinguishes restored/expired',()=>{
 assert.deepEqual(filterParams({userId:'7',status:'REVIEW',page:2}),{page:2,limit:20,userId:7,status:'REVIEW'});
 assert.throws(()=>filterParams({userId:'-1'}),/positive/);
 const stats=summarize({rows:[{_id:'REFUNDED',count:2,units:8,restored:5,expired:3}]});
 assert.equal(stats.REFUNDED.restored,5);assert.equal(stats.REFUNDED.expired,3);assert.equal(stats.SETTLED.units,0);
});
