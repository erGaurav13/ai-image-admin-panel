import {useEffect,useRef,useState} from 'react';
import {Link,useSearchParams} from 'react-router-dom';
import {Alert,Box,Button,Card,CardContent,Chip,Dialog,DialogActions,DialogContent,DialogTitle,LinearProgress,MenuItem,Pagination,Stack,TextField,Typography} from '@mui/material';
import {ImageOutlined,RefreshOutlined} from '@mui/icons-material';
import PageHeader from '../../../components/common/PageHeader';
import {errorText} from '../../../api/baseApi';
import {useGetUserGeneratedImagesQuery,requestImagePreview} from './userImagesApi';
import {CONTEXTS,REASONS,formatDate,formatSize,listParams,previewPayload} from './imageFields';

function Preview({uid,row,onClose}){
 const [reason,setReason]=useState(''),[grant,setGrant]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const request=useRef(null);
 useEffect(()=>()=>request.current?.abort(),[]);
 useEffect(()=>{
  if(!grant)return;
  const ms=+new Date(grant.urlExpiresAt)-Date.now();
  const timer=setTimeout(()=>{setGrant(null);setError('Preview expired. Request a new preview if still needed.');},Math.max(0,ms));
  return ()=>clearTimeout(timer);
 },[grant]);
 async function open(){
  if(request.current)return;
  const controller=new AbortController();request.current=controller;setBusy(true);setError('');setGrant(null);
  try{
   const result=await requestImagePreview(previewPayload(uid,row.mediaId,reason),controller.signal);
   if(!controller.signal.aborted)setGrant(result);
  }catch(e){if(!controller.signal.aborted)setError(errorText(e));}
  finally{if(request.current===controller){request.current=null;if(!controller.signal.aborted)setBusy(false);}}
 }
 return <Dialog open fullWidth maxWidth="md" onClose={onClose}>
  <DialogTitle>Private image preview</DialogTitle>
  <DialogContent dividers><Stack gap={1.5}>
   <Alert severity="warning">Access only for a legitimate user-requested support case. Preview authorization is logged. Do not copy, retain or share private user images.</Alert>
   <Typography variant="caption" sx={{overflowWrap:'anywhere'}}>{row.mediaId}</Typography>
   <TextField select label="Support reason" value={reason} onChange={e=>{setReason(e.target.value);setGrant(null);}} disabled={busy}><MenuItem value="">Select a reason</MenuItem>{Object.entries(REASONS).map(([v,label])=><MenuItem key={v} value={v}>{label}</MenuItem>)}</TextField>
   {busy&&<LinearProgress/>}{error&&<Alert severity="error">{error}</Alert>}
   {grant&&<><Box component="img" src={grant.url} alt="Private generated image" referrerPolicy="no-referrer" onError={()=>{setGrant(null);setError('Image unavailable. It may have expired or been removed.');}} sx={{maxWidth:'100%',maxHeight:'65vh',objectFit:'contain',alignSelf:'center'}}/><Typography variant="caption">Preview expires at {formatDate(grant.urlExpiresAt)}.</Typography></>}
  </Stack></DialogContent>
  <DialogActions><Button onClick={onClose}>Close</Button><Button variant="contained" disabled={!reason||busy} onClick={open}>{busy?'Authorizing…':grant?'Refresh preview':'Authorize preview'}</Button></DialogActions>
 </Dialog>;
}
function ImageHistory({uid}){
 const [page,setPage]=useState(1),[context,setContext]=useState(''),[selected,setSelected]=useState(null);
 let params,error;try{params=listParams(uid,page,context);}catch(e){error=e.message;}
 const q=useGetUserGeneratedImagesQuery(params,{skip:!!error,refetchOnMountOrArgChange:true,refetchOnFocus:true}),data=q.currentData;
 return <Stack gap={2}>
  <Alert severity="info">Only images successfully saved to private history and still within their retention period appear here. This is not the total generation count. Unsaved generations and source photos are excluded.</Alert>
  {error&&<Alert severity="error">{error}</Alert>}{q.isError&&<Alert severity="error" action={<Button onClick={()=>q.refetch()}>Retry</Button>}>{errorText(q.error)}</Alert>}{q.isFetching&&<LinearProgress/>}
  <Card><CardContent><Stack gap={1.5}>
   <Typography variant="caption" sx={{overflowWrap:'anywhere'}}>Firebase UID: {uid}</Typography>
   <Stack direction={{xs:'column',sm:'row'}} alignItems={{sm:'center'}} gap={1}><TextField select label="Image type" size="small" value={context} onChange={e=>{setContext(e.target.value);setPage(1);}} sx={{minWidth:180}}><MenuItem value="">All saved outputs</MenuItem>{Object.entries(CONTEXTS).map(([v,label])=><MenuItem key={v} value={v}>{label}</MenuItem>)}</TextField><Button startIcon={<RefreshOutlined/>} disabled={q.isFetching||!!error} onClick={()=>q.refetch()}>Refresh</Button>{data&&<Typography variant="body2">{data.count} retained images</Typography>}</Stack>
   {data&&!data.previewEnabled&&<Alert severity="info">Private preview is disabled by backend policy. Image metadata remains available.</Alert>}
   {data&&!data.rows.length&&<Alert severity="info">No retained generated images found for this filter.</Alert>}
   <Box sx={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%, 255px),1fr))',gap:1.25}}>
    {data?.rows.map(row=><Card key={row.mediaId} variant="outlined"><CardContent><Stack gap={1}>
     <Box sx={{height:90,bgcolor:'action.hover',display:'grid',placeItems:'center',borderRadius:1}}><ImageOutlined sx={{fontSize:40,color:'text.secondary'}}/></Box>
     <Stack direction="row" justifyContent="space-between" gap={1}><Chip size="small" label={CONTEXTS[row.context]||row.context}/><Typography variant="caption">{row.width&&row.height?row.width+' × '+row.height:'—'}</Typography></Stack>
     <Typography variant="caption" sx={{overflowWrap:'anywhere'}}>{row.mediaId}</Typography>
     <Typography variant="body2">Created: {formatDate(row.createdAt)}</Typography><Typography variant="caption">Expires: {formatDate(row.expiresAt)} · {formatSize(row.sizeBytes)}</Typography>
     <Button variant="outlined" disabled={!data.previewEnabled||+new Date(row.expiresAt)<=Date.now()} onClick={()=>setSelected(row)}>Preview image</Button>
    </Stack></CardContent></Card>)}
   </Box>
   {data&&(data.count>20||page>1)&&<Pagination count={Math.max(page,Math.ceil(data.count/20))} page={page} onChange={(_,v)=>setPage(v)} disabled={q.isFetching}/>}
  </Stack></CardContent></Card>
  {selected&&<Preview key={selected.mediaId} uid={uid} row={selected} onClose={()=>setSelected(null)}/>}
 </Stack>;
}
export default function UserGeneratedImagesPage(){
 const [params]=useSearchParams(),uid=params.get('firebaseUid')||'';
 return <><PageHeader title="User generated images" subtitle="Read-only retained generated and edited images for a selected account." action={<Button component={Link} to="/users" variant="outlined">Back to users</Button>}/><ImageHistory key={uid} uid={uid}/></>;
}
