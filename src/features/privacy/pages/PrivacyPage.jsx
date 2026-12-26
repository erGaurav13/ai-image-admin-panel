import {useState} from 'react';
import {Link} from 'react-router-dom';
import {Alert,Box,Button,Card,CardContent,Chip,LinearProgress,Snackbar,Stack,Tab,Tabs,Typography} from '@mui/material';
import {RefreshOutlined} from '@mui/icons-material';
import PageHeader from '../../../components/common/PageHeader';
import {errorText} from '../../../api/baseApi';
import {useGetPrivacySummaryQuery} from '../api/privacyApi';
import {STATUS} from '../utils/privacyFields';
import PrivacyRequests from '../components/PrivacyRequests';
import RetentionEditor from '../components/RetentionEditor';
export default function PrivacyPage(){
 const q=useGetPrivacySummaryQuery(undefined,{pollingInterval:15000,refetchOnMountOrArgChange:true}),data=q.currentData,[section,setSection]=useState('requests'),[notice,setNotice]=useState('');
 return <>
  <PageHeader title="Privacy & Data Requests" subtitle="Monitor confirmed account deletions and reviewed data retention settings." action={<Stack direction="row" gap={1} flexWrap="wrap"><Button component={Link} to="/settings/legal">Legal policies</Button><Button variant="outlined" startIcon={<RefreshOutlined/>} disabled={q.isFetching} onClick={()=>q.refetch()}>Refresh</Button></Stack>}/>
  <Stack gap={2}>
   {q.isFetching&&<LinearProgress/>}{q.isError&&<Alert severity="error" action={<Button onClick={()=>q.refetch()}>Retry</Button>}>{errorText(q.error)}</Alert>}
   {data&&<>
    <Chip size="small" label={data.enabled?'Worker enabled by configuration':'Not activated'} color={data.enabled?'success':'default'} sx={{alignSelf:'flex-start'}}/>
    {!data.enabled&&<Alert severity="warning">Deletion processing and new export requests are disabled. Before enabling PRIVACY_ENABLED and PRIVACY_SINGLE_INSTANCE, review backend docs/privacy.md, stop older replicas, back up and test the workflow on a single backend instance.</Alert>}
    <Alert severity="info">Requests are confirmed by authenticated users, then wait for in-flight work and signed uploads. Unresolved credits or subscriptions require review. Completed status receipts are retained for 30 days; this is not an all-time deletion count.</Alert>
    <Box sx={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%, 145px),1fr))',gap:1.25}}>{Object.entries(STATUS).map(([key,label])=><Card key={key}><CardContent><Typography variant="caption" color="text.secondary">{label}</Typography><Typography variant="h5">{Number(data.counts?.[key]||0).toLocaleString()}</Typography></CardContent></Card>)}</Box>
    <Card><Tabs value={section} onChange={(_,v)=>setSection(v)} variant="scrollable" scrollButtons="auto"><Tab value="requests" label="Deletion requests"/><Tab value="retention" label="Retention & history"/><Tab value="exports" label="Data access"/></Tabs></Card>
    {section==='requests'&&<PrivacyRequests enabled={data.enabled} onNotice={setNotice}/>}
    {section==='retention'&&<RetentionEditor enabled={data.enabled} onNotice={setNotice}/>}
    {section==='exports'&&<Card><CardContent><Stack gap={1.5}><Typography variant="h6">User data exports</Typography><Typography variant="h4">{Number(data.activeExports||0).toLocaleString()}</Typography><Typography variant="caption" color="text.secondary">Active export grants · no access to user export content</Typography><Typography variant="body2">The mobile API issues a 24-hour owner-authenticated grant for paginated JSON exports. Image files are downloaded through existing owned media APIs. No long-lived export file or operator access to user exports is provided.</Typography><Alert severity="info">Android integration and independent verified outside-app submission remain pending. Configure support email in Application Configuration and publish the account deletion policy.</Alert><Stack direction="row" gap={1} flexWrap="wrap"><Button href="/delete-account" target="_blank" rel="noopener noreferrer" variant="outlined">Public deletion instructions</Button><Button component={Link} to="/settings/app-config">Support settings</Button></Stack></Stack></CardContent></Card>}
   </>}
  </Stack>
  <Snackbar open={!!notice} autoHideDuration={6000} onClose={()=>setNotice('')}><Alert severity="success" onClose={()=>setNotice('')}>{notice}</Alert></Snackbar>
 </>;
}
