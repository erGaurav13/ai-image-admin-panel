import {useState} from 'react';
import {Alert,Box,Button,Card,CardContent,Chip,LinearProgress,MenuItem,Pagination,Snackbar,Stack,TextField,Typography} from '@mui/material';
import {RefreshOutlined,SearchOutlined,StarRounded} from '@mui/icons-material';
import PageHeader from '../../components/common/PageHeader';
import {errorText} from '../../api/baseApi';
import {useGetFeedbackQuery} from './feedbackApi';
import {CATEGORIES,STATUSES,PRIORITIES,filterParams,fmt,date,statusColor,priorityColor} from './feedbackFields';
import FeedbackMetrics from './components/FeedbackMetrics';
import FeedbackDetail from './components/FeedbackDetail';
const empty={search:'',userId:'',status:'',category:'',priority:'',rating:''};
const filterGrid={display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%, 160px),1fr))',gap:1};
function FeedbackItem({row,onOpen}){
 return <Box sx={{p:1.5,border:1,borderColor:'divider',borderRadius:2,minWidth:0}}>
  <Stack gap={1}>
   <Stack direction="row" gap={1} alignItems="flex-start">
    <Box flex={1} minWidth={0}><Typography fontWeight={650} sx={{overflowWrap:'anywhere'}}>{row.subject||'No subject'}</Typography><Typography variant="caption" color="text.secondary">#{row.id} · User #{row.userId} · {date(row.createdAt)}</Typography></Box>
    <Stack direction="row" alignItems="center" gap={.5} sx={{flexShrink:0}}>{row.rating==null?<Typography variant="caption">Unrated</Typography>:<><StarRounded sx={{fontSize:18,color:'warning.main'}}/><Typography variant="body2" fontWeight={650}>{row.rating}/5</Typography></>}</Stack>
   </Stack>
   <Typography variant="body2" color="text.secondary" sx={{whiteSpace:'pre-wrap',overflowWrap:'anywhere',display:'-webkit-box',WebkitLineClamp:3,WebkitBoxOrient:'vertical',overflow:'hidden'}}>{row.feedback}</Typography>
   <Stack direction="row" gap={.5} flexWrap="wrap"><Chip size="small" label={STATUSES[row.status]} color={statusColor(row.status)}/><Chip size="small" label={CATEGORIES[row.category]} variant="outlined"/><Chip size="small" label={PRIORITIES[row.priority]} color={priorityColor(row.priority)} variant="outlined"/></Stack>
   <Stack direction="row" justifyContent="space-between" alignItems="center" gap={1} flexWrap="wrap">
    <Typography variant="caption" color="text.secondary">{row.reply?'Reply available':'No public reply'} · {fmt(row.noteCount)} private notes</Typography><Button variant="outlined" size="small" onClick={()=>onOpen(row.id)}>Open feedback</Button>
   </Stack>
  </Stack>
 </Box>;
}
export default function FeedbackPage(){
 const [days,setDays]=useState(30),[page,setPage]=useState(1),[limit,setLimit]=useState(20),[draft,setDraft]=useState(empty),[filters,setFilters]=useState({}),[filterError,setFilterError]=useState(''),[selected,setSelected]=useState(null),[notice,setNotice]=useState('');
 const q=useGetFeedbackQuery({page,limit,days,...filters},{refetchOnMountOrArgChange:true}),data=q.currentData;
 const set=(k,v)=>setDraft(f=>({...f,[k]:v}));
 function apply(e){e.preventDefault();try{setFilters(filterParams(draft));setPage(1);setFilterError('');}catch(e){setFilterError(errorText(e));}}
 const totalPages=Math.max(1,Math.ceil((data?.count||0)/limit));
 return <>
  <PageHeader title="Feedback & Support" subtitle="Review customer feedback, prioritize issues and manage resolution." action={<Button startIcon={<RefreshOutlined/>} variant="outlined" disabled={q.isFetching} onClick={()=>q.refetch()}>Refresh inbox</Button>}/>
  <Stack gap={2}>
   <Stack direction={{xs:'column',sm:'row'}} gap={1} alignItems={{sm:'center'}}><TextField select size="small" label="Submitted within" value={days} onChange={e=>{setDays(Number(e.target.value));setPage(1);}} sx={{width:{xs:'100%',sm:220}}}>{[[7,'Last 7 days'],[30,'Last 30 days'],[90,'Last 90 days'],[0,'All time']].map(([n,label])=><MenuItem key={n} value={n}>{label}</MenuItem>)}</TextField><Typography variant="caption" color="text.secondary">UTC submission window · Applies to analytics and inbox</Typography></Stack>
   <FeedbackMetrics days={days}/>
   <Card><CardContent><Stack gap={1.5}>
    <Typography variant="h6">Support inbox</Typography>
    <Stack component="form" gap={1.25} onSubmit={apply}>
     <Box sx={filterGrid}>
      <TextField size="small" label="Search subject / message / ID" value={draft.search} inputProps={{maxLength:80}} onChange={e=>set('search',e.target.value)}/>
      <TextField size="small" label="User ID" type="number" value={draft.userId} inputProps={{min:1,step:1}} onChange={e=>set('userId',e.target.value)}/>
      {[['status','Status',STATUSES],['category','Category',CATEGORIES],['priority','Priority',PRIORITIES],['rating','Rating',{1:'1 star',2:'2 stars',3:'3 stars',4:'4 stars',5:'5 stars'}]].map(([key,label,choices])=><TextField key={key} size="small" select label={label} value={draft[key]} onChange={e=>set(key,e.target.value)}><MenuItem value="">All</MenuItem>{Object.entries(choices).map(([value,name])=><MenuItem key={value} value={value}>{name}</MenuItem>)}</TextField>)}
     </Box>
     {filterError&&<Alert severity="error">{filterError}</Alert>}
     <Stack direction="row" gap={1} flexWrap="wrap"><Button type="submit" variant="contained" startIcon={<SearchOutlined/>}>Apply filters</Button><Button type="button" onClick={()=>{setDraft(empty);setFilters({});setPage(1);setFilterError('');}}>Clear filters</Button></Stack>
    </Stack>
    {q.isFetching&&<LinearProgress/>}
    {q.isError&&<Alert severity="error" action={<Button onClick={()=>q.refetch()}>Retry</Button>}>{errorText(q.error)}</Alert>}
    {data&&<Stack direction="row" gap={1} justifyContent="space-between" alignItems="center" flexWrap="wrap"><Typography color="text.secondary" variant="body2">{fmt(data.count)} matching records · Newest first</Typography><TextField select size="small" label="Per page" value={limit} onChange={e=>{setLimit(Number(e.target.value));setPage(1);}} sx={{minWidth:115}}>{[20,50,100].map(n=><MenuItem key={n} value={n}>{n}</MenuItem>)}</TextField></Stack>}
    {data&&!data.rows.length&&<Alert severity="info">No feedback matches this view. Try All time or clear the filters.{page>1?' Return to the first page.':''}</Alert>}
    <Box sx={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%, 335px),1fr))',gap:1.25}}>{data?.rows.map(row=><FeedbackItem key={row.id} row={row} onOpen={setSelected}/>)}</Box>
    {data&&(data.count>limit||page>1)&&<Pagination count={Math.max(page,totalPages)} page={page} disabled={q.isFetching} onChange={(_,v)=>setPage(v)} size="small"/>}
   </Stack></CardContent></Card>
  </Stack>
  {selected!==null&&<FeedbackDetail key={selected} id={selected} onClose={()=>setSelected(null)} onNotice={setNotice}/>}
  <Snackbar open={!!notice} autoHideDuration={5000} onClose={()=>setNotice('')}><Alert severity="success" onClose={()=>setNotice('')}>{notice}</Alert></Snackbar>
 </>;
}
