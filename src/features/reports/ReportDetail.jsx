import {useEffect,useRef,useState} from 'react';
import {Alert,Box,Button,Chip,Dialog,DialogActions,DialogContent,DialogTitle,Divider,LinearProgress,MenuItem,Stack,TextField,Typography} from '@mui/material';
import {errorText} from '../../api/baseApi';
import {requestImagePreview} from '../users/generated-images/userImagesApi';
import {useGetReportDetailQuery,useUpdateReportMutation} from './reportsApi';
import {allowedStatuses,PRIORITIES,formatDate,reportPatch,targetLabel} from './reportFields';

function PrivatePreview({row}){
 const [grant,setGrant]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState(''),controller=useRef(null);
 useEffect(()=>()=>controller.current?.abort(),[]);
 useEffect(()=>{if(!grant)return;const timer=setTimeout(()=>setGrant(null),Math.max(0,+new Date(grant.urlExpiresAt)-Date.now()));return ()=>clearTimeout(timer);},[grant]);
 async function preview(){
  if(controller.current)return;
  if(!window.confirm('Open this private user-reported image for investigation? Access is logged. Do not retain or share the image.'))return;
  const c=new AbortController();controller.current=c;setBusy(true);setError('');setGrant(null);
  try{const out=await requestImagePreview({firebaseUid:row.firebaseUid,mediaId:row.mediaId,reason:'USER_REPORTED_IMAGE'},c.signal);if(!c.signal.aborted)setGrant(out);}
  catch(e){if(!c.signal.aborted)setError(errorText(e));}
  finally{if(controller.current===c){controller.current=null;if(!c.signal.aborted)setBusy(false);}}
 }
 return <Stack gap={1}>
 <Alert severity="info">Private image access is for this report investigation only. Expired/deleted images cannot be restored.</Alert>
 {!row.previewEnabled?<Typography variant="body2">Private preview disabled by backend policy.</Typography>:<Button variant="outlined" disabled={busy||!row.firebaseUid} onClick={preview}>{busy?'Authorizing…':grant?'Refresh private preview':'Preview reported image'}</Button>}
 {error&&<Alert severity="warning">{error}</Alert>}
 {grant&&<><Box component="img" src={grant.url} alt="Reported private image" referrerPolicy="no-referrer" onError={()=>{setGrant(null);setError('Image unavailable or expired.');}} sx={{maxWidth:'100%',maxHeight:'45vh',objectFit:'contain',alignSelf:'center'}}/><Typography variant="caption">Preview expires {formatDate(grant.urlExpiresAt)}</Typography></>}
 </Stack>;
}
function Editor({row,onSaved,onReload}){
 const [form,setForm]=useState(()=>({status:row.status,priority:row.priority,adminReply:row.adminReply??'',internalNote:''})),[error,setError]=useState('');
 const [update,m]=useUpdateReportMutation(),set=(k,v)=>setForm(old=>({...old,[k]:v}));
 async function save(){if(m.isLoading)return;setError('');try{await update(reportPatch(row,form)).unwrap();onSaved();}catch(e){setError(errorText(e));}}
 return <Stack gap={2}>
 <Stack direction="row" flexWrap="wrap" gap={1}><Chip label={row.targetType}/><Chip label={row.status}/><Chip label={row.priority}/></Stack>
 <Typography variant="subtitle2">Reporter</Typography><Typography variant="body2" sx={{overflowWrap:'anywhere'}}>Firebase UID: {row.firebaseUid||'Unavailable / legacy'} · Internal account: {row.userId??'—'}</Typography>
 <Typography variant="subtitle2">Reported target</Typography><Typography variant="body2" sx={{overflowWrap:'anywhere'}}>{targetLabel(row)}</Typography>{row.target?.name&&<Typography variant="body2">{row.target.name}</Typography>}
 <Typography variant="subtitle2">{row.reasonName||'Legacy report'} {row.reasonKey?'('+row.reasonKey+')':''}</Typography>
 <Typography variant="body2" sx={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{row.note||'No note provided'}</Typography><Typography variant="caption">Submitted {formatDate(row.createdAt)} · Revision {row.revision}</Typography>
 {row.targetType==='MEDIA'&&<PrivatePreview row={row}/>}
 <Divider/><Typography variant="subtitle2">Review and resolution</Typography>
 {error&&<Alert severity="error" action={<Button onClick={()=>{if(window.confirm('Discard unsaved edits and reload?'))onReload();}}>Reload</Button>}>{error}</Alert>}
 <Stack direction={{xs:'column',sm:'row'}} gap={1.5}><TextField fullWidth select label="Status" value={form.status} disabled={m.isLoading} onChange={e=>set('status',e.target.value)}>{allowedStatuses(row.status).map(s=><MenuItem key={s} value={s}>{s.replaceAll('_',' ')}</MenuItem>)}</TextField><TextField fullWidth select label="Priority" value={form.priority} disabled={m.isLoading} onChange={e=>set('priority',e.target.value)}>{PRIORITIES.map(p=><MenuItem key={p} value={p}>{p}</MenuItem>)}</TextField></Stack>
 <TextField label="Reply visible to user" multiline minRows={2} value={form.adminReply} disabled={m.isLoading} onChange={e=>set('adminReply',e.target.value)} inputProps={{maxLength:1000}}/>
 <TextField label="Internal admin note (not visible to user)" multiline minRows={2} value={form.internalNote} disabled={m.isLoading} onChange={e=>set('internalNote',e.target.value)} inputProps={{maxLength:1000}}/>
 <Button variant="contained" disabled={m.isLoading} onClick={save}>{m.isLoading?'Saving…':'Save review'}</Button>
 <Divider/><Typography variant="subtitle2">Audit history</Typography>
 {!row.history?.length&&<Typography variant="body2" color="text.secondary">No review history yet.</Typography>}
 {(row.history||[]).slice().reverse().map((h,i)=><Box key={i} sx={{p:1,border:1,borderColor:'divider',borderRadius:1}}><Typography variant="caption">{formatDate(h.at)} · {h.actor}</Typography>{Object.entries(h.changes||{}).map(([k,v])=><Typography key={k} variant="body2" sx={{overflowWrap:'anywhere'}}>{k}: {String(v.from??'—')} → {String(v.to??'—')}</Typography>)}{h.note&&<Typography variant="body2" sx={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{h.note}</Typography>}</Box>)}
 </Stack>;
}
export default function ReportDetail({id,onClose,onSaved}){
 const q=useGetReportDetailQuery(id,{refetchOnMountOrArgChange:true}),[reload,setReload]=useState(0);
 return <Dialog open onClose={onClose} fullWidth maxWidth="md"><DialogTitle>Report #{id}</DialogTitle><DialogContent dividers>{q.isFetching&&<LinearProgress/>}{q.isError&&<Alert severity="error" action={<Button onClick={()=>q.refetch()}>Retry</Button>}>{errorText(q.error)}</Alert>}{q.currentData&&!q.isError&&<Editor key={id+':'+q.currentData.revision+':'+reload} row={q.currentData} onSaved={onSaved} onReload={async()=>{try{await q.refetch().unwrap();setReload(n=>n+1);}catch{}}}/>}</DialogContent><DialogActions><Button onClick={onClose}>Close</Button></DialogActions></Dialog>;
}
