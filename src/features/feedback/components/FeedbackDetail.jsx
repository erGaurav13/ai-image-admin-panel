import {useState} from 'react';
import {useTheme,useMediaQuery,Alert,Box,Button,Chip,Dialog,DialogActions,DialogContent,DialogTitle,Divider,LinearProgress,MenuItem,Stack,TextField,Typography} from '@mui/material';
import {useGetFeedbackDetailQuery,useUpdateFeedbackMutation} from '../feedbackApi';
import {CATEGORIES,STATUSES,PRIORITIES,date,toForm,preparePatch,statusColor,priorityColor} from '../feedbackFields';
import {errorText} from '../../../api/baseApi';
function Editor({initial,query,onClose,onNotice,small}){
 const [row,setRow]=useState(initial),[form,setForm]=useState(()=>toForm(initial)),[confirm,setConfirm]=useState(false),[error,setError]=useState(''),[refreshing,setRefreshing]=useState(false);
 const [save,m]=useUpdateFeedbackMutation();
 const busy=m.isLoading||refreshing,dirty=JSON.stringify(form)!==JSON.stringify(toForm(row)),stale=query.currentData?.revision!==undefined&&query.currentData.revision!==row.revision;
 const set=(k,v)=>setForm(f=>({...f,[k]:v}));
 function sync(next){setRow(next);setForm(toForm(next));setError('');setConfirm(false);}
 function close(){if(busy)return;if(dirty&&!window.confirm('Discard unsaved feedback changes?'))return;onClose();}
 async function reload(){if(busy)return;if(dirty&&!window.confirm('Discard unsaved changes and reload?'))return;setRefreshing(true);try{sync(await query.refetch().unwrap());}catch(e){setError(errorText(e));}finally{setRefreshing(false);}}
 function review(){
  setError('');try{if(!preparePatch(row,form))return;setConfirm(true);}catch(e){setError(errorText(e));}
 }
 async function apply(){
  if(busy||stale)return;
  try{const payload=preparePatch(row,form);if(!payload)return;const next=await save({id:row.id,...payload}).unwrap();sync(next);onNotice('Feedback updated.');}
  catch(e){setError(errorText(e));setConfirm(false);}
 }
 return <Dialog open fullScreen={small} fullWidth maxWidth="md" scroll="paper" onClose={close}>
  <DialogTitle sx={{overflowWrap:'anywhere'}}>Feedback #{row.id} · {row.subject||'No subject'}</DialogTitle>
  <DialogContent dividers><Stack gap={2}>
   <Stack direction="row" gap={.75} flexWrap="wrap"><Chip size="small" color={statusColor(row.status)} label={STATUSES[row.status]}/><Chip size="small" color={priorityColor(row.priority)} label={PRIORITIES[row.priority]} variant="outlined"/><Chip size="small" label={CATEGORIES[row.category]} variant="outlined"/><Chip size="small" label={row.rating==null?'Unrated':row.rating+' / 5'}/></Stack>
   <Typography variant="caption" color="text.secondary">User #{row.userId} · Submitted {date(row.createdAt)} · Revision {row.revision}</Typography>
   <Box sx={{border:1,borderColor:'divider',borderRadius:2,p:1.5}}><Typography variant="subtitle2" mb={.75}>User message</Typography><Typography sx={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{row.feedback}</Typography></Box>
   {stale&&<Alert severity="warning" action={<Button onClick={reload} disabled={busy}>Reload</Button>}>Another operator has updated this feedback. Reload before saving.</Alert>}
   {error&&<Alert severity="error" action={<Button onClick={reload} disabled={busy}>Reload</Button>}>{error}</Alert>}
   {busy&&<LinearProgress/>}
   <Typography variant="h6">Support workflow</Typography>
   <Box sx={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%, 175px),1fr))',gap:1.25}}>
    {[['status','Status',STATUSES],['category','Category',CATEGORIES],['priority','Priority',PRIORITIES]].map(([key,label,choices])=><TextField key={key} select label={label} value={form[key]} disabled={busy||confirm} onChange={e=>set(key,e.target.value)}>{Object.entries(choices).map(([value,label])=><MenuItem key={value} value={value}>{label}</MenuItem>)}</TextField>)}
   </Box>
   <Typography variant="caption" color="text.secondary">Status updated: {date(row.statusUpdatedAt)} · Resolved: {date(row.resolvedAt)}</Typography>
   <TextField multiline minRows={3} maxRows={8} label="Reply visible to user" value={form.reply} disabled={busy||confirm} onChange={e=>set('reply',e.target.value)} inputProps={{maxLength:2000}} helperText={form.reply.length+'/2000 · Saving makes this reply available through the user’s feedback history API. No push/email is sent. Clearing removes it.'}/>
   <TextField multiline minRows={2} maxRows={5} label="New internal note" value={form.note} disabled={busy||confirm} onChange={e=>set('note',e.target.value)} inputProps={{maxLength:1000}} helperText={form.note.length+'/1000 · Private to authorized admin operators; appended to audit history.'}/>
   {confirm&&<Alert severity="warning">Apply the selected changes? {form.reply.trim()!==(row.reply||'')?'The reply will be updated for the user. ':''}{form.note.trim()?'The internal note will be appended permanently.':''}</Alert>}
   <Divider/><Typography variant="h6">Activity & internal notes</Typography>
   {!row.history?.length&&<Typography variant="body2" color="text.secondary">No recorded workflow changes.</Typography>}
   {[...(row.history||[])].reverse().map(h=><Box key={h.revision} sx={{border:1,borderColor:'divider',borderRadius:2,p:1.25}}><Stack gap={.5}>
    <Typography variant="caption" color="text.secondary">Revision {h.revision} · {date(h.at)} · {h.actor}</Typography>
    {Object.entries(h.changes||{}).map(([key,change])=><Typography key={key} variant="body2" sx={{overflowWrap:'anywhere'}}>{key==='reply'?'Public reply updated':key+': '+String(change.from)+' → '+String(change.to)}</Typography>)}
    {h.note&&<><Divider/><Typography variant="caption" color="text.secondary">Internal note</Typography><Typography variant="body2" sx={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{h.note}</Typography></>}
   </Stack></Box>)}
  </Stack></DialogContent>
  <DialogActions sx={{flexWrap:'wrap'}}><Button onClick={close} disabled={busy}>Close</Button><Button onClick={reload} disabled={busy}>Reload</Button>{confirm?<><Button disabled={busy} onClick={()=>setConfirm(false)}>Back</Button><Button variant="contained" disabled={busy||stale} onClick={apply}>{busy?'Saving…':'Confirm changes'}</Button></>:<Button variant="contained" disabled={!dirty||busy||stale} onClick={review}>Review & save</Button>}</DialogActions>
 </Dialog>;
}
export default function FeedbackDetail({id,onClose,onNotice}){
 const theme=useTheme(),small=useMediaQuery(theme.breakpoints.down('sm')),q=useGetFeedbackDetailQuery(id,{refetchOnMountOrArgChange:true});
 if(q.currentData)return <Editor key={id} initial={q.currentData} query={q} onClose={onClose} onNotice={onNotice} small={small}/>;
 return <Dialog open fullScreen={small} fullWidth maxWidth="sm" onClose={onClose}><DialogTitle>Feedback #{id}</DialogTitle><DialogContent>{q.isError?<Alert severity="error" action={<Button onClick={()=>q.refetch()}>Retry</Button>}>{errorText(q.error)}</Alert>:<LinearProgress/>}</DialogContent><DialogActions><Button onClick={onClose}>Close</Button></DialogActions></Dialog>;
}
