import test from 'node:test';
import assert from 'node:assert/strict';
import {activeOptions,optionsWithSaved,matchOptions,allowedValue} from '../src/features/select-options/optionUtils.js';
const rows=[{label:'Soft light',value:'soft studio softbox lighting',active:true,sortOrder:10},{label:'Retired',value:'old preset',active:false,sortOrder:20}];
test('backend active values are used without hardcoded defaults',()=>{
  assert.deepEqual(activeOptions({lighting:rows},'lighting'),[rows[0]]);
  assert.deepEqual(activeOptions(undefined,'lighting'),[]);
  assert.equal(allowedValue(activeOptions({lighting:rows},'lighting'),'old preset'),false);
});
test('existing custom and retired values survive editing',()=>{
  const result=optionsWithSaved([rows[0]],['old preset','old preset','custom','']);
  assert.equal(result.length,3);assert.equal(result[1].value,'old preset');assert.equal(result[1].retired,true);
});
test('search matches label and stored value',()=>{
  assert.equal(matchOptions(rows,'SOFT LIGHT')[0].value,rows[0].value);
  assert.equal(matchOptions(rows,'softbox')[0].label,rows[0].label);
  assert.equal(matchOptions(rows,'unknown').length,0);
});
