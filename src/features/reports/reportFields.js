export const TARGETS=['MEDIA','STYLE','POSE'];
export const STATUSES=['PENDING','IN_REVIEW','RESOLVED','DISMISSED'];
export const PRIORITIES=['LOW','NORMAL','HIGH','URGENT'];
export const emptyReason=()=>({key:'',name:'',description:'',targetTypes:['MEDIA'],requiresNote:false,active:true,sortOrder:0});
export function reasonPayload(form,editing=false){
 const key=String(form.key??'').trim(),name=String(form.name??'').trim(),description=String(form.description??'').trim(),sortOrder=Number(form.sortOrder);
 if(!editing&&!/^[A-Z][A-Z0-9_]{1,63}$/.test(key))throw Error('Reason key must be 2–64 uppercase letters, digits or underscores.');
 if(!name||name.length>100||description.length>500)throw Error('Enter a name of 1–100 characters and description of up to 500.');
 if(!Array.isArray(form.targetTypes)||!form.targetTypes.length||new Set(form.targetTypes).size!==form.targetTypes.length||form.targetTypes.some(t=>!TARGETS.includes(t)))throw Error('Select at least one valid target type.');
 if(form.sortOrder===''||form.sortOrder==null||!Number.isSafeInteger(sortOrder)||sortOrder<0||sortOrder>100000)throw Error('Sort order must be an integer from 0 to 100000.');
 const fields={name,description,targetTypes:TARGETS.filter(t=>form.targetTypes.includes(t)),requiresNote:!!form.requiresNote,active:!!form.active,sortOrder};
 return editing?{...fields,revision:form.revision}:{key,...fields};
}
export const allowedStatuses=status=>status==='PENDING'?STATUSES:status==='IN_REVIEW'?STATUSES.slice(1):[status];
export function reportPatch(row,form){
 const adminReply=String(form.adminReply??'').trim(),internalNote=String(form.internalNote??'').trim();
 if(!allowedStatuses(row.status).includes(form.status)||!PRIORITIES.includes(form.priority)||adminReply.length>1000||internalNote.length>1000)throw Error('Invalid report update.');
 const out={id:row.id,revision:row.revision};
 if(form.status!==row.status)out.status=form.status;
 if(form.priority!==row.priority)out.priority=form.priority;
 if(adminReply!==(row.adminReply??''))out.adminReply=adminReply||null;
 if(internalNote)out.internalNote=internalNote;
 if(Object.keys(out).length===2)throw Error('Make a change or add an internal note.');
 return out;
}
export function reportParams(filters,page,limit=20){
 const out={page,limit};
 for(const [k,v] of Object.entries(filters)){if(v!==''&&v!=null)out[k]=k==='reasonId'?Number(v):String(v).trim();}
 if(out.from&&out.to&&out.from>out.to)throw Error('From date must not be after to date.');
 return out;
}
export const formatDate=value=>value?new Date(value).toLocaleString():'—';
export const targetLabel=r=>r.targetType==='MEDIA'?r.mediaId:r.targetType==='STYLE'?r.styleId:r.targetType==='POSE'?r.poseId:[r.styleId&&'Style '+r.styleId,r.poseId&&'Pose '+r.poseId].filter(Boolean).join(' / ')||'Unspecified';
