import {useRef,useState} from 'react';
import {Alert,Box,Button,Card,CardContent,Chip,Dialog,DialogActions,DialogContent,DialogTitle,LinearProgress,Stack,Table,TableBody,TableCell,TableContainer,TableHead,TableRow,TextField,Typography} from '@mui/material';
import {errorText} from '../../../api/baseApi';
import {useAdjustLedgerCreditMutation,useGetLedgerAccountQuery,useReconcileLedgerMutation} from '../api/ledgerApi';
import {adjustmentPayload,attemptFor,BUCKETS,fmt,signed} from '../utils/ledgerFields';
export function Adjustment({onNotice}){
 const [userId,setUserId]=useState(''),[amount,setAmount]=useState(''),[reason,setReason]=useState(''),[draft,setDraft]=useState(null),[error,setError]=useState('');
 const attempt=useRef(null),[adjust,m]=useAdjustLedgerCreditMutation();
 function review(e){
  e.preventDefault();setError('');
  try{
   const payload=adjustmentPayload({userId,amount,reason});
   if(attempt.current&&attempt.current.signature!==JSON.stringify(payload)&&!window.confirm('A prior adjustment may have committed. Check the account and events before starting a different adjustment. Continue?'))return;
   attempt.current=attemptFor(attempt.current,payload);
   setDraft({...payload,requestId:attempt.current.requestId});
  }catch(e){setError(errorText(e));}
 }
 async function apply(){
  if(!draft||m.isLoading)return;
  try{const event=await adjust(draft).unwrap();onNotice('success','Adjustment recorded. Permanent paid balance: '+fmt(event.after.credit)+'.');attempt.current=null;setDraft(null);setAmount('');setReason('');setError('');}
  catch(e){setError(errorText(e));setDraft(null);}
 }
 return <Card><CardContent><Stack component="form" gap={1.5} onSubmit={review}>
  <Typography variant="h6">Audited paid credit adjustment</Typography>
  <Alert severity="info">Adds or removes permanent paid credits on an authenticated account. Negative balances are rejected. This is an administrative adjustment, not a verified purchase or refund payment.</Alert>
  <TextField required label="Numeric user ID" type="number" value={userId} inputProps={{min:1,step:1}} disabled={m.isLoading} onChange={e=>setUserId(e.target.value)}/>
  <TextField required label="Signed amount" type="number" value={amount} inputProps={{min:-1000000,max:1000000,step:1}} helperText="Positive adds credits; negative removes credits." disabled={m.isLoading} onChange={e=>setAmount(e.target.value)}/>
  <TextField required label="Reason / support reference" multiline minRows={2} value={reason} inputProps={{minLength:3,maxLength:300}} disabled={m.isLoading} onChange={e=>setReason(e.target.value)}/>
  {error&&<Alert severity="error">{error}</Alert>}
  {attempt.current&&error&&<Typography variant="caption" sx={{overflowWrap:'anywhere'}}>Retry the same values to reuse request ID {attempt.current.requestId}. Check the ledger before changing values or refreshing.</Typography>}
  <Button variant="contained" type="submit" disabled={m.isLoading}>Review adjustment</Button>
  <Dialog open={!!draft} onClose={()=>!m.isLoading&&setDraft(null)} fullWidth maxWidth="sm">
   <DialogTitle>Confirm credit adjustment</DialogTitle><DialogContent><Stack gap={1.5}>
    <Alert severity="warning">This modifies the account’s permanent paid balance and creates an immutable ledger event.</Alert>
    <Typography>User {draft?.userId} · {signed(draft?.amount)} credits</Typography><Typography sx={{overflowWrap:'anywhere'}}>{draft?.reason}</Typography><Typography variant="caption" sx={{overflowWrap:'anywhere'}}>Request ID {draft?.requestId}</Typography>
   </Stack></DialogContent><DialogActions><Button type="button" disabled={m.isLoading} onClick={()=>setDraft(null)}>Cancel</Button><Button type="button" variant="contained" disabled={m.isLoading} onClick={apply}>{m.isLoading?'Applying…':'Apply adjustment'}</Button></DialogActions>
  </Dialog>
 </Stack></CardContent></Card>;
}
export function Reconciliation({onNotice}){
 const [id,setId]=useState(''),[account,setAccount]=useState(null),[error,setError]=useState('');
 const q=useGetLedgerAccountQuery(account,{skip:account===null,refetchOnMountOrArgChange:true}),data=q.currentData;
 const [reconcile,m]=useReconcileLedgerMutation();
 function inspect(e){e.preventDefault();const n=Number(id);if(!Number.isSafeInteger(n)||n<1){setError('Enter a positive numeric user ID.');return;}setError('');if(n===account)q.refetch();else setAccount(n);}
 async function scan(){
  if(m.isLoading||!window.confirm('Move up to 100 stale reservations to REVIEW? This does not refund or settle credits.'))return;
  try{const r=await reconcile().unwrap();onNotice(r.failed?'warning':'success','Scanned '+r.scanned+' · review queue '+r.moved+' · errors '+r.failed+'.');}catch(e){onNotice('error',errorText(e));}
 }
 return <Stack gap={2}>
  <Card><CardContent><Stack gap={1.5}>
   <Typography variant="h6">Stale reservations</Typography>
   <Alert severity="warning">Reservations older than 30 minutes can be moved to the review queue. No automatic release is made for uncertain outcomes. Resolve each transaction after checking evidence.</Alert>
   <Button variant="outlined" disabled={m.isLoading} onClick={scan}>{m.isLoading?'Scanning…':'Scan stale reservations (up to 100)'}</Button>
  </Stack></CardContent></Card>
  <Card><CardContent><Stack gap={1.5}>
   <Typography variant="h6">Account balance reconciliation</Typography>
   <Typography variant="body2" color="text.secondary">Compares the sum of accounting events with stored balances in a MongoDB snapshot. Does not rewrite balances.</Typography>
   <Stack component="form" direction={{xs:'column',sm:'row'}} gap={1} onSubmit={inspect}><TextField required label="Numeric user ID" type="number" value={id} onChange={e=>setId(e.target.value)} inputProps={{min:1,step:1}}/><Button type="submit" variant="contained" disabled={q.isFetching}>Inspect account</Button></Stack>
   {error&&<Alert severity="error">{error}</Alert>}{q.isFetching&&<LinearProgress/>}{q.isError&&<Alert severity="error">{errorText(q.error)}</Alert>}
   {data&&<Stack gap={1.5}>
    <Stack direction="row" flexWrap="wrap" alignItems="center" gap={1}><Typography fontWeight={650}>Account {data.userId}</Typography><Chip size="small" label={data.status} color={data.status==='MATCHED'?'success':data.status==='MISMATCH'?'error':'default'}/></Stack>
    <Typography variant="body2">{fmt(data.events)} events · {fmt(data.heldUnits)} held units across {fmt(data.heldCount)} reservations/reviews</Typography>
    {data.status==='NOT_TRACKED'&&<Alert severity="info">No opening snapshot yet. This account has not been tracked by the ledger.</Alert>}
    {data.status==='MISMATCH'&&<Alert severity="error">Investigate unrecorded balance changes. Do not blindly adjust the balance to make this match.</Alert>}
    <TableContainer><Table size="small" sx={{minWidth:400}}><TableHead><TableRow>{['Bucket','Actual','Ledger','Difference'].map(x=><TableCell key={x}>{x}</TableCell>)}</TableRow></TableHead><TableBody>{BUCKETS.map(([key,label])=><TableRow key={key}><TableCell>{label}</TableCell><TableCell>{fmt(data.actual?.[key])}</TableCell><TableCell>{fmt(data.expected?.[key])}</TableCell><TableCell>{signed(data.difference?.[key])}</TableCell></TableRow>)}</TableBody></Table></TableContainer>
   </Stack>}
  </Stack></CardContent></Card>
 </Stack>;
}
