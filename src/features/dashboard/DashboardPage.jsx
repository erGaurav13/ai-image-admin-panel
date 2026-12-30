import {Box,Card,CardContent,Stack,Typography,Button,Chip,Table,TableBody,TableCell,TableContainer,TableHead,TableRow} from '@mui/material';
import {Add,ArrowForward,AutoAwesomeOutlined,LibraryBooksOutlined,FlagOutlined,ImageOutlined,Refresh} from '@mui/icons-material';
import {Link} from 'react-router-dom';
import {useGetHealthQuery,useGetSummaryQuery,useGetLogsQuery} from '../../api/dashboardApi';
import {useGetUserAnalyticsQuery} from '../analytics/api/analyticsApi';
import {useGetReportSummaryQuery} from '../reports/reportsApi';
import TrendChart from '../analytics/components/TrendChart';
import {number} from '../analytics/utils/metrics';
import PageHeader from '../../components/common/PageHeader';
import QueryState from '../../components/common/QueryState';
const shortcuts=[['01 · Creative workspace','Style & Pose Creator','Publish lighting presets and editorial pose plates.','/styles',AutoAwesomeOutlined],['02 · Creative workspace','Prompt Library','Curate reusable prompts and catalog metadata.','/prompts',LibraryBooksOutlined],['03 · Management','Media Management','Inspect stored assets and upload catalog media.','/media',ImageOutlined],['04 · Moderation','Reports Queue','Investigate flagged content and user reports.','/reports',FlagOutlined]];
function Metric({label,value,note,to}){return <Card component={Link} to={to} sx={{textDecoration:'none',minWidth:0,'&:hover':{borderColor:'text.secondary'}}}><CardContent><Typography variant="overline" color="text.secondary">{label}</Typography><Typography variant="h3" sx={{fontSize:36,mt:1,overflowWrap:'anywhere'}}>{value}</Typography><Typography variant="caption" color="text.secondary">{note}</Typography></CardContent></Card>;}
export default function DashboardPage(){
 const s=useGetSummaryQuery(),h=useGetHealthQuery(undefined,{pollingInterval:30000}),l=useGetLogsQuery(),a=useGetUserAnalyticsQuery({days:7}),r=useGetReportSummaryQuery();
 const summary=s.isError?null:s.data,analytics=a.isError?null:a.currentData,report=r.isError?null:r.data;
 const today=analytics?.series?.find(x=>x.day===analytics?.range?.today),health=h.isError?'Unavailable':h.data?.status==='ok'?'Online':'Checking';
 const logs=l.isError?[]:l.data?.slice(0,7)||[];
 const refresh=()=>{s.refetch();h.refetch();l.refetch();a.refetch();r.refetch();};
 const busy=[s,h,l,a,r].some(q=>q.isFetching);
 return <>
 <PageHeader title="Studio Overview" subtitle="Live darkroom telemetry, editorial pipeline output and operator queue health." action={<Stack direction="row" gap={1} flexWrap="wrap"><Button variant="outlined" startIcon={<Refresh/>} onClick={refresh} disabled={busy}>Refresh</Button><Button component={Link} to="/styles" variant="contained" startIcon={<Add/>}>New style</Button></Stack>}/>
 <QueryState query={s}/>
 <Stack gap={3}>
 <Box sx={{display:'grid',gridTemplateColumns:{xs:'repeat(2,minmax(0,1fr))',sm:'repeat(3,minmax(0,1fr))',xl:'repeat(5,minmax(0,1fr))'},gap:1.5}}>
 <Metric label="Total users" value={number(summary?.users)} note="MongoDB accounts" to="/users"/>
 <Metric label="Generations today" value={number(today?.succeeded)} note="Observed successful responses · UTC" to="/analytics/users"/>
 <Metric label="Styles & poses" value={summary&&Number.isFinite(summary.styles)&&Number.isFinite(summary.poses)?number(summary.styles+summary.poses):'—'} note="All catalog records" to="/styles"/>
 <Metric label="Pending reports" value={number(report?.counts?.PENDING)} note="Awaiting review" to="/reports"/>
 <Metric label="Backend health" value={health} note="HTTP health, not provider uptime" to="/settings"/>
 </Box>
 <Box sx={{display:'grid',gridTemplateColumns:{xs:'1fr',sm:'repeat(2,minmax(0,1fr))',xl:'repeat(4,minmax(0,1fr))'},gap:1.5}}>
 {shortcuts.map(([k,title,desc,path,Icon])=><Card key={path} component={Link} to={path} sx={{textDecoration:'none','&:hover':{borderColor:'text.secondary',bgcolor:'#1C1C1A'}}}><CardContent><Stack direction="row" alignItems="center" justifyContent="space-between"><Typography variant="overline" color="text.secondary">{k}</Typography><ArrowForward sx={{fontSize:16}}/></Stack><Stack direction="row" alignItems="center" gap={1.5} mt={2}><Icon sx={{fontSize:25,color:'text.secondary'}}/><Box><Typography variant="h6">{title}</Typography><Typography variant="body2" color="text.secondary">{desc}</Typography></Box></Stack></CardContent></Card>)}
 </Box>
 <Box sx={{display:'grid',gridTemplateColumns:{xs:'1fr',xl:'minmax(0,5fr) minmax(0,7fr)'},gap:2}}>
 <Box minWidth={0}><Typography variant="overline" color="text.secondary" sx={{display:'block',mb:1}}>7-day output</Typography><QueryState query={a}/>{analytics?.series?<TrendChart title="Generation volume" rows={analytics.series} series={[{key:'succeeded',label:'Successful'},{key:'charged',label:'Charged'}]}/>:!a.isLoading&&!a.isError&&<Card><CardContent><Typography color="text.secondary">No tracked generation data.</Typography></CardContent></Card>}</Box>
 <Box minWidth={0}><Typography variant="overline" color="text.secondary" sx={{display:'block',mb:1}}>Audit trail</Typography><Card><CardContent><Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}><Typography variant="h6">Recent operations</Typography><Button component={Link} to="/request-logs" endIcon={<ArrowForward/>} size="small">View logs</Button></Stack><QueryState query={l}/><TableContainer><Table size="small"><TableHead><TableRow>{['Method','Request','Status'].map(x=><TableCell key={x}>{x}</TableCell>)}</TableRow></TableHead><TableBody>{logs.map((x,i)=><TableRow key={x.id??i} hover><TableCell><Chip size="small" variant="outlined" label={x.method}/></TableCell><TableCell sx={{overflowWrap:'anywhere'}}>{x.path}</TableCell><TableCell sx={{color:Number(x.status)>=400?'error.main':'success.main'}}>{x.status}</TableCell></TableRow>)}</TableBody></Table></TableContainer>{!logs.length&&!l.isFetching&&!l.isError&&<Typography color="text.secondary" sx={{py:2}}>No recent requests recorded.</Typography>}</CardContent></Card></Box>
 </Box>
 <Box sx={{display:'grid',gridTemplateColumns:{xs:'1fr',sm:'repeat(3,minmax(0,1fr))'},gap:1.5}}>{[['Credit records',summary?.credits,'/credits'],['Feedback records',summary?.feedback,'/feedback'],['Subscription records',summary?.subscriptions,'/subscriptions']].map(([label,value,to])=><Metric key={to} label={label} value={number(value)} note="All records" to={to}/>)}</Box>
 {r.isError&&<QueryState query={r}/>}
 </Stack></>;
}
