export const CONTEXTS={USER_GENERATED_IMAGE:'Generated',USER_EDITED_IMAGE:'Edited'};
export const REASONS={USER_SUPPORT:'User-requested support',USER_REPORTED_IMAGE:'User-reported image'};
export const formatDate=v=>v?new Date(v).toLocaleString():'—';
export const formatSize=v=>Number.isFinite(v)?(v/1048576).toFixed(2)+' MiB':'—';
export function listParams(firebaseUid,page,context){
 if(typeof firebaseUid!=='string'||!firebaseUid||firebaseUid.length>128||/\s|[\x00-\x1f\x7f]/.test(firebaseUid))throw Error('Select a valid Firebase user ID.');
 if(context&&!Object.hasOwn(CONTEXTS,context))throw Error('Invalid image type.');
 return {firebaseUid,page,limit:20,...(context?{context}:{})};
}
export function previewPayload(firebaseUid,mediaId,reason){
 listParams(firebaseUid,1,'');
 if(!/^[a-f0-9-]{36}$/i.test(mediaId)||!Object.hasOwn(REASONS,reason))throw Error('Select a valid support reason.');
 return {firebaseUid,mediaId,reason};
}
