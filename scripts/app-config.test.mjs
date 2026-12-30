import test from 'node:test';
import assert from 'node:assert/strict';
import {setSetting,sameSettings,changesCount,prepareSettings} from '../src/features/app-config/utils/configFields.js';
const settings={credits:{welcome:20,daily:20,deviceDaily:20,freeEnabled:true},generation:{textCost:1,styleCost:1,poseCost:1,editCost:1,maxConcurrent:0,dailyAdmissions:0,timeoutSeconds:0},features:{text:true},media:{userUploadMiB:10,adminUploadMiB:5,inputHours:24,historyDays:30,dailyRequests:30,dailyMiB:50},provider:{enabled:true},general:{supportEmail:'',website:'',rateAppUrl:'',shareMessage:'',instagram:'',facebook:'',youtube:'',maxPromptLength:0}};
test('edits are immutable and change count is accurate',()=>{
 const next=setSetting(settings,'credits','daily',12);assert.equal(settings.credits.daily,20);assert.equal(sameSettings(settings,next),false);assert.equal(changesCount(settings,next),1);
});
test('numeric bounds and bandwidth validation prevent unsafe settings',()=>{
 assert.equal(prepareSettings(settings).credits.daily,20);
 assert.throws(()=>prepareSettings(setSetting(settings,'media','userUploadMiB',11)),/integer/);
 assert.throws(()=>prepareSettings(setSetting(settings,'media','dailyMiB',2)),/bandwidth/);
 assert.throws(()=>prepareSettings(setSetting(settings,'generation','timeoutSeconds',5)),/timeout/);
});

test('pose quality mode is an audited editable setting; old backend response remains compatible',()=>{
 assert.equal('poseQualityMode' in prepareSettings(settings).generation,false);
 const current=setSetting(settings,'generation','poseQualityMode','BALANCED');
 for(const mode of ['FAST','BALANCED','STRICT'])assert.equal(prepareSettings(setSetting(current,'generation','poseQualityMode',mode)).generation.poseQualityMode,mode);
 assert.equal(changesCount(current,setSetting(current,'generation','poseQualityMode','STRICT')),1);
 assert.throws(()=>prepareSettings(setSetting(current,'generation','poseQualityMode','invalid')),/pose quality mode/);
});

test('reward configuration validation and legacy compatibility',()=>{
 assert.equal('rewards' in prepareSettings(settings),false);
 const current={...settings,rewards:{enabled:false,creditsPerReward:1,dailyUserLimit:5,dailyDeviceLimit:10}};
 assert.equal(prepareSettings(setSetting(current,'rewards','enabled',true)).rewards.enabled,true);
 assert.equal(changesCount(current,setSetting(current,'rewards','creditsPerReward',2)),1);
 assert.throws(()=>prepareSettings(setSetting(current,'rewards','creditsPerReward',0)),/integer/);
 assert.throws(()=>prepareSettings(setSetting(current,'rewards','dailyUserLimit',51)),/integer/);
});
