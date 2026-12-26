import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {openMediaFilePicker} from '../src/features/media/utils/mediaValidation.js';
const src=p=>readFileSync(new URL('../src/'+p,import.meta.url),'utf8');
test('explicit file-picker activation respects disabled and missing inputs',()=>{
  let clicks=0;const input={disabled:false,click(){clicks++;}};
  assert.equal(openMediaFilePicker(input),true);assert.equal(clicks,1);
  assert.equal(openMediaFilePicker(input,true),false);input.disabled=true;
  assert.equal(openMediaFilePicker(input),false);assert.equal(openMediaFilePicker(null),false);assert.equal(clicks,1);
});
test('style and pose workspace and prompt editor share the non-submit upload controls',()=>{
  const uploader=src('features/media/components/MediaUploader.jsx');
  assert.match(uploader,/type="button"/);assert.match(uploader,/ref=\{inputRef\}/);assert.match(uploader,/openMediaFilePicker\(inputRef.current/);
  assert.doesNotMatch(uploader,/component="label"/);
  for(const file of ['CatalogWorkspace.jsx','CatalogPage.jsx']){
    const editor=src('features/catalog/'+file);assert.match(editor,/<ThumbnailMediaControls/);assert.match(editor,/onGenerate=\{/);assert.match(editor,/if\(busy/);
  }
});
test('media picker uses responsive cards and full-screen mobile dialog',()=>{
  const picker=src('features/media/components/MediaPicker.jsx');
  assert.match(picker,/fullScreen=\{small\}/);assert.match(picker,/<MediaCards/);
  assert.match(src('features/media/components/MediaCards.jsx'),/auto-fill,minmax\(min\(100%/);
});
