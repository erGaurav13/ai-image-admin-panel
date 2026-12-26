import test from 'node:test';
import assert from 'node:assert/strict';
import {makeDraft,makePatch,platformPayload} from '../src/features/app-version/versionFields.js';
const config={appType:'USER',revision:3,maintenanceMode:false,messages:{forceUpdate:'Update',askToUpdate:'Optional',maintenance:'Maintenance'},platforms:{android:{versions:[],updateUrl:''},ios:{versions:[],updateUrl:''}}};
test('untouched unconfigured platform does not block global update',()=>{
 const original=makeDraft(config),draft=structuredClone(original);draft.maintenanceMode=true;
 const {body}=makePatch(config,original,draft);assert.deepEqual(body,{appType:'USER',revision:3,maintenanceMode:true});
});
test('valid numeric versions and thresholds',()=>{
 const original=makeDraft(config),draft=structuredClone(original);
 Object.assign(draft.platforms.android,{versions:'1.2.0\n1.10.0',updateUrl:'https://play.google.com/store/apps/details?id=example.test',liveVersion:'1.10.0',liveBuild:'10',forceUpdateBelow:'1.2.0',askToUpdateBelow:'1.10.0'});
 const {body,changes}=makePatch(config,original,draft);assert.deepEqual(changes.platforms,['android']);assert.equal(body.platforms.android.liveBuild,10);assert.deepEqual(body.platforms.android.versions,['1.2.0','1.10.0']);assert.equal(body.platforms.ios,undefined);
 const bad={...draft.platforms.android,versions:'1.10.0,1.2.0'};assert.throws(()=>platformPayload('android',bad));
 assert.throws(()=>platformPayload('android',{...draft.platforms.android,askToUpdateBelow:''}));
 assert.throws(()=>platformPayload('android',{...draft.platforms.android,updateUrl:'https://example.com'}));
});
