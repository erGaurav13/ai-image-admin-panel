import {useState} from 'react';
import {Link} from 'react-router-dom';
import {Alert,Box,Button,Card,CardContent,Chip,LinearProgress,MenuItem,Pagination,Stack,Table,TableBody,TableCell,TableContainer,TableHead,TableRow,TextField,Typography} from '@mui/material';
import PageHeader from '../../components/common/PageHeader';
import {errorText} from '../../api/baseApi';
import {useGetRewardTransactionsQuery,useGetRewardSummaryQuery} from './rewardsApi';
import {useGetAppConfigQuery} from '../app-config/api/appConfigApi';
import {utcDay,rewardParams,summaryView} from './rewardFields';
const initial=()=>({day:utcDay(),status:'',adUnit:'',firebaseUid:''});
const format=v=>v?new Date(v).toLocaleString():'—';
export default function AdRewardsPage(){
 const [draft,setDraft]=useState(initial),[filters,setFilters]=useState(initial),[page,setPage]=useState(1),[error,setError]=useState('');
 const q=useGetRewardTransactionsQuery(rewardParams(filters,page),{refetchOnMountOrArgChange:true});
 const stats=useGetRewardSummaryQuery(filters.day,{refetchOnMountOrArgChange:true}),config=useGetAppConfigQuery(),data=q.currentData,metrics=summaryView(stats.currentData);
 const set=(k,v)=>setDraft(old=>({...old,[k]:v}));
 function apply(){try{rewardParams(draft);setFilters({...draft});setPage(1);setError('');}catch(e){setError(errorText(e));}}
 return <><PageHeader title="Ad Rewards" subtitle="Verified AdMob reward decisions and credits distributed. All accounting dates use UTC." action={<Button component={Link} to="/settings/app-config" variant="outlined">Reward settings</Button>}/>
 <Stack gap={2}>
 {config.isSuccess&&<Alert severity={config.data?.capabilities?.rewardedAdCredits?'success':'info'}>{config.data?.capabilities?.rewardedAdCredits?'New reward intents are enabled by saved policy and eligible placements.':'New rewarded ad intents are disabled or prerequisites are missing.'} Live SSV verification must be tested separately.</Alert>}
 {(error||q.isError||stats.isError||config.isError)&&<Alert severity="error">{error||errorText(q.error||stats.error||config.error)}</Alert>}
 <Box sx={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(145px,1fr))',gap:1}}>{[['Verified rewards',metrics.granted],['Credits granted',metrics.credits],['Unique accounts',metrics.users],['Rejected decisions',metrics.rejected]].map(([label,n])=><Card key={label}><CardContent><Typography variant="caption">{label}</Typography><Typography variant="h5">{stats.currentData?n:'—'}</Typography></CardContent></Card>)}</Box>
 <Alert severity="info">Totals are for the selected UTC day, before table filters. Rejected records are de-identified; signature failures and console probes are not recorded as reward transactions. This is not ad revenue reporting.</Alert>
 <Card><CardContent><Stack gap={1.5}><Box sx={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,190px),1fr))',gap:1.5}}>
 <TextField size="small" type="date" label="UTC day" InputLabelProps={{shrink:true}} value={draft.day} onChange={e=>set('day',e.target.value)}/>
 <TextField size="small" select label="Status" value={draft.status} onChange={e=>set('status',e.target.value)}><MenuItem value="">All</MenuItem><MenuItem value="GRANTED">Granted</MenuItem><MenuItem value="REJECTED">Rejected</MenuItem></TextField>
 <TextField size="small" label="Numeric ad unit ID" value={draft.adUnit} onChange={e=>set('adUnit',e.target.value)} inputProps={{maxLength:20}}/>
 <TextField size="small" label="Firebase UID (grants only)" value={draft.firebaseUid} onChange={e=>set('firebaseUid',e.target.value)} inputProps={{maxLength:128}}/>
 </Box><Stack direction="row" flexWrap="wrap" gap={1}><Button variant="contained" onClick={apply}>Apply filters</Button><Button onClick={()=>{const f=initial();setDraft(f);setFilters(f);setPage(1);setError('');}}>Reset</Button><Button onClick={()=>{q.refetch();stats.refetch();config.refetch();}}>Refresh</Button></Stack></Stack></CardContent>
 {(q.isFetching||stats.isFetching)&&<LinearProgress/>}
 <TableContainer><Table size="small"><TableHead><TableRow>{['Account','Ad unit','Credits','Status','Reason','Reward event','Recorded'].map(v=><TableCell key={v}>{v}</TableCell>)}</TableRow></TableHead><TableBody>{data?.rows.map(r=><TableRow key={r.id}><TableCell sx={{maxWidth:180,overflowWrap:'anywhere'}}>{r.firebaseUid||'Unavailable / de-identified'}</TableCell><TableCell>{r.adUnit}</TableCell><TableCell>{r.creditsGranted}</TableCell><TableCell><Chip size="small" label={r.status} color={r.status==='GRANTED'?'success':'default'}/></TableCell><TableCell>{r.reason}</TableCell><TableCell>{format(r.eventAt)}</TableCell><TableCell>{format(r.createdAt)}</TableCell></TableRow>)}</TableBody></Table></TableContainer>
 {data&&!data.rows.length&&<Box p={2}><Typography color="text.secondary">No matching reward transactions.</Typography></Box>}
 {data&&<Stack p={2} direction={{xs:'column',sm:'row'}} gap={1} alignItems="center"><Typography variant="caption">{data.count} matching transactions</Typography><Pagination page={page} count={Math.max(page,Math.ceil(data.count/20),1)} onChange={(_,p)=>setPage(p)} disabled={q.isFetching}/></Stack>}</Card>
 </Stack></>;
}
