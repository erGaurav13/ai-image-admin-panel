import {useState} from 'react';
import {Accordion,AccordionDetails,AccordionSummary,Box,Button,Card,CardContent,MenuItem,Stack,TextField,Typography} from '@mui/material';
import {ExpandMore} from '@mui/icons-material';
import QueryState from '../../components/common/QueryState';
import {useGetAppVersionHistoryQuery} from './appVersionApi';
import {eventTypes} from './versionFields';
export default function VersionHistory(){
 const [platform,setPlatform]=useState(''),[event,setEvent]=useState(''),[page,setPage]=useState(1);
 const q=useGetAppVersionHistoryQuery({appType:'USER',page,limit:20,...(platform?{platform}:{}),...(event?{eventType:event}:{})});
 const data=q.currentData;
 return <Card><CardContent><Stack gap={2}>
  <Typography variant="h6">Version change history</Typography>
  <Stack direction={{xs:'column',sm:'row'}} gap={1.5}>
   <TextField select fullWidth label="Platform" value={platform} onChange={e=>{setPlatform(e.target.value);setPage(1);}}><MenuItem value="">All platforms / app-wide</MenuItem><MenuItem value="android">Android</MenuItem><MenuItem value="ios">iOS</MenuItem></TextField>
   <TextField select fullWidth label="Event" value={event} onChange={e=>{setEvent(e.target.value);setPage(1);}}><MenuItem value="">All events</MenuItem>{eventTypes.map(x=><MenuItem key={x} value={x}>{x.replaceAll('_',' ')}</MenuItem>)}</TextField>
   <Button onClick={q.refetch} disabled={q.isFetching}>Refresh</Button>
  </Stack>
  <QueryState query={q}/>
  {data?.items.map(row=><Accordion key={row.id} disableGutters><AccordionSummary expandIcon={<ExpandMore/>}><Box>
   <Typography fontWeight={650}>{row.eventType.replaceAll('_',' ')}</Typography>
   <Typography variant="caption" color="text.secondary">{row.platform?.toUpperCase()||'App-wide'} · Revision {row.revision} · {row.createdAt?new Date(row.createdAt).toLocaleString():'—'}</Typography>
  </Box></AccordionSummary><AccordionDetails><Stack gap={1}>{row.changes?.map(change=><Box key={change.path} sx={{overflowWrap:'anywhere'}}><Typography variant="body2" fontWeight={650}>{change.path}</Typography><Typography variant="caption" display="block" color="text.secondary">From: {JSON.stringify(change.from)}</Typography><Typography variant="body2">To: {JSON.stringify(change.to)}</Typography></Box>)}<Typography variant="caption" color="text.secondary">Actor: {row.actorId||'Unknown'}</Typography></Stack></AccordionDetails></Accordion>)}
  {data&&!data.items.length&&<Typography color="text.secondary">No matching history records.</Typography>}
  {data&&<Stack direction="row" gap={1} alignItems="center"><Button disabled={page===1||q.isFetching} onClick={()=>setPage(p=>p-1)}>Previous</Button><Typography variant="body2">Page {page} / {data.totalPages} · {data.total} events</Typography><Button disabled={page>=data.totalPages||q.isFetching} onClick={()=>setPage(p=>p+1)}>Next</Button></Stack>}
 </Stack></CardContent></Card>;
}
