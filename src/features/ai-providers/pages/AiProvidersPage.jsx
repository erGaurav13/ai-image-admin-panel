import {useState} from 'react';
import {Alert,Box,Button,Card,CardContent,Chip,Dialog,DialogActions,DialogContent,DialogTitle,FormControlLabel,LinearProgress,MenuItem,Snackbar,Stack,Switch,Tab,Tabs,TextField,Typography} from '@mui/material';
import {RefreshOutlined,SaveOutlined} from '@mui/icons-material';
import PageHeader from '../../../components/common/PageHeader';
import {errorText} from '../../../api/baseApi';
import {useGetProvidersQuery,useUpdateProvidersMutation,useProbeProviderMutation} from '../api/providerApi';
import {changeProvider,describeChanges,preparePayload,sameForm,toForm,usageView} from '../utils/providerFields';
import ProviderCard from '../components/ProviderCard';
import ProviderHistory from '../components/ProviderHistory';

function Workspace({initial,query,onNotice}){
 const [doc,setDoc]=useState(initial),[form,setForm]=useState(()=>toForm(initial)),[note,setNote]=useState(''),[error,setError]=useState(''),[section,setSection]=useState('providers'),[confirm,setConfirm]=useState(false),[probe,setProbe]=useState(null),[refreshing,setRefreshing]=useState(false);
 const [save,s]=useUpdateProvidersMutation(),[runProbe,p]=useProbeProviderMutation();
 const dirty=!sameForm(form,toForm(doc)),busy=s.isLoading||p.isLoading||refreshing;
 const latest=query.currentData||doc,stale=latest.revision!==doc.revision;
 const stats=latest.providers.reduce((r,v)=>{const u=usageView(v.usage);return {attempts:r.attempts+u.attempts,returned:r.returned+u.returned,failed:r.failed+u.failed};},{attempts:0,returned:0,failed:0});
 const live=latest.providers.filter(x=>x.enabled&&x.credentialReady).length;
 function sync(next){setDoc(next);setForm(toForm(next));setNote('');setError('');}
 async function reload(){
  if(busy)return;
  if(dirty&&!window.confirm('Discard unsaved provider changes?'))return;
  setRefreshing(true);try{sync(await query.refetch().unwrap());}catch(e){setError(errorText(e));}finally{setRefreshing(false);}
 }
 function review(){setError('');try{preparePayload(form,doc,note);setConfirm(true);}catch(e){setError(errorText(e));}}
 async function apply(){
  if(busy)return;
  try{sync(await save(preparePayload(form,doc,note)).unwrap());setConfirm(false);onNotice('success','Provider routing configuration saved.');}
  catch(e){setConfirm(false);setError(errorText(e));}
 }
 async function testProvider(){
  if(!probe||busy)return;
  try{await runProbe({id:probe.id,model:probe.model}).unwrap();onNotice('success','Provider responded to the probe. Check actual image quality separately.');}
  catch(e){onNotice('error',errorText(e));}
  finally{setProbe(null);}
 }
 const changes=describeChanges(toForm(doc),form);
 const show=v=>Array.isArray(v)?v.join(', '):typeof v==='boolean'?(v?'Enabled':'Disabled'):String(v??'—');
 return <Stack gap={2}>
  {!latest.masterEnabled&&<Alert severity="warning">The Application Configuration AI emergency switch is off. Generation and probes are blocked.</Alert>}
  {doc.mode==='LEGACY'&&<Alert severity="info">Legacy mode uses the existing single-project credentials. Registered providers do not receive routed production traffic until you save PRIMARY or WEIGHTED mode.</Alert>}
  {!doc.manifestConfigured&&<Alert severity="info">No provider manifest is configured. Create the protected server-side manifest, set VERTEX_POOL_MANIFEST and restart. Existing legacy generation is unchanged.</Alert>}
  {!!doc.removedProviders?.length&&<Alert severity="warning">Previously configured provider IDs are no longer registered: {doc.removedProviders.join(', ')}. Saving reconciles the current registry.</Alert>}
  {stale&&<Alert severity="warning" action={<Button disabled={busy} onClick={reload}>Reload</Button>}>A newer revision is available. Reload before applying changes.</Alert>}
  {error&&<Alert severity="error" action={<Button disabled={busy} onClick={reload}>Reload</Button>}>{error}</Alert>}
  <Box sx={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%, 145px),1fr))',gap:1.25}}>
   {[['Registered',latest.providers.length],['Enabled & credential ready',live],['Attempts · UTC today',stats.attempts],['Returned',stats.returned],['Failed',stats.failed]].map(([label,value])=><Card key={label}><CardContent sx={{p:1.5,'&:last-child':{pb:1.5}}}><Typography variant="caption" color="text.secondary">{label}</Typography><Typography variant="h5">{value.toLocaleString()}</Typography></CardContent></Card>)}
  </Box>
  <Card><CardContent><Stack gap={1.5}>
   <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap"><Typography variant="h6">Routing controls</Typography><Chip label={'Saved: '+doc.mode+' · rev '+doc.revision} size="small" variant="outlined"/>{dirty&&<Chip size="small" label="Unsaved changes" color="warning" variant="outlined"/>}</Stack>
   {busy&&<LinearProgress/>}
   <Tabs value={section} onChange={(_,v)=>setSection(v)} variant="scrollable" scrollButtons="auto"><Tab value="providers" label="Providers"/><Tab value="history" label="Configuration history"/></Tabs>
   {section==='providers'&&<>
    <TextField select label="Routing mode" value={form.mode} onChange={e=>setForm(f=>({...f,mode:e.target.value}))} disabled={busy}>
     <MenuItem value="LEGACY">Legacy single project</MenuItem><MenuItem value="PRIMARY">Primary + standby</MenuItem><MenuItem value="WEIGHTED">Weighted round robin</MenuItem>
    </TextField>
    <FormControlLabel control={<Switch checked={form.fallbackEnabled} disabled={busy||form.mode==='LEGACY'} onChange={e=>setForm(f=>({...f,fallbackEnabled:e.target.checked}))}/>} label="Allow one alternate provider attempt after explicit 503"/>
    <Typography variant="caption" color="text.secondary">Lower priority numbers win. Weighted routing distributes traffic within the same best eligible priority tier. Standby providers are selected when higher-priority providers are unavailable. No automatic fallback for quota, auth, timeout, invalid request or safety rejection.</Typography>
    <Typography variant="caption" color="text.secondary">Daily attempts are shared in MongoDB. Health, concurrency and weights are local to this backend process. Returned responses are not confirmed usable images or billing data.</Typography>
   </>}
  </Stack></CardContent></Card>
  {section==='history'?<ProviderHistory/>:<>
   {!form.providers.length?<Card><CardContent><Stack gap={1}><Typography variant="h6">Register your projects on the backend</Typography><Typography variant="body2" color="text.secondary">Use docs/vertex-provider-manifest.example.json as the template. Store each credential outside Git in a protected directory. Only non-secret provider settings are editable here.</Typography></Stack></CardContent></Card>:
   <Box sx={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%, 430px),1fr))',gap:1.5,minWidth:0}}>
    {form.providers.map(row=>{const source=doc.providers.find(x=>x.id===row.id);return <ProviderCard key={row.id} source={source} form={row} metrics={latest.providers.find(x=>x.id===row.id)} disabled={busy||stale} masterEnabled={latest.masterEnabled} onChange={(key,value)=>setForm(f=>changeProvider(f,row.id,key,value))} onProbe={(v,model)=>setProbe({id:v.id,label:v.label,model})} probing={p.isLoading&&probe?.id===row.id}/>;})}
   </Box>}
   <Card><CardContent><Stack gap={1.5}>
    <TextField label="Change note" value={note} onChange={e=>setNote(e.target.value)} disabled={busy} inputProps={{maxLength:300}} helperText="Required when saving a routing revision."/>
    <Stack direction="row" gap={1} flexWrap="wrap">
     <Button type="button" startIcon={<RefreshOutlined/>} disabled={busy} onClick={reload}>Reload configuration</Button>
     <Button type="button" disabled={busy||!dirty} onClick={()=>{setForm(toForm(doc));setNote('');setError('');}}>Discard changes</Button>
     <Button type="button" variant="contained" startIcon={<SaveOutlined/>} disabled={busy||stale||(!dirty&&!doc.removedProviders?.length)} onClick={review}>Review & save</Button>
    </Stack>
   </Stack></CardContent></Card>
  </>}
  <Dialog open={confirm} onClose={()=>!busy&&setConfirm(false)} fullWidth maxWidth="sm">
   <DialogTitle>Apply provider routing changes?</DialogTitle><DialogContent dividers><Stack gap={1.25}>
    <Alert severity="warning">These settings affect future AI calls, including mobile, admin and cron. Verify authorized capacity and model availability first. In-flight work can continue.</Alert>
    {changes.map((c,i)=><Box key={i}><Typography variant="caption" color="text.secondary">{c.label}</Typography><Typography variant="body2" sx={{overflowWrap:'anywhere'}}>{show(c.from)} → {show(c.to)}</Typography></Box>)}
    {!!doc.removedProviders?.length&&<Typography variant="body2">Reconcile removed provider IDs: {doc.removedProviders.join(', ')}</Typography>}
    <Typography variant="body2">{note}</Typography>
   </Stack></DialogContent><DialogActions><Button disabled={busy} onClick={()=>setConfirm(false)}>Cancel</Button><Button variant="contained" disabled={busy||stale} onClick={apply}>{s.isLoading?'Saving…':'Apply'}</Button></DialogActions>
  </Dialog>
  <Dialog open={!!probe} onClose={()=>!busy&&setProbe(null)} fullWidth maxWidth="sm">
   <DialogTitle>Run direct provider probe?</DialogTitle><DialogContent><Stack gap={1.5}>
    <Typography>{probe?.label} · {probe?.model}</Typography><Alert severity="warning">A real Vertex request with a fixed test prompt may incur charges. Uses saved settings and limits, not unsaved edits. No user credits are deducted and no output is stored.</Alert>
   </Stack></DialogContent><DialogActions><Button disabled={busy} onClick={()=>setProbe(null)}>Cancel</Button><Button variant="contained" disabled={busy||!latest.masterEnabled} onClick={testProvider}>{p.isLoading?'Testing…':'Run probe'}</Button></DialogActions>
  </Dialog>
 </Stack>;
}
export default function AiProvidersPage(){
 const q=useGetProvidersQuery(undefined,{pollingInterval:15000,refetchOnMountOrArgChange:true}),[notice,setNotice]=useState(null);
 return <>
  <PageHeader title="AI Providers" subtitle="Manage authorized Vertex projects, routing and provider availability." action={<Button variant="outlined" startIcon={<RefreshOutlined/>} disabled={q.isFetching} onClick={()=>q.refetch()}>Refresh metrics</Button>}/>
  <Stack gap={2}>
   {q.isError&&<Alert severity="error" action={<Button onClick={()=>q.refetch()}>Retry</Button>}>{errorText(q.error)}</Alert>}
   {q.isFetching&&!q.currentData&&<LinearProgress/>}
   {q.currentData&&<Workspace initial={q.currentData} query={q} onNotice={(severity,text)=>setNotice({severity,text})}/>}
  </Stack>
  <Snackbar open={!!notice} autoHideDuration={5000} onClose={()=>setNotice(null)}>{notice&&<Alert severity={notice.severity} onClose={()=>setNotice(null)}>{notice.text}</Alert>}</Snackbar>
 </>;
}
