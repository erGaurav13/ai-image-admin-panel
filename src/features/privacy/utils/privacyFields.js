export const STATUS={PENDING:'Pending',PROCESSING:'Processing',RETRY:'Retry scheduled',REVIEW:'Review required',COMPLETED:'Completed'};
export const STEPS={DRAIN:'Drain outstanding requests',FINANCIAL_REVIEW:'Credit & subscription review',MEDIA:'Private media cleanup',PERSONAL_RECORDS:'Personal record cleanup',ACCOUNTING_REDACTION:'Accounting redaction',FIREBASE:'Firebase identity',ACCOUNT:'Account removal'};
export const CODE={REQUESTS_DRAINING:'Waiting for the drain window or outstanding requests. Disconnected requests may require a controlled server restart.',CREDIT_REVIEW_REQUIRED:'Resolve unsettled credit operations through the Credit Ledger before retrying.',SUBSCRIPTION_REVIEW_REQUIRED:'Verify original-store cancellation and resolve active subscription records before retrying.',MEDIA_GRANT_DRAINING:'Waiting for signed upload or verification windows to expire.',MEDIA_BATCH:'More registered private media remains.',MEDIA_SCOPE_REVIEW:'Review unexpected storage ownership or key metadata. Do not delete unrelated objects.',MEDIA_DELETE_UNVERIFIED:'Storage deletion has not yet been verified.',MEDIA_REAPPEARED:'Media reappeared after cleanup. Investigate concurrent writers.',CLEANUP_FAILED:'A cleanup dependency failed. Check secure backend logs and service configuration.'};
export const color=s=>({COMPLETED:'success',REVIEW:'warning',RETRY:'warning',PROCESSING:'info'}[s]||'default');
export const date=v=>v?new Date(v).toLocaleString():'—';
export function retentionPayload(doc,form,reason){
 const result={revision:doc.revision,confirm:true};
 for(const k of ['analyticsDays','feedbackDays']){
  const raw=form[k],n=Number(raw);
  if(raw===''||raw==null||!Number.isSafeInteger(n)||n<0||n>3650||(n>0&&n<30))throw Error('Use 0 (disabled) or a whole number from 30 to 3650 days.');
  result[k]=n;
 }
 result.reason=String(reason||'').trim();
 if(result.reason.length<3||result.reason.length>300)throw Error('Enter a policy review reason of 3–300 characters.');
 return result;
}
export const canRetry=(row,enabled)=>enabled&&['RETRY','REVIEW'].includes(row.status);
