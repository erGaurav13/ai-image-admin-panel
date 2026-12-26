import {useState} from 'react';
import {Alert,Box,Button,Card,CardContent,Dialog,DialogTitle,DialogContent,DialogActions,LinearProgress,Stack,TextField,Typography} from '@mui/material';
import {useGetPrivacyRetentionQuery,useSavePrivacyRetentionMutation} from '../api/privacyApi';
import {retentionPayload,date} from '../utils/privacyFields';
import {errorText} from '../../../api/baseApi';
function Editor({initial,query,enabled,onNotice}){
 const [doc,setDoc]=useState(initial),[form,setForm]=useState({analyticsDays:initial.analyticsDays,feedbackDays:initial.feedbackDays}),[reason,setReason]=useState(''),[error,setError]=useState(''),[draft,setDraft]=useState(null),[refreshing,setRefreshing]=useState(false);
 const [save,m]=useSavePrivacyRetentionMutation(),busy=m.isLoading||refreshing,stale=query.currentData?.revision!==undefined&&query.currentData.revision!==doc.revision;
 const dirty=String(form.analyticsDays)!==String(doc.analyticsDays)||String(form.feedbackDays)!==String(doc.feedbackDays);
 function sync(next){setDoc(next);setForm({analyticsDays:next.analyticsDays,feedbackDays:next.feedbackDays});setReason('');setError('');setDraft(null);}
 async function reload(){if(dirty&&!window.confirm('Discard unsaved retention settings?'))return;setRefreshing(true);try{sync(await query.refetch().unwrap());}catch(e){setError(errorText(e));}finally{setRefreshing(false);}}
 function review(){try{setError('');setDraft(retentionPayload(doc,form,reason));}catch(e){setError(errorText(e));}}
 async function apply(){if(!draft||busy||stale||!enabled)return;try{sync(await save(draft).unwrap());onNotice('Retention settings saved. The worker applies them in bounded batches.');}catch(e){setDraft(null);setError(errorText(e));}}
 return <Stack gap={2}>
  <Card><CardContent><Stack gap={1.5}>
   <Typography variant="h6">Data retention</Typography>
   <Alert severity="warning">Setting a nonzero retention period permanently deletes eligible old records. Confirm the published policy, applicable obligations and backup handling first. Zero disables this automated cleanup.</Alert>
   {!enabled&&<Alert severity="info">Privacy worker is not activated. Settings are read-only.</Alert>}
   {stale&&<Alert severity="warning">A newer revision exists. Reload before saving.</Alert>}{error&&<Alert severity="error">{error}</Alert>}{busy&&<LinearProgress/>}
   <Typography variant="caption">Revision {doc.revision} · Updated {date(doc.updatedAt)}</Typography>
   <Box sx={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%, 220px),1fr))',gap:1.5}}>
    {[['analyticsDays','Analytics retention (days)','Account analytics and shared device-day analytics'],['feedbackDays','Closed feedback retention (days)','Only resolved or closed records with an old resolution date']].map(([k,label,helper])=><TextField key={k} label={label} value={form[k]} type="number" inputProps={{min:0,max:3650,step:1}} disabled={!enabled||busy} helperText={helper+' · 0 or 30–3650'} onChange={e=>setForm(f=>({...f,[k]:e.target.value}))}/>)}
   </Box>
   <Alert severity="info">Media retention remains in Application Configuration and R2 lifecycle settings. Accounting, payment and legal retention are not configurable here; review those separately.</Alert>
   <TextField label="Policy review reason" value={reason} onChange={e=>setReason(e.target.value)} inputProps={{maxLength:300}} disabled={!enabled||busy}/>
   <Stack direction="row" flexWrap="wrap" gap={1}><Button disabled={busy} onClick={reload}>Reload</Button><Button variant="contained" disabled={!enabled||busy||stale||!dirty} onClick={review}>Review & save</Button></Stack>
  </Stack></CardContent></Card>
  <Card><CardContent><Stack gap={1}><Typography variant="h6">Recent retention history</Typography>{!(doc.history||[]).length&&<Typography color="text.secondary">No changes recorded.</Typography>}{[...(doc.history||[])].reverse().map(h=><Box key={h.revision} sx={{p:1.25,border:1,borderColor:'divider',borderRadius:1.5}}><Typography variant="caption" color="text.secondary">Revision {h.revision} · {date(h.at)} · {h.actor}</Typography><Typography variant="body2">Analytics {h.analyticsDays||'disabled'} · Feedback {h.feedbackDays||'disabled'}</Typography><Typography variant="body2" sx={{overflowWrap:'anywhere'}}>{h.reason}</Typography></Box>)}</Stack></CardContent></Card>
  <Dialog open={!!draft} fullWidth maxWidth="sm" onClose={()=>!busy&&setDraft(null)}><DialogTitle>Confirm retention change</DialogTitle><DialogContent><Stack gap={1.5}><Alert severity="warning">Eligible records may be deleted on the next worker cycle. This cannot be undone.</Alert><Typography>Analytics: {draft?.analyticsDays||'disabled'} · Feedback: {draft?.feedbackDays||'disabled'}</Typography><Typography>{draft?.reason}</Typography></Stack></DialogContent><DialogActions><Button disabled={busy} onClick={()=>setDraft(null)}>Cancel</Button><Button variant="contained" color="warning" disabled={busy||stale||!enabled} onClick={apply}>{busy?'Saving…':'Confirm'}</Button></DialogActions></Dialog>
 </Stack>;
}
export default function RetentionEditor({enabled,onNotice}){
 const q=useGetPrivacyRetentionQuery(undefined,{refetchOnMountOrArgChange:true});
 return <Stack gap={1}>{q.isError&&<Alert severity="error" action={<Button onClick={()=>q.refetch()}>Retry</Button>}>{errorText(q.error)}</Alert>}{q.isFetching&&!q.currentData&&<LinearProgress/>}{q.currentData&&<Editor initial={q.currentData} query={q} enabled={enabled} onNotice={onNotice}/>}</Stack>;
}
