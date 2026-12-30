import {useState} from 'react';
import {Alert,Box,Button,Card,CardContent,Dialog,DialogActions,DialogContent,DialogTitle,Divider,FormControlLabel,LinearProgress,MenuItem,Stack,Switch,Tab,Tabs,TextField,Typography} from '@mui/material';
import {SaveOutlined,RefreshOutlined} from '@mui/icons-material';
import {errorText} from '../../../api/baseApi';
import {useUpdateAppConfigMutation} from '../api/appConfigApi';
import {SECTIONS,FIELDS,FEATURE_FIELDS,GENERAL_FIELDS,POSE_QUALITY_MODES,setSetting,sameSettings,prepareSettings,changesCount} from '../utils/configFields';
import ConfigHistory from './ConfigHistory';
const grid={display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%, 230px),1fr))',gap:2,minWidth:0};

export default function ConfigEditor({initial,query,onNotice}){
 const [doc,setDoc]=useState(initial),[form,setForm]=useState(initial.settings),[section,setSection]=useState('credits'),[changeNote,setChangeNote]=useState(''),[confirm,setConfirm]=useState(false),[error,setError]=useState(''),[refreshing,setRefreshing]=useState(false);
 const [save,m]=useUpdateAppConfigMutation(),busy=m.isLoading||refreshing;
 const dirty=!sameSettings(form,doc.settings),count=changesCount(doc.settings,form);
 const set=(group,key,value)=>setForm(old=>setSetting(old,group,key,value));
 function sync(next){setDoc(next);setForm(next.settings);setChangeNote('');setError('');}
 async function reload(){
   if(busy)return;
   if(dirty&&!window.confirm('Discard unsaved edits and reload configuration?'))return;
   setRefreshing(true);
   try{sync(await query.refetch().unwrap());}catch(e){setError(errorText(e));}finally{setRefreshing(false);}
 }
 function review(){
   setError('');
   try{prepareSettings(form);if(!changeNote.trim())throw Error('Enter a change note before saving.');setConfirm(true);}catch(e){setError(errorText(e));}
 }
 async function apply(){
   if(busy)return;
   try{
     const settings=prepareSettings(form);
     sync(await save({revision:doc.revision,settings,changeNote:changeNote.trim()}).unwrap());
     setConfirm(false);onNotice('success','Application configuration saved.');
   }catch(e){setConfirm(false);setError(errorText(e));}
 }
 const numberField=(group,[key,label,min,max,helper])=><TextField key={key} label={label} type="number" value={form[group][key]} disabled={busy} onChange={e=>set(group,key,e.target.value===''?'':Number(e.target.value))} inputProps={{min,max,step:1}} helperText={helper}/>;
 const toggle=(group,key,label,description)=><Stack key={key} gap={.25} sx={{p:1.25,border:1,borderColor:'divider',borderRadius:2}}>
   <FormControlLabel control={<Switch checked={!!form[group][key]} disabled={busy} onChange={e=>set(group,key,e.target.checked)}/>} label={label}/>
   <Typography variant="caption" color="text.secondary">{description}</Typography>
 </Stack>;
 const info=SECTIONS.find(s=>s.key===section);
 return <Stack gap={2}>
  <Card><CardContent><Stack gap={1}>
   <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap"><Typography variant="h6">Revision {doc.revision}</Typography><Typography variant="caption" color="text.secondary">{doc.updatedAt?'Updated '+new Date(doc.updatedAt).toLocaleString():'Initial backend defaults'}</Typography></Stack>
   {dirty&&<Alert severity="warning">{count} changed setting{count===1?'':'s'} · not saved. Review changes before applying.</Alert>}
   {error&&<Alert severity="error" action={<Button onClick={reload} disabled={busy}>Reload</Button>}>{error}</Alert>}
   {busy&&<LinearProgress/>}
   <Tabs value={section} onChange={(_,v)=>setSection(v)} variant="scrollable" scrollButtons="auto" aria-label="Configuration sections">{SECTIONS.map(s=><Tab key={s.key} value={s.key} label={s.title}/>)}<Tab value="history" label="History"/></Tabs>
  </Stack></CardContent></Card>
  {section==='history'?<ConfigHistory/>:<Card><CardContent><Stack gap={2}>
   <Typography variant="h6">{info.title}</Typography><Typography variant="body2" color="text.secondary">{info.description}</Typography>
   {section==='credits'&&<>
    {toggle('credits','freeEnabled','Free credits enabled','Paid credits remain available. Device ceilings apply immediately to subsequent free debits.')}
    {Object.hasOwn(doc.settings.credits,'dailyEnabled')&&toggle('credits','dailyEnabled','Recurring daily free credits','Disabled by default. Enable explicitly to resume recurring grants, including per-user overrides. Welcome credits are independent.')}
    <Box sx={grid}>{FIELDS.credits.filter(f=>f[0]!=='daily'||!Object.hasOwn(doc.settings.credits,'dailyEnabled')||form.credits.dailyEnabled).map(f=>numberField('credits',f))}</Box>
    {Object.hasOwn(doc.settings.credits,'dailyEnabled')&&!form.credits.dailyEnabled&&<Alert severity="info">Daily free grants are off. Existing free credits and one-time welcome credits expire at midnight UTC; paid credits are unaffected. Per-user daily overrides are retained but ignored.</Alert>}
    <Alert severity="info">Expiry/reset: midnight UTC. Daily grants and overrides require recurrence to be enabled on updated backends. Welcome and daily settings do not rewrite current balances. Rewarded-ad credits require verified Google SSV. Confirmed-failure refunds are handled by the Credit Ledger when activated.</Alert>
   </>}
   {section==='credits'&&form.rewards&&<>
    <Divider/><Typography variant="h6">Rewarded Ad Credits</Typography>
    {toggle('rewards','enabled','Rewarded ad credits enabled','Enable new reward intents only after testing Google SSV. Previously authorized intents retain their promised reward.')}
    <Box sx={grid}>{FIELDS.rewards.map(f=>numberField('rewards',f))}</Box>
    <Alert severity={doc.capabilities?.rewardedAdCredits?'success':'info'}>{doc.capabilities?.rewardedAdCredits?'Saved reward policy and eligible placements are enabled.':'Saved reward policy or deployment/placement prerequisites are disabled.'} This indicator does not confirm live Google verification. Configure Ads Master and the server allowlist first. Rewards are permanent in-app credits, not recurring daily free grants.</Alert>
   </>}
   {section==='generation'&&<>
    <Box sx={grid}>{FIELDS.generation.map(f=>numberField('generation',f))}
     {Object.hasOwn(doc.settings.generation,'poseQualityMode')&&<TextField select label="Pose quality mode" value={form.generation.poseQualityMode} disabled={busy} onChange={e=>set('generation','poseQualityMode',e.target.value)} helperText={POSE_QUALITY_MODES.find(m=>m.value===form.generation.poseQualityMode)?.description}>{POSE_QUALITY_MODES.map(m=><MenuItem key={m.value} value={m.value}>{m.label}</MenuItem>)}</TextField>}
    </Box>
    {Object.hasOwn(doc.settings.generation,'poseQualityMode')&&<Alert severity="info">Pose only: FAST and BALANCED retain mandatory technical image and provider safety validation but do not independently verify visual appearance, subject count or anatomy. STRICT performs that additional check. AI call counts exclude provider fallback attempts. Credit prices are unchanged.</Alert>}
    <Alert severity="info">Credit costs are enforced before generation. Concurrent limit counts open requests per process; daily admission cap counts mobile image requests, not Vertex billing. Premium pricing and distributed leases remain pending. Confirmed-failure refunds are available when the Credit Ledger is activated.</Alert>
   </>}
   {section==='features'&&<>
    <Box sx={grid}>{FEATURE_FIELDS.map(([key,label,desc])=>toggle('features',key,label,desc))}</Box>
    <Alert severity="info">Rewarded credit claims depend on the saved SSV configuration. Subscription purchases remain unavailable pending verified transaction APIs. The Android client must fetch public configuration to hide unavailable features.</Alert>
   </>}
   {section==='media'&&<>
    {!doc.mediaAvailable&&<Alert severity="warning">R2 media is currently disabled or unavailable by environment configuration.</Alert>}
    <Box sx={grid}>{FIELDS.media.map(f=>numberField('media',f))}</Box>
    <Alert severity="info">Retention settings apply to new records only. R2 lifecycle rules remain independent. Existing verified images can still be retrieved or deleted.</Alert>
   </>}
   {section==='provider'&&<>
    {toggle('provider','enabled','AI provider enabled','Emergency switch for subsequent shared Vertex generation calls, including admin and scheduled jobs.')}
    <Box sx={grid}>{[['imageModel','Default image model','image'],['premiumModel','Existing explicit premium model','premium'],['textModel','Text model','text']].map(([key,label,group])=><TextField key={key} select label={label} value={form.provider[key]} disabled={busy} onChange={e=>set('provider',key,e.target.value)}><MenuItem value="">Environment / original default</MenuItem>{doc.modelOptions[group].map(model=><MenuItem key={model} value={model}>{model}</MenuItem>)}</TextField>)}</Box>
    <Alert severity="warning">Models must be available to the configured Vertex project. Premium override does not create paid entitlement or a separate premium generation path. Manage project routing and optional bounded fallback under Settings → AI Providers. Credentials remain in protected server files.</Alert>
   </>}
   {section==='general'&&<>
    <Box sx={grid}>{GENERAL_FIELDS.map(([key,label,type])=><TextField key={key} label={label} type={type==='email'?'email':'text'} value={form.general[key]} onChange={e=>set('general',key,e.target.value)} disabled={busy} multiline={key==='shareMessage'} minRows={key==='shareMessage'?3:undefined} helperText={type==='url'?'HTTPS only':undefined}/>)}
    {numberField('general',['maxPromptLength','Maximum client prompt characters',0,16000,'0 = existing behavior. Applies to client prompt fields, not internal composed prompts.'])}</Box>
   </>}
  </Stack></CardContent></Card>}
  <Card><CardContent><Stack gap={1.5}>
   <TextField label="Change note" value={changeNote} disabled={busy} onChange={e=>setChangeNote(e.target.value)} inputProps={{maxLength:500}} helperText="Required for audit history."/>
   <Stack direction="row" gap={1} flexWrap="wrap">
    <Button startIcon={<RefreshOutlined/>} disabled={busy} onClick={reload}>Reload</Button>
    <Button disabled={busy||!dirty} onClick={()=>{setForm(doc.settings);setChangeNote('');setError('');}}>Discard changes</Button>
    <Button variant="contained" startIcon={<SaveOutlined/>} disabled={busy||!dirty} onClick={review}>Review & save</Button>
   </Stack>
  </Stack></CardContent></Card>
  <Dialog open={confirm} onClose={()=>!busy&&setConfirm(false)} fullWidth maxWidth="sm">
   <DialogTitle>Apply {count} configuration changes?</DialogTitle>
   <DialogContent dividers><Stack gap={1.25}><Alert severity="warning">Changes affect subsequent live requests. Existing balances, issued media grants and in-flight requests retain their previous behavior where documented.</Alert>
   {Object.keys(doc.settings).flatMap(group=>Object.keys(doc.settings[group]).filter(key=>String(doc.settings[group][key])!==String(form[group][key])).map(key=><Box key={group+'.'+key}><Typography variant="caption" color="text.secondary">{group}.{key}</Typography><Typography variant="body2" sx={{overflowWrap:'anywhere'}}>{String(doc.settings[group][key])||'Default / empty'} → {String(form[group][key])||'Default / empty'}</Typography><Divider sx={{mt:.75}}/></Box>))}
   <Typography variant="body2">{changeNote}</Typography></Stack></DialogContent>
   <DialogActions><Button disabled={busy} onClick={()=>setConfirm(false)}>Cancel</Button><Button variant="contained" disabled={busy} onClick={apply}>{busy?'Saving…':'Apply configuration'}</Button></DialogActions>
  </Dialog>
 </Stack>;
}
