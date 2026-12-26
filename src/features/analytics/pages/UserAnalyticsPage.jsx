import {useState} from 'react';
import {Alert,Box,Button,Card,CardContent,Chip,LinearProgress,MenuItem,Stack,Table,TableBody,TableCell,TableContainer,TableHead,TableRow,TextField,Typography} from '@mui/material';
import {Link} from 'react-router-dom';
import PageHeader from '../../../components/common/PageHeader';
import {errorText} from '../../../api/baseApi';
import {useGetUserAnalyticsQuery} from '../api/analyticsApi';
import MetricCards from '../components/MetricCards';
import TrendChart from '../components/TrendChart';
import {number,percent,bytes} from '../utils/metrics';

const featureLabels={text:'Text to image',style:'Style transfer',edit:'Image edit',pose:'Pose generation'};
const metric=(label,value,note)=>({label,value:number(value),note});
const section=(title,children)=> <Stack gap={1.25}><Typography variant="h6">{title}</Typography>{children}</Stack>;

export default function UserAnalyticsPage(){
  const [days,setDays]=useState(30);
  const q=useGetUserAnalyticsQuery({days},{refetchOnMountOrArgChange:true,pollingInterval:60000});
  const data=q.currentData;
  const a=data?.accounts,e=data?.engagement,u=data?.usage,storage=data?.storage,monetization=data?.monetization,range=data?.range;
  const coverage=complete=>complete?'Observed UTC window':'Partial tracking coverage';
  return <>
    <PageHeader title="User Analytics" subtitle="Authenticated API activity, account growth and generation outcomes · UTC" action={<Stack direction="row" flexWrap="wrap" gap={1}><Button component={Link} to="/users">Manage users</Button><Button variant="outlined" onClick={()=>q.refetch()} disabled={q.isFetching}>Refresh</Button></Stack>}/>
    <Stack gap={2.5}>
      <Stack direction={{xs:'column',sm:'row'}} gap={1.5} alignItems={{sm:'center'}}>
        <TextField select label="Reporting window" value={days} onChange={e=>setDays(Number(e.target.value))} sx={{width:{xs:'100%',sm:220}}}>{[7,30,90].map(n=><MenuItem key={n} value={n}>Last {n} days</MenuItem>)}</TextField>
        {range&&<Typography variant="body2" color="text.secondary">{range.from} – {range.today} UTC · refreshed {new Date(range.generatedAt).toLocaleString()}</Typography>}
      </Stack>
      {q.isError&&<Alert severity="error" action={<Button onClick={()=>q.refetch()}>Retry</Button>}>{errorText(q.error)}</Alert>}
      {q.isFetching&&<LinearProgress/>}
      {data&&!q.isError&&<>
        <Alert severity="info">Activity tracking began {range.trackingStartedAt?new Date(range.trackingStartedAt).toLocaleString():'not yet'}. No historical activity backfill. Account totals include existing records; guest accounts are not unique people. Current UTC day is incomplete.</Alert>
        {!range.complete&&<Alert severity="warning">Selected window includes days before tracking was fully available. Engagement and generation totals reflect observed activity only.</Alert>}
        {section('Accounts & acquisition',<MetricCards items={[
          metric('Total accounts',a.total,'All MongoDB user records'),metric('New today',a.newToday,'UTC creation date'),metric('New in window',a.newInRange),metric('Guest accounts',a.guest),metric('Registered accounts',a.registered),metric('Legacy accounts',a.legacy),metric('Enabled accounts',a.enabled,'Moderation status, not activity'),metric('Disabled accounts',a.disabled)
        ]}/>)}
        {section('Engagement',<MetricCards items={[
          metric('DAU',e.dau,coverage(e.completeDau)),metric('WAU',e.wau,coverage(e.completeWau)),metric('MAU',e.mau,coverage(e.completeMau)),metric('Unique active accounts',e.uniqueUsers,'Selected window'),metric('Observed device hashes',e.observedDevices,'Selected window · not verified devices')
        ]}/>)}
        <Box sx={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%, 420px),1fr))',gap:2,minWidth:0}}>
          <TrendChart title="Account growth" rows={data.series} series={[{key:'newUsers',label:'New accounts'}]}/>
          <TrendChart title="Daily active accounts" rows={data.series} series={[{key:'activeUsers',label:'Active accounts'}]}/>
        </Box>
        {section('Retention · exact-day return',<MetricCards items={data.retention.map(r=>({label:'Day '+r.day,value:percent(r.percent),note:r.eligible?number(r.returned)+' of '+number(r.eligible)+' eligible accounts returned':'No completed tracked cohort yet'}))}/>)}
        {section('Image generation · selected window',<MetricCards items={[
          metric('Gross reserved / charged requests',u.charged),metric('Successful image responses',u.succeeded),metric('Failed charged requests',u.failed),{label:'Success rate',value:percent(u.successRate),note:'Successful / charged'},metric('Gross free credit units',u.freeDebits),metric('Gross paid credit units',u.paidDebits)
        ]}/>)}
        <TrendChart title="Generation outcomes" rows={data.series} series={[{key:'charged',label:'Charged'},{key:'succeeded',label:'Successful'},{key:'failed',label:'Failed'}]}/>
        <Card><CardContent><Stack gap={1}>
          <Typography variant="h6">Generation by feature</Typography>
          <TableContainer><Table size="small" aria-label="Generation by feature" sx={{minWidth:360}}><TableHead><TableRow>{['Feature','Charged','Success','Failed'].map(label=><TableCell key={label}>{label}</TableCell>)}</TableRow></TableHead><TableBody>{u.features.map(row=><TableRow key={row.feature}><TableCell>{featureLabels[row.feature]||row.feature}</TableCell><TableCell>{number(row.charged)}</TableCell><TableCell>{number(row.succeeded)}</TableCell><TableCell>{number(row.failed)}</TableCell></TableRow>)}</TableBody></Table></TableContainer>
          <Typography variant="caption" color="text.secondary">These are gross activity counters, including refunded or reviewed reservations after ledger activation. Use the Credit Ledger for net accounting. Optional storage failure does not change an image response success.</Typography>
        </Stack></CardContent></Card>
        {section('Credits · all-time records',<MetricCards items={[
          metric('Lifetime free debits',u.lifetimeFreeDebits,'Historical counters; settled units after ledger activation'),metric('Lifetime paid debits',u.lifetimePaidDebits,'Historical counters; settled units after ledger activation'),metric('Remaining paid credits',u.remainingPaidCredits),metric('Remaining daily paid credits',u.remainingDailyPaidCredits)
        ]}/>)}
        {section('User media · current metadata',<MetricCards items={[
          metric('Ready user images',storage.readyImages),metric('Temporary uploads',storage.uploads),metric('Saved outputs',storage.savedOutputs),{label:'Published media size',value:bytes(storage.bytes),note:'Unexpired READY records · not billed R2 storage'}
        ]}/>)}
        {section('Monetization',<MetricCards items={[
          metric('Active subscription record users',monetization.activeSubscriptionRecordUsers,'Not verified purchases'),{label:'Verified paying users',value:number(monetization.verifiedPayingUsers),note:'Payment verification pending'},{label:'Revenue',value:'—',note:'Verified purchase amounts unavailable'},{label:'Paid conversion',value:percent(monetization.conversionRate),note:'Requires verified purchases'}
        ]}/>)}
        <Alert severity="info">Screen views, app versions, countries and true installs require mobile telemetry. These metrics measure authenticated server activity, not Firebase Analytics sessions. Best-effort analytics writes can undercount requests.</Alert>
      </>}
    </Stack>
  </>;
}
