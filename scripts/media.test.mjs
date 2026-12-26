import test from 'node:test';
import assert from 'node:assert/strict';
import {validateMediaFile,validateUploadGrant,normalizeMediaSearch,readyCatalogMedia,MAX_ADMIN_BYTES} from '../src/features/media/utils/mediaValidation.js';
import {putToR2} from '../src/features/media/utils/directUpload.js';
const file={type:'image/webp',size:1024};
const grant=()=>({mediaId:'test-id',status:'PENDING',uploadMethod:'PUT',uploadUrl:'https://account.r2.cloudflarestorage.com/private/incoming/test?signature=example',uploadHeaders:{'Content-Type':file.type,'Content-Length':String(file.size)},uploadExpiresAt:new Date(Date.now()+60000).toISOString()});
test('validates context, file MIME and size',()=>{
  assert.equal(validateMediaFile(file,'STYLE_THUMBNAIL').sizeBytes,1024);
  for(const f of [{...file,size:0},{...file,size:MAX_ADMIN_BYTES+1},{...file,type:'image/svg+xml'}])assert.throws(()=>validateMediaFile(f,'STYLE_THUMBNAIL'));
  assert.throws(()=>validateMediaFile(file,'USER_IMAGE_UPLOAD'));
});
test('requires ready public matching catalog context and safe URL',()=>{
  const row={status:'READY',visibility:'PUBLIC',url:'https://catalog.example/image.webp',context:'POSE_THUMBNAIL'};
  assert.equal(readyCatalogMedia(row,'POSE_THUMBNAIL'),true);
  assert.equal(readyCatalogMedia(row,'STYLE_THUMBNAIL'),false);
  assert.equal(readyCatalogMedia({...row,visibility:'PRIVATE'}),false);
  assert.equal(readyCatalogMedia({...row,status:'PENDING'}),false);
  assert.equal(readyCatalogMedia({...row,url:'javascript:alert(1)'}),false);
});
test('validates UUID prefix search and signed upload grant',()=>{
  assert.equal(normalizeMediaSearch(' ABC-123 '),'abc-123');
  assert.throws(()=>normalizeMediaSearch('.*'));
  assert.equal(validateUploadGrant(grant(),file).startsWith('https://'),true);
  assert.throws(()=>validateUploadGrant({...grant(),uploadUrl:'https://evil.example/file'},file));
  assert.throws(()=>validateUploadGrant({...grant(),uploadHeaders:{'Content-Type':file.type,'Content-Length':'1'}},file));
  assert.throws(()=>validateUploadGrant({...grant(),uploadExpiresAt:'2000-01-01'},file));
});
test('direct PUT transmits raw bytes without admin token or manual length',async()=>{
  const headers={},progress=[];
  const xhr={upload:{},open(method,url){this.method=method;this.url=url;},setRequestHeader(k,v){headers[k]=v;},
    send(body){this.body=body;this.upload.onprogress({lengthComputable:true,loaded:512,total:1024});this.status=200;this.onload();}};
  await putToR2(grant(),file,p=>progress.push(p),()=>xhr);
  assert.equal(xhr.method,'PUT');assert.equal(xhr.body,file);assert.equal(xhr.withCredentials,false);
  assert.deepEqual(headers,{'Content-Type':file.type});assert.deepEqual(progress,[50,100]);
});
test('R2 failures reject and never claim completion',async()=>{
  const xhr={upload:{},open(){},setRequestHeader(){},send(){this.status=403;this.onload();}};
  await assert.rejects(putToR2(grant(),file,()=>{},()=>xhr),/HTTP 403/);
});
