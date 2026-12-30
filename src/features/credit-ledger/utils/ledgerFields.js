export const STATUSES=['RESERVED','SETTLED','REFUNDED','REVIEW'];
export const TYPES=['OPENING','WELCOME','DAILY_RESET','PAID_EXPIRY','RESERVED','SETTLED','REFUNDED','REVIEW','ADMIN_ADJUSTMENT','ALLOWANCE_OVERRIDE','AD_REWARD'];
export const FEATURES=['text','style','pose','edit'];
export const BUCKETS=[['credit','Permanent spendable (paid / ad rewards)'],['creditDay','Dated paid allowance'],['freeCreditDay','UTC free']];
export const fmt=value=>value==null?'—':Number(value).toLocaleString();
export const date=value=>value?new Date(value).toLocaleString():'—';
export const signed=value=>Number(value)>0?'+'+fmt(value):fmt(value);
export function validateFirebaseUid(value){
 const uid=typeof value==="string"?value.trim():"";
 if(!uid||uid.length>128||/\s|[\x00-\x1f\x7f]/.test(uid))throw Error("Enter a valid Firebase user ID.");
 return uid;
}
export function filterParams({userId,status,feature,type,page=1,limit=20}){
 const result={page,limit};
 if(userId!==undefined&&String(userId).trim()){
  result.firebaseUid=validateFirebaseUid(userId);
 }
 if(status)result.status=status;if(feature)result.feature=feature;if(type)result.type=type;return result;
}
export function adjustmentPayload({userId,amount,reason}){
 const firebaseUid=validateFirebaseUid(userId),n=Number(amount),note=String(reason||'').trim();
 if(amount===''||!Number.isSafeInteger(n)||n===0||Math.abs(n)>1000000)throw Error('Enter a nonzero integer adjustment between -1,000,000 and 1,000,000.');
 if(note.length<3||note.length>300)throw Error('Enter a reason of 3–300 characters.');
 return {firebaseUid,amount:n,reason:note};
}
export function attemptFor(previous,payload,uuid=()=>crypto.randomUUID()){
 const signature=JSON.stringify(payload);
 return previous?.signature===signature?previous:{signature,requestId:uuid()};
}
export function summarize(data){
 const byStatus=Object.fromEntries(STATUSES.map(s=>[s,{count:0,units:0,restored:0,expired:0}]));
 for(const row of data?.rows||[])if(byStatus[row._id])byStatus[row._id]={count:row.count,units:row.units,restored:row.restored,expired:row.expired};
 return byStatus;
}
