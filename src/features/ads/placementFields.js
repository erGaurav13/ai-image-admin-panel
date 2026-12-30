export const placementKeys=['nativeAds','bannerAds','interstitialAds','rewardedAds'];
const keys=['admob','ironsource','coolDown','currentVersion',...placementKeys,'adsEnabled','tabIndex','errorFlag'];
const defaults={admob:1,ironsource:1,coolDown:0,adsEnabled:false,nativeAds:[],bannerAds:[],interstitialAds:[],rewardedAds:[]};
export function placementForm(row){
 const source=row||defaults,out={...defaults};
 for(const key of keys)if(source[key]!=null)out[key]=source[key];
 for(const key of placementKeys){
  let v=out[key];if(typeof v==='string'){try{v=JSON.parse(v);}catch{throw Error('Invalid stored '+key+' list. Repair existing configuration before saving.');}}
  if(!Array.isArray(v)||v.some(x=>typeof x!=='string'))throw Error('Invalid stored '+key+' list.');
  out[key]=[...v];
 }
 return out;
}
export function placementPayload(form){
 const out=Object.fromEntries(keys.filter(k=>form[k]!=null).map(k=>[k,form[k]]));
 for(const k of ['admob','ironsource','coolDown']){
  if(out[k]===''||out[k]==null||!Number.isSafeInteger(Number(out[k]))||Number(out[k])<0)throw Error(k+' must be a nonnegative integer.');
  out[k]=Number(out[k]);
 }
 if(typeof out.adsEnabled!=='boolean')throw Error('Ads enabled must be a boolean.');
 for(const key of placementKeys){
  if(!Array.isArray(out[key])||out[key].some(x=>typeof x!=='string'||!x.trim()))throw Error('Remove empty '+key+' entries.');
  out[key]=out[key].map(x=>x.trim());
  if(new Set(out[key]).size!==out[key].length)throw Error('Duplicate IDs in '+key+'.');
  if(out[key].some(x=>x.length>300))throw Error('Placement ID is too long.');
  // Non-AdMob legacy network identifiers remain supported. AdMob-looking
  // values must use the full unit ID (slash), never the app ID (tilde).
  if(out[key].some(x=>x.startsWith('ca-app-pub-')&&!/^ca-app-pub-\d{16}\/\d{1,20}$/.test(x)))throw Error('Enter the full AdMob ad unit ID in '+key+'.');
 }
 if(out.currentVersion!==undefined){out.currentVersion=String(out.currentVersion).trim();if(!out.currentVersion||out.currentVersion.length>300)throw Error('Enter a valid current version.');}
 return out;
}
