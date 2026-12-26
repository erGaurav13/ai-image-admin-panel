import test from 'node:test';
import assert from 'node:assert/strict';
import {compose,matches,payload,toForm} from '../src/features/catalog/workspaceFields.js';

const thumbnail='https://example.com/thumbnail.webp';
test('style creation saves composed prompt and backend-compatible metadata',()=>{
  const form=toForm({},'styles');
  Object.assign(form,{name:' Studio ',category:' Portrait ',prompt:'A cinematic portrait',lighting:'soft studio lighting',boosters:['sharp focus'],thumbnail,tags:[' portrait ','']});
  const body=payload(form,'styles');
  assert.equal(body.name,'Studio');
  assert.equal(body.category,'Portrait');
  assert.equal(body.prompt,'A cinematic portrait, soft studio lighting, sharp focus');
  assert.equal('description' in body,false);
  assert.equal(body.active,1);
  assert.equal(body.changeBg,false);
});
test('editing existing style does not append identical creative suffix twice',()=>{
  const row={name:'Studio',category:'Portrait',prompt:'A cinematic portrait, soft studio lighting, sharp focus',lighting:'soft studio lighting',boosters:['sharp focus'],thumbnail,id:1};
  const form=toForm(row,'styles');
  assert.equal(form.prompt,'A cinematic portrait');
  assert.equal(compose(form,'styles'),row.prompt);
  assert.equal(payload(form,'styles').prompt,row.prompt);
  assert.equal('id' in payload(form,'styles'),false);
});
test('pose generation candidate maps prompt to description and preserves pose defaults',()=>{
  const form=toForm({name:'Pose',category:'Editorial',prompt:'Side profile',theme:'Street',subjectCount:2,defaultChangeBg:true,defaultChangeClothes:false,thumbnail},'poses');
  const body=payload(form,'poses');
  assert.equal(body.description,'Side profile');
  assert.equal('prompt' in body,false);
  assert.equal(body.subjectCount,2);
  assert.equal(body.changeBg,true);
  assert.equal(body.changeClothes,false);
});
test('invalid empty prompt or unsupported thumbnail is rejected',()=>{
  const form=toForm({name:'A',category:'B',thumbnail},'styles');
  assert.throws(()=>payload(form,'styles'),/required/);
  form.prompt='A cat';form.thumbnail='file:///local.webp';
  assert.throws(()=>payload(form,'styles'),/HTTP/);
});
test('combined catalog filters styles, trending, poses and search independently',()=>{
  const rows=[{kind:'styles',name:'Studio',category:'Portrait',is_trending:0,tags:['neon']},{kind:'styles',name:'3D',is_trending:1},{kind:'poses',name:'Editorial',description:'Side profile'}];
  assert.deepEqual(rows.filter(r=>matches(r,'home','neon')).map(r=>r.name),['Studio']);
  assert.deepEqual(rows.filter(r=>matches(r,'trending','')).map(r=>r.name),['3D']);
  assert.deepEqual(rows.filter(r=>matches(r,'poses','profile')).map(r=>r.name),['Editorial']);
  assert.equal(rows.filter(r=>matches(r,'all','')).length,3);
});

test('catalog payload preserves numeric category reference',()=>{
 const form=toForm({name:'Test',category:'Portrait',categoryId:42,prompt:'A portrait',thumbnail:'https://example.com/a.webp'},'styles');
 assert.equal(payload(form,'styles').categoryId,42);
});

import {isActive,isVisible,nextActivation,matchesActivation} from '../src/features/catalog/catalogVisibility.js';
test('individual activation and category visibility are independent',()=>{
 const row={active:1,categoryActive:0};
 assert.equal(isActive(row),true);
 assert.equal(isVisible(row),false);
 assert.equal(nextActivation(row),0);
 assert.equal(isVisible({...row,categoryActive:1}),true);
 assert.equal(isVisible({active:0,categoryActive:1}),false);
 assert.equal(nextActivation({active:0}),1);
 assert.equal(matchesActivation(row,'active'),true);
 assert.equal(matchesActivation({active:0},'inactive'),true);
 assert.equal(matchesActivation({active:0},'all'),true);
});
