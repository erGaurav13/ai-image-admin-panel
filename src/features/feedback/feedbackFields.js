export const CATEGORIES={BUG:'Bug',SUGGESTION:'Suggestion',IMAGE_QUALITY:'Image quality',PAYMENT:'Payment',OTHER:'Other',UNCATEGORIZED:'Uncategorized'};
export const STATUSES={NEW:'New',IN_PROGRESS:'In progress',RESOLVED:'Resolved',CLOSED:'Closed'};
export const PRIORITIES={LOW:'Low',NORMAL:'Normal',HIGH:'High',URGENT:'Urgent'};
export const statusColor=status=>({NEW:'info',IN_PROGRESS:'warning',RESOLVED:'success',CLOSED:'default'}[status]||'default');
export const priorityColor=priority=>({URGENT:'error',HIGH:'warning'}[priority]||'default');
export const fmt=n=>n==null?'—':Number(n).toLocaleString();
export const date=value=>value?new Date(value).toLocaleString():'—';
export function filterParams(form){
 const query={};
 if(String(form.search||'').trim())query.search=String(form.search).trim().slice(0,80);
 if(String(form.userId||'').trim()){
  const n=Number(form.userId);
  if(!Number.isSafeInteger(n)||n<=0)throw Error('Enter a positive numeric user ID.');
  query.userId=n;
 }
 for(const key of ['status','category','priority'])if(form[key])query[key]=form[key];
 if(form.rating!==''&&form.rating!=null)query.rating=Number(form.rating);
 return query;
}
export function toForm(row){return {status:row.status,category:row.category,priority:row.priority,reply:row.reply||'',note:''};}
export function preparePatch(row,form){
 const next={revision:row.revision};
 for(const [key,values] of [['status',STATUSES],['category',CATEGORIES],['priority',PRIORITIES]]){
  if(!Object.hasOwn(values,form[key]))throw Error('Invalid '+key+'.');
  if(form[key]!==row[key])next[key]=form[key];
 }
 const reply=form.reply.trim(),note=form.note.trim();
 if(reply.length>2000||note.length>1000)throw Error('Reply or note exceeds the maximum length.');
 if(reply!==(row.reply||''))next.reply=reply||null;
 if(note)next.note=note;
 return Object.keys(next).length>1?next:null;
}
export const distributionPercent=(count,total)=>total?Math.min(100,Math.max(0,count/total*100)):0;
