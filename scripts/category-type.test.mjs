import test from 'node:test';
import assert from 'node:assert/strict';
import {categoryOptions,categoryTypeForKind,categorySelection} from '../src/features/categories/categoryFields.js';
const rows=[{id:1,name:'Portrait',categoryType:1,active:1},{id:2,name:'Portrait',categoryType:2,active:1},{id:3,name:'Old',categoryType:2,active:0}];
test('filter by catalog type and never permit wrong-type inactive assignment',()=>{
 assert.deepEqual(categoryOptions(rows,2,true,1).map(r=>r.id),[1]);
 assert.deepEqual(categoryOptions(rows,3,true,2).map(r=>r.id),[2,3]);
 assert.deepEqual(categoryOptions(rows,3,false,2).map(r=>r.id),[2]);
 assert.equal(categoryTypeForKind('poses'),2);
 assert.deepEqual(categorySelection(rows[0]),{categoryId:1,category:'Portrait'});
});
