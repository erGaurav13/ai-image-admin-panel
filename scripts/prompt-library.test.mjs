import test from 'node:test';
import assert from 'node:assert/strict';
import {preparePrompt,promptPayload,changedPromptFields,selectPrompts,promptStats,loadedCategories,promptText,safeThumbnail} from '../src/features/prompts/promptLibraryFields.js';
const row={id:1,name:'Studio',category:'Portrait',categoryId:5,categoryActive:1,active:1,is_pro:0,prompt:'A portrait, soft light',lighting:'soft light',thumbnail:'https://catalog.example/a.webp',tags:['portrait'],boosters:[],totalCreatedImage:4};
test('prompt stays exact without adding metadata or duplicate suffix',()=>{
  const form=preparePrompt(row,'styles');
  assert.equal(promptPayload(form,'styles').prompt,row.prompt);
  assert.deepEqual(changedPromptFields(form,row,'styles'),{});
  form.name='Studio II';
  assert.deepEqual(changedPromptFields(form,row,'styles'),{name:'Studio II'});
});
test('pose mapping, duplication and inactive category protection',()=>{
  const pose={...row,description:'Full body',categoryActive:0};
  const duplicate=preparePrompt(pose,'poses',true);
  assert.equal(duplicate.id,undefined);assert.equal(duplicate.categoryId,null);
  assert.equal(promptText(duplicate,'poses'),'Full body');
  assert.throws(()=>promptPayload(duplicate,'poses'),/Category Master/);
  duplicate.categoryId=5;duplicate.category='Portrait';
  assert.equal(promptPayload(duplicate,'poses').description,'Full body');
  assert.equal('prompt' in promptPayload(duplicate,'poses'),false);
});
test('batch search, effective visibility and access are independent',()=>{
  const rows=[row,{...row,id:2,name:'Hidden',categoryActive:0,is_pro:1,totalCreatedImage:20},{...row,id:3,active:0,name:'Inactive'}];
  assert.deepEqual(selectPrompts(rows,'styles',{visibility:'visible'}).map(r=>r.id),[1]);
  assert.deepEqual(selectPrompts(rows,'styles',{visibility:'hidden',tier:'pro'}).map(r=>r.id),[2]);
  assert.deepEqual(selectPrompts(rows,'styles',{visibility:'inactive',search:'soft light'}).map(r=>r.id),[3]);
  assert.equal(selectPrompts(rows,'styles',{sort:'popular'})[0].id,2);
  assert.deepEqual(promptStats(rows),{loaded:3,visible:1,pro:1});
  assert.deepEqual(loadedCategories(rows),[{value:'5',label:'Portrait'}]);
});
test('validation blocks empty prompt and unsafe image URLs',()=>{
  const form=preparePrompt(row,'styles');form.prompt='';
  assert.throws(()=>promptPayload(form,'styles'),/required/);
  assert.equal(safeThumbnail('javascript:alert(1)'),'');
});
