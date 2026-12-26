import {useState} from 'react';
import {Alert,Box,Button,Card,CardContent,Chip,Divider,LinearProgress,Pagination,Stack,Typography} from '@mui/material';
import {useGetProviderHistoryQuery} from '../api/providerApi';
import {describeChanges} from '../utils/providerFields';
import {errorText} from '../../../api/baseApi';
const display=v=>Array.isArray(v)?v.join(', '):typeof v==='boolean'?(v?'Enabled':'Disabled'):String(v??'—');
export default function ProviderHistory(){
 const [page,setPage]=useState(1),q=useGetProviderHistoryQuery({page,limit:20}),data=q.currentData;
 return <Card><CardContent><Stack gap={1.5}>
  <Typography variant="h6">Routing configuration history</Typography>
  <Typography variant="caption" color="text.secondary">Workspace actor · immutable revision entries, not individual admin identity.</Typography>
  {q.isError&&<Alert severity="error" action={<Button onClick={()=>q.refetch()}>Retry</Button>}>{errorText(q.error)}</Alert>}
  {q.isFetching&&<LinearProgress/>}
  {data&&!data.rows.length&&<Typography color="text.secondary">No changes yet.</Typography>}
  {data?.rows.map(row=><Box key={row.revision} sx={{p:1.25,border:1,borderColor:'divider',borderRadius:2}}><Stack gap={.75}>
   <Stack direction="row" flexWrap="wrap" gap={1} alignItems="center"><Chip size="small" variant="outlined" label={'Revision '+row.revision}/><Typography variant="caption" color="text.secondary">{new Date(row.at).toLocaleString()} · {row.actor}</Typography></Stack>
   <Typography fontWeight={650} sx={{overflowWrap:'anywhere'}}>{row.changeNote}</Typography>
   {describeChanges(row.before,row.after).map((c,i)=><Stack gap={.25} key={i}><Divider/><Typography variant="caption" color="text.secondary">{c.label}</Typography><Typography variant="body2" sx={{overflowWrap:'anywhere'}}>{display(c.from)} → {display(c.to)}</Typography></Stack>)}
  </Stack></Box>)}
  {!!data?.count&&<Pagination size="small" count={Math.ceil(data.count/20)} page={page} onChange={(_,v)=>setPage(v)} disabled={q.isFetching}/>}
 </Stack></CardContent></Card>;
}
