import {Alert,Box,Button,Card,CardContent,LinearProgress,Stack,Typography} from '@mui/material';
import {StarRounded} from '@mui/icons-material';
import {useGetFeedbackSummaryQuery} from '../feedbackApi';
import {CATEGORIES,STATUSES,fmt,distributionPercent} from '../feedbackFields';
import {errorText} from '../../../api/baseApi';
export default function FeedbackMetrics({days}){
 const q=useGetFeedbackSummaryQuery({days},{refetchOnMountOrArgChange:true,pollingInterval:60000}),data=q.currentData;
 return <Stack gap={1.5}>
  {q.isFetching&&<LinearProgress/>}
  {q.isError&&<Alert severity="error" action={<Button onClick={()=>q.refetch()}>Retry</Button>}>{errorText(q.error)}</Alert>}
  {data&&<>
   <Box sx={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%, 145px),1fr))',gap:1.25}}>
    {[['Feedback',fmt(data.total),'Submissions in selected window'],['Average rating',data.averageRating==null?'—':Number(data.averageRating).toFixed(2)+' / 5',fmt(data.rated)+' valid ratings'],['New',fmt(data.status.NEW),'Not yet triaged'],['Open',fmt(data.open),'New + in progress'],['Resolved / closed',fmt(data.resolved),'Terminal statuses']].map(([label,value,note])=><Card key={label}><CardContent sx={{p:1.5,'&:last-child':{pb:1.5}}}><Typography variant="caption" color="text.secondary">{label}</Typography><Typography variant="h5" sx={{my:.4}}>{value}</Typography><Typography variant="caption" color="text.secondary">{note}</Typography></CardContent></Card>)}
   </Box>
   <Box sx={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%, 245px),1fr))',gap:1.25}}>
    <Card><CardContent><Stack gap={1}><Typography variant="subtitle1" fontWeight={650}>Rating distribution</Typography>
     {[5,4,3,2,1].map(r=><Stack key={r} direction="row" gap={1} alignItems="center"><Stack direction="row" gap={.4} alignItems="center" sx={{minWidth:35}}><Typography variant="body2">{r}</Typography><StarRounded sx={{fontSize:17,color:'warning.main'}}/></Stack><LinearProgress variant="determinate" value={distributionPercent(data.ratings[r],data.rated)} sx={{flex:1,height:7,borderRadius:4}}/><Typography variant="body2" sx={{minWidth:35,textAlign:'right'}}>{fmt(data.ratings[r])}</Typography></Stack>)}
     <Typography variant="caption" color="text.secondary">{fmt(data.unrated)} invalid or missing historical ratings excluded from average.</Typography>
    </Stack></CardContent></Card>
    <Card><CardContent><Stack gap={1}><Typography variant="subtitle1" fontWeight={650}>Categories</Typography>
     {Object.entries(CATEGORIES).map(([key,label])=><Box key={key}><Stack direction="row" justifyContent="space-between" gap={1}><Typography variant="body2">{label}</Typography><Typography variant="body2">{fmt(data.category[key])}</Typography></Stack><LinearProgress variant="determinate" value={distributionPercent(data.category[key],data.total)} sx={{height:5,borderRadius:4,mt:.5}}/></Box>)}
    </Stack></CardContent></Card>
    <Card><CardContent><Stack gap={1}><Typography variant="subtitle1" fontWeight={650}>Resolution status</Typography>
     {Object.entries(STATUSES).map(([key,label])=><Box key={key}><Stack direction="row" justifyContent="space-between" gap={1}><Typography variant="body2">{label}</Typography><Typography variant="body2">{fmt(data.status[key])}</Typography></Stack><LinearProgress variant="determinate" value={distributionPercent(data.status[key],data.total)} sx={{height:6,borderRadius:4,mt:.5}}/></Box>)}
     <Typography variant="caption" color="text.secondary">Current status of records created in the window; not a count of resolutions made during the window.</Typography>
    </Stack></CardContent></Card>
   </Box>
   <Typography variant="caption" color="text.secondary">Summary uses all submissions in the selected time window, independently of inbox filters. UTC calendar days; legacy missing dates are included only in All time.</Typography>
  </>}
 </Stack>;
}
