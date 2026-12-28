import {useState} from 'react';
import {Link,useSearchParams} from 'react-router-dom';
import {Alert,Box,Button,Card,CardContent,Chip,LinearProgress,MenuItem,Snackbar,Stack,Tab,Tabs,TextField,Typography} from '@mui/material';
import {RefreshOutlined} from '@mui/icons-material';
import PageHeader from '../../../components/common/PageHeader';
import {errorText} from '../../../api/baseApi';
import {useGetLedgerSummaryQuery} from '../api/ledgerApi';
import {Transactions,Events} from '../components/LedgerTables';
import {Adjustment,Reconciliation} from '../components/LedgerOperations';
import {fmt,date,summarize} from '../utils/ledgerFields';

export default function CreditLedgerPage(){
 const [params]=useSearchParams();
 const initialUid=params.get('firebaseUid')||'';
 const [days,setDays]=useState(30),[section,setSection]=useState(()=>initialUid?'adjustment':'transactions'),[notice,setNotice]=useState(null);
 const q=useGetLedgerSummaryQuery({days},{refetchOnMountOrArgChange:true,pollingInterval:30000}),data=q.currentData,stats=summarize(data);
 const onNotice=(severity,text)=>setNotice({severity,text});
 return <>
  <PageHeader title="Credit Ledger" subtitle="Transactional accounting for generation credits, daily grants, refunds and adjustments." action={<Stack direction="row" gap={1} flexWrap="wrap"><Button component={Link} to="/credits">Daily allowances</Button><Button variant="outlined" startIcon={<RefreshOutlined/>} disabled={q.isFetching} onClick={()=>q.refetch()}>Refresh</Button></Stack>}/>
  <Stack gap={2}>
   {q.isFetching&&<LinearProgress/>}{q.isError&&<Alert severity="error" action={<Button onClick={()=>q.refetch()}>Retry</Button>}>{errorText(q.error)}</Alert>}
   {data?.enabled===false&&<Card><CardContent><Stack gap={1.5}><Chip label="Not activated" size="small" sx={{alignSelf:'flex-start'}}/><Typography variant="h6">Ledger activation required</Typography><Alert severity="warning">The backend is still using legacy direct debits. Configure a MongoDB replica set or Atlas deployment, back up the database, stop old backend instances and set CREDIT_LEDGER_ENABLED=true. Restart after reviewing docs/credit-ledger.md. Once activated, do not revert to legacy mode.</Alert><Typography variant="body2" color="text.secondary">No ledger activity is shown before activation. Existing credits are preserved; historical debit events are not fabricated.</Typography></Stack></CardContent></Card>}
   {data?.enabled&&<>
    <Stack direction={{xs:'column',sm:'row'}} gap={1} alignItems={{sm:'center'}}><Chip size="small" color="success" label="Ledger active"/><Typography variant="caption" color="text.secondary">Activated {date(data.activatedAt)} · UTC accounting window</Typography></Stack>
    <TextField select size="small" label="Operations created in" value={days} onChange={e=>setDays(Number(e.target.value))} sx={{width:{xs:'100%',sm:240}}}>{[7,30,90].map(d=><MenuItem key={d} value={d}>Last {d} days</MenuItem>)}</TextField>
    <Box sx={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%, 160px),1fr))',gap:1.25}}>
     {[['Settled units',stats.SETTLED.units,fmt(stats.SETTLED.count)+' transactions'],['Reserved units',stats.RESERVED.units,fmt(stats.RESERVED.count)+' transactions'],['Restored units',stats.REFUNDED.restored,fmt(stats.REFUNDED.count)+' refunded transactions'],['Expired refund units',stats.REFUNDED.expired,'Not restored'],['Review queue',data.review,'All-time unresolved'],['Stale reservations',data.stale,'All-time; older than 30 min']].map(([label,value,note])=><Card key={label}><CardContent sx={{p:1.5,'&:last-child':{pb:1.5}}}><Typography variant="caption" color="text.secondary">{label}</Typography><Typography variant="h5">{fmt(value)}</Typography><Typography variant="caption" color="text.secondary">{note}</Typography></CardContent></Card>)}
    </Box>
    <Alert severity="info">Counts reflect the current status of operations created in the selected window; review/stale counters are all-time. Refunds only restore still-valid credit buckets. Internal provider retries do not reserve again. Accounting events—not activity analytics—are the source of net credit changes.</Alert>
    <Card><Tabs value={section} onChange={(_,v)=>setSection(v)} variant="scrollable" scrollButtons="auto" aria-label="Credit ledger sections">{[['transactions','Transactions'],['events','Ledger events'],['adjustment','Paid adjustment'],['reconcile','Reconciliation']].map(([key,label])=><Tab key={key} value={key} label={label}/>)}</Tabs></Card>
    {section==='transactions'&&<Transactions onNotice={onNotice}/>}
    {section==='events'&&<Events/>}
    {section==='adjustment'&&<Adjustment onNotice={onNotice} initialUid={initialUid}/>}
    {section==='reconcile'&&<Reconciliation onNotice={onNotice}/>}
   </>}
  </Stack>
  <Snackbar open={!!notice} autoHideDuration={7000} onClose={()=>setNotice(null)}>{notice&&<Alert severity={notice.severity} onClose={()=>setNotice(null)}>{notice.text}</Alert>}</Snackbar>
 </>;
}
