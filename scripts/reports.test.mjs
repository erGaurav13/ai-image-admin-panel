import test from 'node:test';
import assert from 'node:assert/strict';
import {emptyReason,reasonPayload,reportPatch,reportParams} from '../src/features/reports/reportFields.js';
test('reason validation and immutable key on edits',()=>{
 const f={...emptyReason(),key:'QUALITY',name:'Quality',revision:1};
 assert.equal(reasonPayload(f).key,'QUALITY');
 assert.equal('key' in reasonPayload(f,true),false);
 assert.throws(()=>reasonPayload({...f,targetTypes:[]}),/target type/);
 assert.throws(()=>reasonPayload({...f,sortOrder:'1.5'}),/integer/);
});
test('report patch excludes unchanged fields and disallows reopening',()=>{
 const row={id:2,revision:1,status:'PENDING',priority:'NORMAL',adminReply:null};
 const form={status:'RESOLVED',priority:'NORMAL',adminReply:'',internalNote:'Reviewed'};
 assert.deepEqual(reportPatch(row,form),{id:2,revision:1,status:'RESOLVED',internalNote:'Reviewed'});
 assert.throws(()=>reportPatch({...row,status:'RESOLVED'},{...form,status:'PENDING'}),/Invalid/);
});
test('filters preserve string UID and validate date range',()=>{
 assert.deepEqual(reportParams({firebaseUid:'001',reasonId:'2',targetType:'',from:''},1),{page:1,limit:20,firebaseUid:'001',reasonId:2});
 assert.throws(()=>reportParams({from:'2026-12-29',to:'2026-12-28'},1),/date/);
});
