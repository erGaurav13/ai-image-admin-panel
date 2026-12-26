import {useState} from 'react';
import {Alert,Box,Button,Card,CardContent,Chip,Dialog,DialogActions,DialogContent,DialogTitle,Divider,LinearProgress,MenuItem,Pagination,Stack,TextField,Typography} from '@mui/material';
import {useGetPrivacyRequestsQuery,useGetPrivacyRequestQuery,useRetryPrivacyRequestMutation} from '../api/privacyApi';
import {STATUS,STEPS,CODE,color,date,canRetry} from '../utils/privacyFields';
import {errorText} from '../../../api/baseApi';
function RequestDetail({id,enabled,onClose,onNotice}){
 const q=useGetPrivacyRequestQuery(id,{pollingInterval:10000,refetchOnMountOrArgChange:true}),row=q.currentData;
 const [retry,m]=useRetryPrivacyRequestMutation(),[confirm,setConfirm]=useState(false),[error,setError]=useState('');
 async function apply(){try{await retry(id).unwrap();setConfirm(false);onNotice('Retry queued. Cleanup will restart from the drain step.');}catch(e){setError(errorText(e));setConfirm(false);}}
 return <Dialog open fullWidth maxWidth="sm" scroll="paper" onClose={()=>!m.isLoading&&onClose()}>
  <DialogTitle>Deletion request</DialogTitle><DialogContent dividers><Stack gap={1.5}>
   {q.isFetching&&<LinearProgress/>}{q.isError&&<Alert severity="error" action={<Button onClick={()=>q.refetch()}>Retry load</Button>}>{errorText(q.error)}</Alert>}
   {row&&<>
    <Chip sx={{alignSelf:'flex-start'}} label={STATUS[row.status]||row.status} color={color(row.status)}/>
    <Typography variant="caption" sx={{overflowWrap:'anywhere'}}>{row.id}</Typography>
    <Box sx={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:1.25}}>
     {[['User ID',row.userId??'Removed'],['Current step',STEPS[row.step]||row.step],['Requested',date(row.createdAt)],['Last updated',date(row.updatedAt)],['Earliest cleanup',date(row.notBefore)],['Completed',date(row.completedAt)],['Attempts in step',row.attempts],['Receipt expires',date(row.receiptExpiresAt)]].map(([k,v])=><Box key={k}><Typography variant="caption" color="text.secondary">{k}</Typography><Typography variant="body2" sx={{overflowWrap:'anywhere'}}>{v}</Typography></Box>)}
    </Box>
    {row.code&&<Alert severity={row.status==='REVIEW'||row.status==='RETRY'?'warning':'info'}>{CODE[row.code]||row.code}</Alert>}
    {confirm&&<Alert severity="warning">Retry this verified user request only after resolving its blocker. This will resume permanent deletion, not cancel it. The original drain period still applies.</Alert>}
    {error&&<Alert severity="error">{error}</Alert>}
    <Divider/><Typography variant="h6">Recent workflow history</Typography>
    {!(row.history||[]).length&&<Typography color="text.secondary">No transitions recorded.</Typography>}
    {[...(row.history||[])].reverse().map((h,i)=><Box key={i} sx={{p:1,border:1,borderColor:'divider',borderRadius:1.5}}><Typography variant="caption" color="text.secondary">{date(h.at)} · {h.actor}</Typography><Typography variant="body2">{h.step?STEPS[h.step]+' · ':''}{h.code}</Typography></Box>)}
   </>}
  </Stack></DialogContent><DialogActions sx={{flexWrap:'wrap'}}>
   <Button disabled={m.isLoading} onClick={onClose}>Close</Button>
   {row&&canRetry(row,enabled)&&(confirm?<><Button disabled={m.isLoading} onClick={()=>setConfirm(false)}>Back</Button><Button variant="contained" color="warning" disabled={m.isLoading} onClick={apply}>{m.isLoading?'Queuing…':'Confirm retry'}</Button></>:<Button variant="contained" onClick={()=>setConfirm(true)}>Review retry</Button>)}
  </DialogActions>
 </Dialog>;
}
export default function PrivacyRequests({enabled,onNotice}){
 const [status,setStatus]=useState(''),[page,setPage]=useState(1),[selected,setSelected]=useState(null);
 const q=useGetPrivacyRequestsQuery({page,limit:20,...(status?{status}:{})},{pollingInterval:15000}),data=q.currentData;
 return <Card><CardContent><Stack gap={1.5}>
  <Typography variant="h6">Account deletion queue</Typography>
  <Typography variant="body2" color="text.secondary">Only explicitly confirmed user requests. No operator action can create an unverified deletion request.</Typography>
  <TextField select size="small" label="Status" value={status} onChange={e=>{setStatus(e.target.value);setPage(1);}} sx={{maxWidth:280}}><MenuItem value="">All statuses</MenuItem>{Object.entries(STATUS).map(([key,label])=><MenuItem key={key} value={key}>{label}</MenuItem>)}</TextField>
  {q.isFetching&&<LinearProgress/>}{q.isError&&<Alert severity="error" action={<Button onClick={()=>q.refetch()}>Retry</Button>}>{errorText(q.error)}</Alert>}
  {data&&!data.rows.length&&<Alert severity="info">No matching deletion requests.</Alert>}
  {data?.rows.map(row=><Box key={row.id} sx={{border:1,borderColor:'divider',borderRadius:2,p:1.25}}><Stack direction={{xs:'column',sm:'row'}} gap={1.25} alignItems={{sm:'center'}}>
   <Box flex={1} minWidth={0}><Typography fontWeight={650}>User {row.userId??'removed'} · {STEPS[row.step]||row.step}</Typography><Typography variant="caption" color="text.secondary" sx={{overflowWrap:'anywhere'}}>{row.id} · {date(row.createdAt)}</Typography>{row.code&&<Typography variant="body2" sx={{overflowWrap:'anywhere'}}>{CODE[row.code]||row.code}</Typography>}</Box>
   <Chip size="small" color={color(row.status)} label={STATUS[row.status]||row.status} sx={{alignSelf:{xs:'flex-start',sm:'center'}}}/><Button variant="outlined" onClick={()=>setSelected(row.id)}>Details</Button>
  </Stack></Box>)}
  {data&&data.count>0&&<Stack direction="row" alignItems="center" gap={1} flexWrap="wrap"><Typography variant="caption">{data.count} requests</Typography><Pagination size="small" count={Math.max(page,Math.ceil(data.count/20))} page={page} onChange={(_,v)=>setPage(v)} disabled={q.isFetching}/></Stack>}
  {selected&&<RequestDetail key={selected} id={selected} enabled={enabled} onClose={()=>setSelected(null)} onNotice={onNotice}/>}
 </Stack></CardContent></Card>;
}
