export const platforms=['android','ios'];
export const messageKeys=['forceUpdate','askToUpdate','maintenance'];
export const eventTypes=['LIVE_VERSION_CHANGED','THRESHOLDS_CHANGED','ALLOWLIST_CHANGED','STORE_LINK_CHANGED','RELEASE_NOTES_CHANGED','MAINTENANCE_TOGGLED','MESSAGES_CHANGED'];
export const semver=/^\d+\.\d+\.\d+$/;
const compare=(a,b)=>{const x=a.split('.').map(BigInt),y=b.split('.').map(BigInt);for(let i=0;i<3;i++)if(x[i]!==y[i])return x[i]<y[i]?-1:1;return 0;};
export function platformDraft(config={}){
 return {versions:(config.versions||[]).join('\n'),updateUrl:config.updateUrl||'',releaseNotes:config.releaseNotes||'',liveVersion:config.liveVersion||'',liveBuild:config.liveBuild==null?'':String(config.liveBuild),forceUpdateBelow:config.forceUpdateBelow||'',askToUpdateBelow:config.askToUpdateBelow||''};
}
export function makeDraft(config){
 return {maintenanceMode:Boolean(config.maintenanceMode),messages:Object.fromEntries(messageKeys.map(k=>[k,config.messages?.[k]||''])),platforms:Object.fromEntries(platforms.map(p=>[p,platformDraft(config.platforms?.[p])]))};
}
export function platformPayload(platform,draft){
 const versions=draft.versions.split(/[\s,]+/).map(v=>v.trim()).filter(Boolean);
 if(!versions.length||versions.length>500||versions.some((v,i)=>v.length>64||!semver.test(v)||(i>0&&compare(versions[i-1],v)>=0)))throw Error(platform+': enter unique versions in ascending numeric order (e.g. 1.2.0 before 1.10.0).');
 const updateUrl=draft.updateUrl.trim();
 const hosts=platform==='android'?['play.google.com']:['apps.apple.com','itunes.apple.com'];
 let parsed;try{parsed=new URL(updateUrl);}catch{throw Error(platform+': enter the real HTTPS app store URL.');}
 if(parsed.protocol!=='https:'||parsed.username||parsed.password||parsed.port||!hosts.includes(parsed.hostname))throw Error(platform+': use the correct HTTPS app store URL.');
 const nullable=k=>{const v=draft[k].trim();if(v&&(!semver.test(v)||v.length>64))throw Error(platform+': '+k+' must use MAJOR.MINOR.PATCH.');return v||null;};
 const liveVersion=nullable('liveVersion'),forceUpdateBelow=nullable('forceUpdateBelow'),askToUpdateBelow=nullable('askToUpdateBelow');
 const liveBuild=draft.liveBuild.trim()===''?null:Number(draft.liveBuild);
 if(liveBuild!==null&&(!Number.isSafeInteger(liveBuild)||liveBuild<1))throw Error(platform+': live build must be a positive integer.');
 if(Boolean(forceUpdateBelow)!==Boolean(askToUpdateBelow))throw Error(platform+': set or clear both thresholds together.');
 if(forceUpdateBelow&&compare(forceUpdateBelow,askToUpdateBelow)>0)throw Error(platform+': force threshold cannot exceed optional threshold.');
 if(askToUpdateBelow&&liveVersion&&compare(askToUpdateBelow,liveVersion)>0)throw Error(platform+': optional threshold cannot exceed live version.');
 return {versions,updateUrl,releaseNotes:draft.releaseNotes.trim(),liveVersion,liveBuild,forceUpdateBelow,askToUpdateBelow};
}
export function changedSections(original,draft){
 const global=original.maintenanceMode!==draft.maintenanceMode||messageKeys.some(k=>original.messages[k]!==draft.messages[k]);
 return {global,platforms:platforms.filter(p=>JSON.stringify(original.platforms[p])!==JSON.stringify(draft.platforms[p]))};
}
export function makePatch(config,original,draft){
 const changes=changedSections(original,draft),body={appType:config.appType,revision:config.revision};
 if(changes.global){
  if(original.maintenanceMode!==draft.maintenanceMode)body.maintenanceMode=draft.maintenanceMode;
  const messages={};
  for(const k of messageKeys)if(original.messages[k]!==draft.messages[k]){
    const value=draft.messages[k].trim();if(!value||value.length>300)throw Error('Messages must contain 1–300 characters.');messages[k]=value;
  }
  if(Object.keys(messages).length)body.messages=messages;
 }
 if(changes.platforms.length)body.platforms=Object.fromEntries(changes.platforms.map(p=>[p,platformPayload(p,draft.platforms[p])]));
 return {changes,body};
}
