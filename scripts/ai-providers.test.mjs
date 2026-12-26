import test from 'node:test';
import assert from 'node:assert/strict';
import {toForm,preparePayload,changeProvider,usageView,describeChanges} from '../src/features/ai-providers/utils/providerFields.js';
const provider={id:'a',project:'project-a',location:'global',enabled:false,priority:100,weight:1,maxConcurrent:2,dailyLimit:100,models:['gemini-2.5-pro'],allowedModels:['gemini-2.5-pro'],credentialReady:true,label:'A',health:{},usage:{}};
const doc={revision:0,mode:'LEGACY',fallbackEnabled:false,providers:[provider],manifestConfigured:true};
test('only writable fields are submitted and immutable edits',()=>{
 const initial=toForm(doc),next=changeProvider(initial,'a','enabled',true);
 assert.equal(initial.providers[0].enabled,false);
 const payload=preparePayload({...next,mode:'PRIMARY'},doc,'enable');
 assert.equal(payload.providers[0].enabled,true);
 assert.equal('credentialReady' in payload.providers[0],false);
 assert.equal('health' in payload.providers[0],false);
 assert.equal(describeChanges(initial,next).length,1);
});
test('pool validation rejects missing credential, models and invalid cap',()=>{
 const form={...toForm(doc),mode:'PRIMARY'};assert.throws(()=>preparePayload(form,doc,'test'),/Enable/);
 const active=changeProvider(form,'a','enabled',true);
 assert.throws(()=>preparePayload(active,{...doc,providers:[{...provider,credentialReady:false}]},'test'),/credential/);
 assert.throws(()=>preparePayload(changeProvider(active,'a','dailyLimit',0),doc,'test'),/cap/);
 assert.throws(()=>preparePayload(changeProvider(active,'a','models',['other']),doc,'test'),/registered models/);
});
test('usage distinguishes incomplete outcomes from confirmed failure',()=>{
 assert.deepEqual(usageView({attempts:5,returned:2,failed:1,latencyMs:900}),{attempts:5,returned:2,failed:1,incomplete:2,avgMs:300,probes:0,fallbackAttempts:0});
});
