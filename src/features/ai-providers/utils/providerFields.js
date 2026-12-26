const pick=p=>({id:p.id,project:p.project,location:p.location,enabled:!!p.enabled,priority:p.priority,weight:p.weight,maxConcurrent:p.maxConcurrent,dailyLimit:p.dailyLimit,models:[...p.models]});
export const toForm=doc=>({mode:doc.mode,fallbackEnabled:!!doc.fallbackEnabled,providers:doc.providers.map(pick)});
export const sameForm=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export const changeProvider=(form,id,key,value)=>({...form,providers:form.providers.map(p=>p.id===id?{...p,[key]:value}:p)});
export const LIMIT_FIELDS=[['priority','Priority',0,1000],['weight','Traffic weight',1,100],['maxConcurrent','Concurrent calls / process',1,50],['dailyLimit','Daily attempt cap (UTC)',1,1000000]];
export function preparePayload(form,doc,note){
 const changeNote=String(note||'').trim();
 if(!changeNote||changeNote.length>300)throw Error('Enter a change note (1–300 characters).');
 if(!['LEGACY','PRIMARY','WEIGHTED'].includes(form.mode))throw Error('Invalid routing mode.');
 if(form.providers.length!==doc.providers.length)throw Error('Registered providers changed. Reload.');
 const seen=new Set();
 const providers=form.providers.map(p=>{
  const source=doc.providers.find(x=>x.id===p.id&&x.project===p.project&&x.location===p.location);
  if(!source||seen.has(p.id))throw Error('Provider identity changed. Reload.');
  seen.add(p.id);
  if(p.enabled&&!source.credentialReady)throw Error(source.label+': credential is unavailable.');
  if(!p.models.length||p.models.some(m=>!source.allowedModels.includes(m)))throw Error(source.label+': select registered models.');
  const next=pick(p);
  for(const [key,label,min,max]of LIMIT_FIELDS){
   const n=Number(p[key]);
   if(p[key]===''||p[key]==null||!Number.isSafeInteger(n)||n<min||n>max)throw Error(source.label+': '+label+' must be '+min+'–'+max+'.');
   next[key]=n;
  }
  return next;
 });
 if(form.mode!=='LEGACY'&&(!doc.manifestConfigured||!providers.some(p=>p.enabled)))throw Error('Enable at least one registered provider before activating the pool.');
 return {revision:doc.revision,mode:form.mode,fallbackEnabled:form.fallbackEnabled,providers,changeNote};
}
export function usageView(usage={}){
 const attempts=Number(usage.attempts)||0,returned=Number(usage.returned)||0,failed=Number(usage.failed)||0,completed=returned+failed;
 return {attempts,returned,failed,incomplete:Math.max(0,attempts-completed),avgMs:completed?Math.round((Number(usage.latencyMs)||0)/completed):null,probes:Number(usage.probes)||0,fallbackAttempts:Number(usage.fallbackAttempts)||0};
}
export function describeChanges(before,after){
 const changes=[];
 for(const key of ['mode','fallbackEnabled'])if(before[key]!==after[key])changes.push({label:key,from:before[key],to:after[key]});
 const prev=new Map((before.providers||[]).map(p=>[p.id,p]));
 const next=new Map((after.providers||[]).map(p=>[p.id,p]));
 for(const id of new Set([...prev.keys(),...next.keys()])){
  const a=prev.get(id),b=next.get(id);
  if(!a||!b){changes.push({label:id,from:a?'Registered':'Not configured',to:b?'Registered':'Removed'});continue;}
  for(const key of ['project','location','enabled','priority','weight','maxConcurrent','dailyLimit','models'])if(JSON.stringify(a[key])!==JSON.stringify(b[key]))changes.push({label:id+' · '+key,from:a[key],to:b[key]});
 }
 return changes;
}
