import {useState} from 'react';
import {Alert,Box,Button,Card,CardContent,Chip,LinearProgress,MenuItem,Pagination,Stack,Table,TableBody,TableCell,TableContainer,TableHead,TableRow,TextField,Typography} from '@mui/material';
import {RefreshOutlined} from '@mui/icons-material';
import PageHeader from '../../components/common/PageHeader';
import {errorText} from '../../api/baseApi';
import {useGetReportsQuery,useGetReportSummaryQuery,useGetReportReasonsQuery} from './reportsApi';
import {TARGETS,STATUSES,PRIORITIES,reportParams,formatDate,targetLabel} from './reportFields';
import ReportDetail from './ReportDetail';
const blank={firebaseUid:'',targetType:'',status:'',priority:'',reasonId:'',targetId:'',from:'',to:''};
export default function ReportsPage(){
 const [draft,setDraft]=useState(blank),[filters,setFilters]=useState(blank),[page,setPage]=useState(1),[selected,setSelected]=useState(null),[notice,setNotice]=useState(''),[error,setError]=useState('');
 const q=useGetReportsQuery(reportParams(filters,page),{refetchOnMountOrArgChange:true}),summary=useGetReportSummaryQuery(),reasons=useGetReportReasonsQuery(),data=q.currentData;
 const set=(k,v)=>setDraft(old=>({...old,[k]:v}));
 function apply(){try{reportParams(draft,1);setFilters({...draft});setPage(1);setError('');}catch(e){setError(errorText(e));}}
 const select=(key,label,options)=><TextField size="small" select label={label} value={draft[key]} onChange={e=>set(key,e.target.value)}><MenuItem value="">All</MenuItem>{options.map(o=><MenuItem key={o.value??o} value={o.value??o}>{o.label??o}</MenuItem>)}</TextField>;
 return <><PageHeader title="User Reports" subtitle="Review user-reported media, styles and poses." action={<Button startIcon={<RefreshOutlined/>} onClick={()=>{q.refetch();summary.refetch();reasons.refetch();}}>Refresh</Button>}/>
 <Stack gap={2}>
 {notice&&<Alert severity="success" onClose={()=>setNotice('')}>{notice}</Alert>}{(error||q.isError||summary.isError||reasons.isError)&&<Alert severity="error">{error||errorText(q.error||summary.error||reasons.error)}</Alert>}
 <Box sx={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(145px,1fr))',gap:1}}>{[['Total',summary.data?.total],...STATUSES.map(s=>[s.replaceAll('_',' '),summary.data?.counts?.[s]])].map(([label,n])=><Card key={label}><CardContent><Typography variant="caption">{label}</Typography><Typography variant="h5">{n??'—'}</Typography></CardContent></Card>)}</Box>
 <Card><CardContent><Stack gap={1.5}><Box sx={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,190px),1fr))',gap:1.5}}>
 <TextField size="small" label="Exact Firebase UID" value={draft.firebaseUid} onChange={e=>set('firebaseUid',e.target.value)} inputProps={{maxLength:128}}/>
 {select('targetType','Target type',[...TARGETS,'LEGACY'])}{select('status','Status',STATUSES)}{select('priority','Priority',PRIORITIES)}{select('reasonId','Reason',(reasons.data||[]).map(r=>({value:String(r.id),label:r.name+(r.active?'':' (inactive)')})))}
 <TextField size="small" label="Target ID (UUID or numeric)" value={draft.targetId} onChange={e=>set('targetId',e.target.value)} inputProps={{maxLength:64}}/>
 <TextField size="small" type="date" label="From (UTC)" InputLabelProps={{shrink:true}} value={draft.from} onChange={e=>set('from',e.target.value)}/>
 <TextField size="small" type="date" label="To (UTC)" InputLabelProps={{shrink:true}} value={draft.to} onChange={e=>set('to',e.target.value)}/>
 </Box><Stack direction="row" gap={1}><Button variant="contained" onClick={apply}>Apply filters</Button><Button onClick={()=>{setDraft(blank);setFilters(blank);setPage(1);setError('');}}>Reset</Button></Stack></Stack></CardContent>
 {q.isFetching&&<LinearProgress/>}<TableContainer><Table size="small"><TableHead><TableRow>{['ID','Reporter','Target','Reason / note','Status','Priority','Submitted','Actions'].map(v=><TableCell key={v}>{v}</TableCell>)}</TableRow></TableHead><TableBody>{data?.rows.map(r=><TableRow key={r.id}><TableCell>{r.id}</TableCell><TableCell sx={{maxWidth:180,overflowWrap:'anywhere'}}>{r.firebaseUid||'Legacy #'+(r.userId??'—')}</TableCell><TableCell sx={{maxWidth:180,overflowWrap:'anywhere'}}><Typography variant="caption">{r.targetType}</Typography><Typography variant="body2">{targetLabel(r)}</Typography></TableCell><TableCell sx={{maxWidth:250,overflowWrap:'anywhere'}}><Typography variant="body2">{r.reasonName}</Typography><Typography variant="caption">{String(r.note??'').slice(0,100)}</Typography></TableCell><TableCell><Chip size="small" label={r.status} color={r.status==='PENDING'?'warning':r.status==='RESOLVED'?'success':'default'}/></TableCell><TableCell>{r.priority}</TableCell><TableCell>{formatDate(r.createdAt)}</TableCell><TableCell><Button onClick={()=>setSelected(r.id)}>Review</Button></TableCell></TableRow>)}</TableBody></Table></TableContainer>
 {data&&!data.rows.length&&<Box p={2}><Typography color="text.secondary">No matching reports.</Typography></Box>}
 {data&&<Stack p={2} direction={{xs:'column',sm:'row'}} gap={1} alignItems="center"><Typography variant="caption">{data.count} matching reports</Typography><Pagination page={page} count={Math.max(page,Math.ceil(data.count/20),1)} onChange={(_,p)=>setPage(p)} disabled={q.isFetching}/></Stack>}</Card>
 </Stack>{selected!==null&&<ReportDetail key={selected} id={selected} onClose={()=>setSelected(null)} onSaved={()=>{setSelected(null);setNotice('Report review saved.');}}/>}</>;
}
