export const SECTIONS=[
 {key:'credits',title:'Credits & rewards',description:'First UTC day, daily reset, and shared device allowance.'},
 {key:'generation',title:'AI generation',description:'Credit prices and additional request limits.'},
 {key:'features',title:'Feature controls',description:'Server-enforced mobile availability.'},
 {key:'media',title:'Media & storage',description:'Limits for new R2 records and mobile image inputs.'},
 {key:'provider',title:'AI providers',description:'Vertex overrides and emergency stop.'},
 {key:'general',title:'General settings',description:'Public app information and prompt limits.'}
];
export const FIELDS={
 rewards:[['creditsPerReward','Credits per verified ad',1,20,'Non-expiring in-app credits.'],['dailyUserLimit','Daily rewarded ads per account',1,50,'UTC day, includes pending reservations.'],['dailyDeviceLimit','Daily rewarded ads per observed device',1,100,'Shared across accounts.']],
 credits:[
  ['welcome','Welcome credits',0,1000,'First UTC day free allowance, not an extra grant.'],
  ['daily','Daily free credits',0,1000,'Only used when recurring daily grants are enabled; otherwise dormant.'],
  ['deviceDaily','Daily device credit ceiling',0,1000,'Applies across accounts on the same observed device.']
 ],
 generation:[
  ['textCost','Text-to-image cost',1,20,'Credits per request'],
  ['styleCost','Style generation cost',1,20,'Credits per request'],
  ['poseCost','Pose generation cost',1,20,'Credits per request'],
  ['editCost','Image editing cost',1,20,'Credits per request'],
  ['maxConcurrent','Concurrent requests per account',0,10,'0 = no additional per-process limit.'],
  ['dailyAdmissions','Daily mobile image request admissions',0,1000000,'0 = unlimited; admitted attempts count even if later rejected.'],
  ['timeoutSeconds','Provider HTTP timeout (seconds)',0,600,'0 = SDK default; otherwise 10–600 seconds.']
 ],
 media:[
  ['userUploadMiB','User upload size (MiB)',1,10,'R2 and multipart input limit'],
  ['adminUploadMiB','Admin R2 upload size (MiB)',1,5,'New catalog R2 media'],
  ['inputHours','Input retention (hours)',1,24,'New temporary records only'],
  ['historyDays','Generated history (days)',1,30,'New saved outputs only'],
  ['dailyRequests','Daily media authorizations',1,30,'Per user and observed device, including saved outputs'],
  ['dailyMiB','Daily media bandwidth (MiB)',1,50,'Per user and observed device']
 ]
};
export const POSE_QUALITY_MODES=[
 {value:'FAST',label:'Fast — 1 AI call',description:'Direct image generation. Lowest expected cost and latency; no separate visual quality verification.'},
 {value:'BALANCED',label:'Balanced — 2 AI calls',description:'Recommended default. Combined pose analysis and image generation. Visual guidance is advisory.'},
 {value:'STRICT',label:'Strict — 3 AI calls',description:'Combined analysis, image generation and mandatory visual quality verification. More latency and potentially more rejected outputs.'}
];
export const FEATURE_FIELDS=[
 ['text','Text to image','Blocks mobile text-to-image requests.'],
 ['style','Style generation','Blocks mobile style generation.'],
 ['pose','Pose generation','Blocks mobile pose generation.'],
 ['edit','Image editing','Blocks mobile image editing.'],
 ['prompt','Prompt generation','Blocks mobile text prompt generation.'],
 ['uploads','Image inputs & uploads','Blocks new uploads and image-input generation; existing media stays accessible.'],
 ['history','Save generated images','Blocks new history saves; existing history remains accessible.'],
 ['feedback','Feedback','Blocks new feedback submission.'],
 ['guest','Guest sessions','Blocks new and resumed anonymous session requests; existing authenticated requests are not revoked.']
];
export const GENERAL_FIELDS=[
 ['supportEmail','Support email','email'],['website','Contact website','url'],['rateAppUrl','Rate app URL','url'],
 ['shareMessage','Share app message','text'],['instagram','Instagram URL','url'],['facebook','Facebook URL','url'],['youtube','YouTube URL','url']
];
export function setSetting(settings,section,key,value){return {...settings,[section]:{...settings[section],[key]:value}};}
export function sameSettings(a,b){return JSON.stringify(a)===JSON.stringify(b);}
export function prepareSettings(input){
 const result=JSON.parse(JSON.stringify(input));
 if(Object.hasOwn(result.generation,"poseQualityMode")&&!POSE_QUALITY_MODES.some(m=>m.value===result.generation.poseQualityMode))throw Error("Select a valid pose quality mode.");
 for(const [section,fields] of Object.entries(FIELDS)){
   if(section==='rewards'&&!Object.hasOwn(result,section))continue;
   for(const [key,label,min,max] of fields){
     const raw=result[section][key],n=Number(raw);
     if(raw===''||raw==null||!Number.isSafeInteger(n)||n<min||n>max)throw Error(label+' must be an integer from '+min+' to '+max+'.');
     if(key==='timeoutSeconds'&&n!==0&&n<10)throw Error('Provider timeout must be 0 or at least 10 seconds.');
     result[section][key]=n;
   }
 }
 if(result.rewards&&typeof result.rewards.enabled!=='boolean')throw Error('Invalid rewarded ad setting.');
 const raw=result.general.maxPromptLength,n=Number(raw);
 if(raw===''||raw==null||!Number.isSafeInteger(n)||n<0||n>16000)throw Error('Maximum prompt length must be 0–16,000.');
 result.general.maxPromptLength=n;
 if(result.media.dailyMiB<result.media.userUploadMiB)throw Error('Daily bandwidth must cover one maximum upload.');
 for(const [key,label,type] of GENERAL_FIELDS){
   const val=String(result.general[key]??'').trim();result.general[key]=val;
   if(type==='url'&&val){let url;try{url=new URL(val);}catch{throw Error(label+' must be an HTTPS URL.');}if(url.protocol!=='https:'||url.username||url.password)throw Error(label+' must be an HTTPS URL.');}
 }
 return result;
}
export function changesCount(before,after){
 return Object.keys(before).reduce((n,group)=>n+Object.keys(before[group]).filter(key=>String(before[group][key])!==String(after[group][key])).length,0);
}
