export const utcDay=()=>new Date().toISOString().slice(0,10);
export function rewardParams(filters,page=1){
 const {day,status,adUnit,firebaseUid}=filters;
 const date=new Date(day+'T00:00:00Z');
 if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||!Number.isFinite(+date)||date.toISOString().slice(0,10)!==day)throw Error('Select a valid UTC date.');
 if(status&&!['GRANTED','REJECTED'].includes(status))throw Error('Invalid status.');
 if(adUnit&&!/^\d{1,20}$/.test(adUnit.trim()))throw Error('Enter the numeric ad unit ID.');
 if(firebaseUid&&(firebaseUid.trim().length>128||/\s/.test(firebaseUid.trim())))throw Error('Enter a valid Firebase UID.');
 return {page,limit:20,day,...(status?{status}:{}),...(adUnit.trim()?{adUnit:adUnit.trim()}:{}),...(firebaseUid.trim()?{firebaseUid:firebaseUid.trim()}:{})};
}
export function summaryView(data){
 const granted=data?.rows?.find(r=>r._id==='GRANTED'),rejected=data?.rows?.find(r=>r._id==='REJECTED');
 return {granted:granted?.count??0,credits:granted?.credits??0,rejected:rejected?.count??0,users:data?.uniqueUsers??0};
}
