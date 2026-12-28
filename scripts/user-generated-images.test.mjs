import test from 'node:test';
import assert from 'node:assert/strict';
import {listParams,previewPayload} from '../src/features/users/generated-images/imageFields.js';
test('UID stays a string, only output contexts accepted',()=>{
 assert.deepEqual(listParams('001',2,'USER_EDITED_IMAGE'),{firebaseUid:'001',page:2,limit:20,context:'USER_EDITED_IMAGE'});
 assert.throws(()=>listParams('abc',1,'USER_IMAGE_UPLOAD'));
 assert.throws(()=>listParams('',1,''));
});
test('preview requires explicit support reason',()=>{
 const id='aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee';
 assert.deepEqual(previewPayload('abc',id,'USER_SUPPORT'),{firebaseUid:'abc',mediaId:id,reason:'USER_SUPPORT'});
 assert.throws(()=>previewPayload('abc',id,''));
});
