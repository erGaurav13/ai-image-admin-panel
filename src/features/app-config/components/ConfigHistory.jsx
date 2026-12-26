import {Alert,Box,Button,Card,CardContent,Chip,Divider,LinearProgress,Pagination,Stack,Typography} from '@mui/material';
import {useState} from 'react';
import {useGetAppConfigHistoryQuery} from '../api/appConfigApi';
import {errorText} from '../../../api/baseApi';
const display=value=>typeof value==='boolean'?(value?'Enabled':'Disabled'):value===''?'Default / empty':String(value??'—');
export default function ConfigHistory(){
 const [page,setPage]=useState(1),q=useGetAppConfigHistoryQuery({page,limit:20});
 const data=q.currentData;
 return <Card><CardContent><Stack gap={1.5}>
  <Typography variant="h6">Configuration history</Typography>
  <Typography variant="caption" color="text.secondary">Atomic revision history · workspace identity until individual admin authentication is implemented.</Typography>
  {q.isError&&<Alert severity="error" action={<Button onClick={()=>q.refetch()}>Retry</Button>}>{errorText(q.error)}</Alert>}
  {q.isFetching&&<LinearProgress/>}
  {data&&!data.rows.length&&<Typography color="text.secondary">No configuration changes yet.</Typography>}
  {data?.rows.map(row=><Box key={row.revision} sx={{p:1.5,border:1,borderColor:'divider',borderRadius:2}}>
   <Stack gap={.75}>
    <Stack direction="row" flexWrap="wrap" alignItems="center" gap={1}><Chip label={'Revision '+row.revision} size="small" variant="outlined"/><Typography variant="caption" color="text.secondary">{new Date(row.at).toLocaleString()} · {row.actor}</Typography></Stack>
    <Typography fontWeight={650} sx={{overflowWrap:'anywhere'}}>{row.changeNote}</Typography>
    {row.changes.map((change,i)=><Stack key={i} gap={.25}><Divider/><Typography variant="caption" color="text.secondary">{change.path}</Typography><Typography variant="body2" sx={{overflowWrap:'anywhere'}}>{display(change.from)} → {display(change.to)}</Typography></Stack>)}
   </Stack>
  </Box>)}
  {!!data?.count&&<Pagination count={Math.ceil(data.count/20)} page={page} size="small" disabled={q.isFetching} onChange={(_,v)=>setPage(v)}/>}
 </Stack></CardContent></Card>;
}
