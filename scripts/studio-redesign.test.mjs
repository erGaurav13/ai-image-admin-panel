import test from 'node:test';
import assert from 'node:assert/strict';
import {findRoute,searchRoutes,nextSelection} from '../src/components/layout/navigation.js';
import {placementForm,placementPayload} from '../src/features/ads/placementFields.js';
const groups=[{label:'Overview',items:[['/','Dashboard']]},{label:'Creative workspace',items:[['/styles','Style & Pose Creator']]},{label:'Management',items:[['/users','Users'],['/credits/ledger','Credit Ledger']]}];
test('route search, aliases and keyboard selection',()=>{
 assert.deepEqual(findRoute(groups,'/poses'),{group:'Creative workspace',label:'Poses catalog'});
 assert.equal(findRoute(groups,'/users/generated-images').label,'User generated images');
 assert.equal(searchRoutes(groups,'management ledger')[0].item[0],'/credits/ledger');
 assert.equal(searchRoutes(groups,'missing').length,0);
 assert.equal(nextSelection(0,-1,4),3);assert.equal(nextSelection(3,1,4),0);assert.equal(nextSelection(0,1,0),0);
});
const unit='ca-app-pub-2867343954052672/4468508710';
test('placement form retains existing network fields and arrays',()=>{
 const form=placementForm({admob:1,ironsource:0,coolDown:8,adsEnabled:true,rewardedAds:JSON.stringify([unit]),currentVersion:'1.0.0',tabIndex:[1],errorFlag:[false]});
 assert.deepEqual(form.rewardedAds,[unit]);
 assert.deepEqual(placementPayload({...form,coolDown:'12'}),{...form,coolDown:12});
 assert.deepEqual(placementForm(null).nativeAds,[]);
});
test('placement validation rejects malformed app IDs, empty rows and duplicates',()=>{
 const form=placementForm(null);
 assert.throws(()=>placementPayload({...form,rewardedAds:['']}),/empty/);
 assert.throws(()=>placementPayload({...form,rewardedAds:[unit,unit]}),/Duplicate/);
 assert.throws(()=>placementPayload({...form,rewardedAds:['ca-app-pub-2867343954052672~123']}),/full AdMob/);
 assert.throws(()=>placementPayload({...form,coolDown:'1.5'}),/integer/);
 assert.throws(()=>placementForm({rewardedAds:'bad'}),/Invalid stored/);
 assert.deepEqual(placementPayload({...form,bannerAds:['legacy-network-placement']}).bannerAds,['legacy-network-placement']);
});
