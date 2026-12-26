import test from 'node:test';
import assert from 'node:assert/strict';
import {fromDocument,sameForm,draftPayload,legalBlocks,inlineParts,insertFormat,publicLink} from '../src/features/legal/utils/legalFields.js';
test('draft overrides published; existing text preserved',()=>{
  const doc={title:'Terms',acceptanceAllowed:true,published:{title:'Terms',body:'Live',requiresAcceptance:true},draft:{title:'New Terms',body:'Draft',requiresAcceptance:false,changeNote:'update'}};
  const form=fromDocument(doc);assert.equal(form.body,'Draft');assert.equal(sameForm(form,{...form}),true);
  assert.equal(draftPayload(form,3,true).revision,3);
  assert.throws(()=>draftPayload({...form,body:''},3,true),/content/);
  assert.throws(()=>draftPayload({...form,requiresAcceptance:true},3,false),/unavailable/);
});
test('formatting is structured text, never raw HTML',()=>{
  const blocks=legalBlocks('# Header\n\n- **Bold**\n- <script>\n\nText');
  assert.equal(blocks.length,3);assert.equal(blocks[1].items[1],'<script>');
  assert.deepEqual(inlineParts('**Bold**'),[{bold:true,text:'Bold'}]);
  assert.equal(insertFormat('Hello',0,5,'bold').text,'**Hello**');
});
test('public link uses allowlisted paths and web origin',()=>{
  assert.equal(publicLink('/privacy-policy','https://example.com','http://localhost:5173'),'https://example.com/privacy-policy');
  assert.equal(publicLink('/admin','https://example.com',''),'');
  assert.equal(publicLink('/privacy-policy','javascript:alert(1)',''),'');
});
