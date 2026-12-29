import {useState,useRef} from 'react';
import {Link,useSearchParams} from 'react-router-dom';
import {Alert,Button,Card,CardContent,Stack,TextField,Typography} from '@mui/material';
import {useGetCreditsQuery,useSaveCreditMutation} from './creditsApi';
import PageHeader from '../../components/common/PageHeader';
import QueryState from '../../components/common/QueryState';
import ServerPages from '../../components/common/ServerPages';
import DataTable from '../../components/table/DataTable';
import {errorText} from '../../api/baseApi';
import {useGetAppConfigQuery} from '../app-config/api/appConfigApi';
import {useLazyGetCreditAccountPreviewQuery} from '../credit-ledger/api/ledgerApi';
import {attemptFor,validateFirebaseUid} from '../credit-ledger/utils/ledgerFields';

const columns=[{accessorKey:'id',header:'Record ID'},{accessorKey:'firebaseUid',header:'Firebase user ID',Cell:({cell})=>cell.getValue()||'Unavailable'},{accessorKey:'userId',header:'Internal account ID'},{accessorKey:'credit',header:'Daily allowance'},{accessorKey:'active',header:'Active'}];
export default function CreditsPage(){
 const [params]=useSearchParams();
 const [page,setPage]=useState(1),q=useGetCreditsQuery({page});
 const [save,m]=useSaveCreditMutation(),[id,setId]=useState(()=>params.get('firebaseUid')||''),[credit,setCredit]=useState(''),[reason,setReason]=useState(''),[notice,setNotice]=useState(null);
 const attempt=useRef(null),[lookup,lookupState]=useLazyGetCreditAccountPreviewQuery();
 const config=useGetAppConfigQuery();
 const recurrenceDisabled=config.data?.settings?.credits?.dailyEnabled===false||config.data?.settings?.credits?.freeEnabled===false;
 const busy=m.isLoading||lookupState.isFetching;
 async function submit(e){
  e.preventDefault();if(busy||recurrenceDisabled||!config.data)return;
  try{
   const payload={firebaseUid:validateFirebaseUid(id),credit:Number(credit),reason:reason.trim()};
   if(credit===''||!Number.isSafeInteger(payload.credit)||payload.credit<0||payload.credit>1000000||payload.reason.length<3)throw Error('Enter a valid user ID, allowance and reason.');
   if(attempt.current&&attempt.current.signature!==JSON.stringify(payload)&&!window.confirm('The previous request might have committed. Check the ledger before changing the request. Continue?'))return;
   const account=await lookup(payload.firebaseUid).unwrap();
   if(!window.confirm('Set daily allowance for '+account.firebaseUid+' (internal ID '+account.id+') to '+payload.credit+'? Changes apply at the next reset, subject to the device cap.'))return;
   attempt.current=attemptFor(attempt.current,payload);
   await save({...payload,requestId:attempt.current.requestId}).unwrap();
   attempt.current=null;setReason('');setNotice({severity:'success',text:'Daily allowance saved.'});
  }catch(e){setNotice({severity:'error',text:errorText(e)});}
 }
 return <>
  <PageHeader title="Daily credit allowances" subtitle="Per-user override of the UTC free-credit grant, not a paid credit balance." action={<Button component={Link} to="/credits/ledger" variant="outlined">Credit ledger</Button>}/>
  <Card sx={{mb:2}}><CardContent><Stack component="form" gap={2} onSubmit={submit}>
   {recurrenceDisabled?<Alert severity="info">Recurring daily grants are disabled. Saved overrides are dormant. Use the credit ledger to adjust permanent paid credits. <Button component={Link} to="/settings/app-config">Credit settings</Button></Alert>:<Alert severity="info">For authenticated accounts, an active override takes effect on the next UTC daily reset, subject to the shared device cap. Use the credit ledger to adjust permanent paid credits.</Alert>}
   {config.isError&&<Alert severity="warning">Credit configuration is unavailable. Reload before changing allowances.</Alert>}
   {notice&&<Alert severity={notice.severity}>{notice.text}</Alert>}
   <TextField required label="Firebase user ID" inputProps={{maxLength:128}} value={id} disabled={busy} onChange={e=>setId(e.target.value)}/>
   <TextField required label="Daily allowance" type="number" inputProps={{min:0,max:1000000,step:1}} value={credit} disabled={busy} onChange={e=>setCredit(e.target.value)}/>
   <TextField required label="Adjustment reason" value={reason} inputProps={{minLength:3,maxLength:300}} disabled={busy} onChange={e=>setReason(e.target.value)}/>
   {attempt.current&&notice?.severity==='error'&&<Typography variant="caption">Retry the same values to reuse request ID {attempt.current.requestId}. Verify the ledger before changing values.</Typography>}
   <Button variant="contained" type="submit" disabled={busy||recurrenceDisabled||!config.data}>{m.isLoading?'Saving…':'Save allowance'}</Button>
  </Stack></CardContent></Card>
  <QueryState query={q}/>{q.data&&<><DataTable columns={columns} data={q.data.rows} renderRowActions={({row})=><Button disabled={busy||!row.original.firebaseUid} onClick={()=>{setId(row.original.firebaseUid);setCredit(row.original.credit);}}>Edit</Button>}/><ServerPages query={q} page={page} setPage={setPage}/></>}
 </>;
}
