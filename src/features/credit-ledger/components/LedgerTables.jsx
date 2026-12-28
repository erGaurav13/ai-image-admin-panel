import {useState} from 'react';
import {Alert,Box,Button,Card,CardContent,Chip,Dialog,DialogActions,DialogContent,DialogTitle,Divider,LinearProgress,MenuItem,Pagination,Stack,Table,TableBody,TableCell,TableContainer,TableHead,TableRow,TextField,Typography} from '@mui/material';
import {errorText} from '../../../api/baseApi';
import {useGetLedgerTransactionsQuery,useGetLedgerEventsQuery,useResolveLedgerTransactionMutation} from '../api/ledgerApi';
import {STATUSES,TYPES,FEATURES,BUCKETS,filterParams,fmt,date,signed} from '../utils/ledgerFields';
const color=s=>s==='SETTLED'?'success':s==='REVIEW'?'warning':s==='REFUNDED'?'info':'default';
const filterGrid={display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%, 155px),1fr))',gap:1};
function FilterPanel({events,onApply}){
 const [userId,setUserId]=useState(''),[status,setStatus]=useState(''),[feature,setFeature]=useState(''),[type,setType]=useState(''),[error,setError]=useState('');
 function apply(e){
  e.preventDefault();try{const {page,limit,...params}=filterParams({userId,...(events?{type}:{status,feature})});onApply(params);setError('');}catch(e){setError(errorText(e));}
 }
 return <Stack component="form" gap={1.25} onSubmit={apply}>
  <Box sx={filterGrid}>
   <TextField label="Firebase user ID" size="small" value={userId} inputProps={{maxLength:128}} onChange={e=>setUserId(e.target.value)}/>
   {events?<TextField select label="Event type" size="small" value={type} onChange={e=>setType(e.target.value)}><MenuItem value="">All types</MenuItem>{TYPES.map(t=><MenuItem key={t} value={t}>{t}</MenuItem>)}</TextField>:<>
    <TextField select label="Status" size="small" value={status} onChange={e=>setStatus(e.target.value)}><MenuItem value="">All statuses</MenuItem>{STATUSES.map(t=><MenuItem key={t} value={t}>{t}</MenuItem>)}</TextField>
    <TextField select label="Feature" size="small" value={feature} onChange={e=>setFeature(e.target.value)}><MenuItem value="">All features</MenuItem>{FEATURES.map(t=><MenuItem key={t} value={t}>{t}</MenuItem>)}</TextField>
   </>}
  </Box>
  {error&&<Alert severity="error">{error}</Alert>}
  <Stack direction="row" gap={1} flexWrap="wrap"><Button variant="outlined" type="submit">Apply filters</Button><Button type="button" onClick={()=>{setUserId('');setStatus('');setFeature('');setType('');setError('');onApply({});}}>Clear</Button></Stack>
 </Stack>;
}
function QueryFeedback({q}){
 return <>{q.isFetching&&<LinearProgress/>}{q.isError&&<Alert severity="error" action={<Button onClick={()=>q.refetch()}>Retry</Button>}>{errorText(q.error)}</Alert>}</>;
}
function Pages({data,page,setPage,loading}){
 return data?.count>0?<Stack direction="row" flexWrap="wrap" alignItems="center" gap={1}><Typography variant="caption" color="text.secondary">{fmt(data.count)} records</Typography><Pagination count={Math.ceil(data.count/20)} page={page} size="small" disabled={loading} onChange={(_,v)=>setPage(v)}/></Stack>:null;
}
function Detail({row,onClose,onNotice}){
 const [reason,setReason]=useState(''),[decision,setDecision]=useState('REFUNDED'),[confirm,setConfirm]=useState(false),[error,setError]=useState('');
 const [resolve,m]=useResolveLedgerTransactionMutation();
 async function apply(){
  try{
   if(reason.trim().length<3)throw Error('Enter a review reason.');
   const result=await resolve({id:row.id,status:decision,reason:reason.trim()}).unwrap();
   onNotice('success','Transaction '+result.status.toLowerCase()+'. Restored '+fmt(result.restoredUnits)+' units; '+fmt(result.expiredUnits)+' expired.');onClose();
  }catch(e){setError(errorText(e));setConfirm(false);}
 }
 return <Dialog open onClose={()=>!m.isLoading&&onClose()} fullWidth maxWidth="sm" scroll="paper">
  <DialogTitle>Credit transaction</DialogTitle><DialogContent dividers><Stack gap={1.5}>
   <Chip label={row.status} color={color(row.status)} sx={{alignSelf:'flex-start'}}/>
   <Typography variant="body2" sx={{overflowWrap:'anywhere'}}>{row.id}</Typography>
   <Box sx={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:1}}>
    {[['Firebase user ID',row.firebaseUid||'Unavailable'],['Internal account ID',row.userId],['Feature',row.feature],['Reserved units',row.amount],['Bucket',row.kind],['Created',date(row.createdAt)],['Updated',date(row.updatedAt)],['Review after',date(row.reviewAfter)],['Restored',row.restoredUnits],['Expired units',row.expiredUnits],['Reason',row.reason||'—'],['Resolved by',row.resolvedBy||'—']].map(([label,value])=><Box key={label}><Typography variant="caption" color="text.secondary">{label}</Typography><Typography variant="body2" sx={{overflowWrap:'anywhere'}}>{value}</Typography></Box>)}
   </Box>
   <Divider/><Typography variant="subtitle2">Original reservation split</Typography>
   {BUCKETS.map(([key,label])=><Stack key={key} direction="row" justifyContent="space-between"><Typography variant="body2">{label}</Typography><Typography variant="body2">{fmt(row.parts?.[key])}</Typography></Stack>)}
   {row.status==='REVIEW'&&<>
    <Alert severity="warning">Verify provider outcome and any delivered image before resolving. Settlement does not debit again. Refund restores only still-valid buckets. This decision is final for the transaction.</Alert>
    <TextField select label="Decision" value={decision} disabled={m.isLoading||confirm} onChange={e=>setDecision(e.target.value)}><MenuItem value="REFUNDED">Refund eligible reserved credits</MenuItem><MenuItem value="SETTLED">Settle reserved credits</MenuItem></TextField>
    <TextField label="Review evidence / reason" multiline minRows={2} value={reason} inputProps={{maxLength:300}} disabled={m.isLoading||confirm} onChange={e=>setReason(e.target.value)}/>
    {confirm&&<Alert severity="warning">Confirm {decision.toLowerCase()} for {fmt(row.amount)} reserved units. Expired allowances will not be revived.</Alert>}
    {error&&<Alert severity="error">{error}</Alert>}
   </>}
  </Stack></DialogContent><DialogActions sx={{flexWrap:'wrap'}}>
   <Button onClick={onClose} disabled={m.isLoading}>Close</Button>
   {row.status==='REVIEW'&&(confirm?<><Button onClick={()=>setConfirm(false)} disabled={m.isLoading}>Back</Button><Button color={decision==='REFUNDED'?'warning':'primary'} variant="contained" disabled={m.isLoading} onClick={apply}>{m.isLoading?'Resolving…':'Confirm resolution'}</Button></>:<Button variant="contained" disabled={reason.trim().length<3} onClick={()=>setConfirm(true)}>Review decision</Button>)}
  </DialogActions>
 </Dialog>;
}
export function Transactions({onNotice}){
 const [filters,setFilters]=useState({}),[page,setPage]=useState(1),[selected,setSelected]=useState(null);
 const q=useGetLedgerTransactionsQuery({...filters,page,limit:20}),data=q.currentData;
 return <Card><CardContent><Stack gap={1.5}>
  <Typography variant="h6">Generation transactions</Typography>
  <FilterPanel onApply={f=>{setPage(1);setFilters(f);}}/>
  <QueryFeedback q={q}/>
  {data&&!data.rows.length&&<Typography color="text.secondary">No matching transactions.</Typography>}
  {!!data?.rows.length&&<TableContainer><Table size="small" sx={{minWidth:790}} aria-label="Generation credit transactions"><TableHead><TableRow>{['Transaction','User','Feature','Units','Status','Restored','Created',''].map((label,i)=><TableCell key={i}>{label}</TableCell>)}</TableRow></TableHead><TableBody>
   {data.rows.map(row=><TableRow key={row.id} hover><TableCell><Typography variant="body2" title={row.id}>{row.id.slice(0,8)}…</Typography><Typography variant="caption" color="text.secondary">{row.kind}</Typography></TableCell><TableCell sx={{overflowWrap:"anywhere"}}>{row.firebaseUid||`Internal #${row.userId}`}</TableCell><TableCell>{row.feature}</TableCell><TableCell>{fmt(row.amount)}</TableCell><TableCell><Chip size="small" label={row.status} color={color(row.status)}/></TableCell><TableCell>{fmt(row.restoredUnits)}</TableCell><TableCell>{date(row.createdAt)}</TableCell><TableCell><Button size="small" onClick={()=>setSelected(row)}>{row.status==='REVIEW'?'Review':'Details'}</Button></TableCell></TableRow>)}
  </TableBody></Table></TableContainer>}
  <Pages data={data} page={page} setPage={setPage} loading={q.isFetching}/>
  {selected&&<Detail key={selected.id} row={data?.rows.find(x=>x.id===selected.id)||selected} onClose={()=>setSelected(null)} onNotice={onNotice}/>}
 </Stack></CardContent></Card>;
}
export function Events(){
 const [filters,setFilters]=useState({}),[page,setPage]=useState(1),[selected,setSelected]=useState(null);
 const q=useGetLedgerEventsQuery({...filters,page,limit:20}),data=q.currentData;
 return <Card><CardContent><Stack gap={1.5}>
  <Typography variant="h6">Immutable ledger events</Typography>
  <FilterPanel events onApply={f=>{setPage(1);setFilters(f);}}/><QueryFeedback q={q}/>
  {data&&!data.rows.length&&<Typography color="text.secondary">No matching events.</Typography>}
  {!!data?.rows.length&&<TableContainer><Table size="small" sx={{minWidth:810}} aria-label="Credit accounting events"><TableHead><TableRow>{['Event','User','Paid Δ','Paid allowance Δ','Free Δ','Actor','Timestamp',''].map((label,i)=><TableCell key={i}>{label}</TableCell>)}</TableRow></TableHead><TableBody>
   {data.rows.map(row=><TableRow key={row.id} hover><TableCell>{row.type}</TableCell><TableCell sx={{overflowWrap:"anywhere"}}>{row.firebaseUid||`Internal #${row.userId}`}</TableCell><TableCell>{signed(row.delta?.credit)}</TableCell><TableCell>{signed(row.delta?.creditDay)}</TableCell><TableCell>{signed(row.delta?.freeCreditDay)}</TableCell><TableCell>{row.actor}</TableCell><TableCell>{date(row.at)}</TableCell><TableCell><Button size="small" onClick={()=>setSelected(row)}>Details</Button></TableCell></TableRow>)}
  </TableBody></Table></TableContainer>}
  <Pages data={data} page={page} setPage={setPage} loading={q.isFetching}/>
  <Dialog open={!!selected} onClose={()=>setSelected(null)} fullWidth maxWidth="sm"><DialogTitle>{selected?.type} event</DialogTitle><DialogContent dividers>{selected&&<Stack gap={1.25}>
   <Typography variant="caption" sx={{overflowWrap:'anywhere'}}>{selected.id}</Typography><Typography>Account {selected.firebaseUid||`Internal #${selected.userId}`} · {date(selected.at)}</Typography><Typography sx={{overflowWrap:'anywhere'}}>{selected.reason}</Typography>
   {selected.operationId&&<Typography variant="caption" sx={{overflowWrap:'anywhere'}}>Transaction {selected.operationId}</Typography>}
   <TableContainer><Table size="small"><TableHead><TableRow>{['Bucket','Before','After','Δ'].map(x=><TableCell key={x}>{x}</TableCell>)}</TableRow></TableHead><TableBody>{BUCKETS.map(([key,label])=><TableRow key={key}><TableCell>{label}</TableCell><TableCell>{fmt(selected.before?.[key])}</TableCell><TableCell>{fmt(selected.after?.[key])}</TableCell><TableCell>{signed(selected.delta?.[key])}</TableCell></TableRow>)}</TableBody></Table></TableContainer>
   {selected.metadata&&Object.entries(selected.metadata).map(([key,value])=><Typography key={key} variant="caption" sx={{overflowWrap:'anywhere'}}>{key}: {String(value??'—')}</Typography>)}
  </Stack>}</DialogContent><DialogActions><Button onClick={()=>setSelected(null)}>Close</Button></DialogActions></Dialog>
 </Stack></CardContent></Card>;
}
