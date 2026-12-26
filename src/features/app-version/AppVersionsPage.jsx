import {useState} from 'react';
import {Alert,Box,Button,Card,CardContent,Chip,FormControlLabel,Stack,Switch,Tab,Tabs,TextField,Typography} from '@mui/material';
import PageHeader from '../../components/common/PageHeader';
import QueryState from '../../components/common/QueryState';
import {errorText} from '../../api/baseApi';
import {useGetAppVersionsQuery,useUpdateAppVersionMutation,useUpdatePlatformVersionMutation} from './appVersionApi';
import {makeDraft,changedSections,makePatch} from './versionFields';
import PlatformVersionForm from './PlatformVersionForm';
import VersionHistory from './VersionHistory';
import VersionCheck from './VersionCheck';
function VersionEditor({config,serverConfig,onSaved,onReload}){
 const [snapshot,setSnapshot]=useState(config),[original,setOriginal]=useState(()=>makeDraft(config)),[draft,setDraft]=useState(()=>makeDraft(config)),[tab,setTab]=useState('android'),[notice,setNotice]=useState(null);
 const [updateApp,a]=useUpdateAppVersionMutation(),[updatePlatform,p]=useUpdatePlatformVersionMutation();
 const busy=a.isLoading||p.isLoading;
 const changes=changedSections(original,draft),dirty=changes.global||changes.platforms.length>0;
 const stale=serverConfig.revision>snapshot.revision;
 function apply(row){setSnapshot(row);setOriginal(makeDraft(row));setDraft(makeDraft(row));}
 async function save(){
  setNotice(null);
  try{
   const {changes,body}=makePatch(snapshot,original,draft);
   if(!changes.global&&!changes.platforms.length)return;
   if(!window.confirm('Save this live app version policy? It can force mobile users to update or enter maintenance mode.'))return;
   let next;
   if(!changes.global&&changes.platforms.length===1){
    const platform=changes.platforms[0],result=await updatePlatform({appType:body.appType,revision:body.revision,platform,...body.platforms[platform]}).unwrap();
    const {appType,platform:ignored,revision,...cfg}=result;
    next={...snapshot,revision,platforms:{...snapshot.platforms,[platform]:cfg}};
   }else next=await updateApp(body).unwrap();
   apply(next);setNotice({severity:'success',text:'Version policy saved. Revision '+next.revision+'.'});onSaved();
  }catch(error){setNotice({severity:'error',text:errorText(error)});}
 }
 async function reload(){
  if(dirty&&!window.confirm('Discard unsaved edits and load the current version policy?'))return;
  setNotice(null);
  try{const next=await onReload();if(!next)throw Error('No version policy returned.');apply(next);}catch(error){setNotice({severity:'error',text:errorText(error)});}
 }
 return <Stack gap={2}>
  <Stack direction="row" flexWrap="wrap" alignItems="center" gap={1}><Chip label={'USER · Revision '+snapshot.revision} variant="outlined"/><Chip color={snapshot.maintenanceMode?'warning':'success'} label={snapshot.maintenanceMode?'Maintenance enabled':'Maintenance disabled'} variant="outlined"/>{dirty&&<Chip size="small" label="Unsaved changes" color="warning"/>}</Stack>
  {stale&&<Alert severity="warning">A newer policy revision is available. Reload before saving to avoid overwriting another admin’s changes.</Alert>}
  {notice&&<Alert severity={notice.severity} onClose={()=>setNotice(null)}>{notice.text}</Alert>}
  <Tabs value={tab} onChange={(_,v)=>setTab(v)} variant="scrollable" scrollButtons="auto"><Tab label="Android" value="android"/><Tab label="iOS" value="ios"/><Tab label="Maintenance & messages" value="global"/></Tabs>
  {tab==='global'?<Card><CardContent><Stack gap={2}>
    <Typography variant="h6">App-wide settings</Typography>
    <FormControlLabel label={draft.maintenanceMode?'Maintenance mode ON':'Maintenance mode OFF'} control={<Switch checked={draft.maintenanceMode} disabled={busy} onChange={e=>setDraft(old=>({...old,maintenanceMode:e.target.checked}))}/>}/>
    <Alert severity={draft.maintenanceMode?'warning':'info'}>Maintenance takes priority over update messages. The mobile application must implement the returned maintenance policy; this does not shut down backend APIs.</Alert>
    {[['forceUpdate','Forced update message'],['askToUpdate','Optional update message'],['maintenance','Maintenance message']].map(([k,label])=><TextField key={k} fullWidth multiline minRows={2} label={label} value={draft.messages[k]} disabled={busy} inputProps={{maxLength:300}} onChange={e=>setDraft(old=>({...old,messages:{...old.messages,[k]:e.target.value}}))}/>)}
   </Stack></CardContent></Card>:<PlatformVersionForm platform={tab} config={snapshot.platforms[tab]} draft={draft.platforms[tab]} disabled={busy} onChange={(key,value)=>setDraft(old=>({...old,platforms:{...old.platforms,[tab]:{...old.platforms[tab],[key]:value}}}))}/>}
  <Stack direction="row" justifyContent="flex-end" gap={1} flexWrap="wrap"><Button disabled={busy} onClick={reload}>Reload saved policy</Button><Button variant="contained" disabled={busy||!dirty||stale} onClick={save}>{busy?'Saving…':'Save all changes'}</Button></Stack>
 </Stack>;
}
export default function AppVersionsPage(){
 const q=useGetAppVersionsQuery();
 const config=q.data?.find(row=>row.appType==='USER');
 return <><PageHeader title="App Versions" subtitle="Android and iOS release policies, updates, maintenance and version history."/><QueryState query={q}/>
  {q.data&&!config&&<Alert severity="error">No USER policy exists. Restart the updated backend to initialize it.</Alert>}
  {config&&<Box sx={{display:'grid',gridTemplateColumns:{xs:'minmax(0,1fr)',xl:'minmax(0,7fr) minmax(0,5fr)'},gap:2,alignItems:'start'}}><VersionEditor config={config} serverConfig={config} onSaved={()=>q.refetch()} onReload={async()=>{const rows=await q.refetch().unwrap();return rows.find(row=>row.appType==='USER');}}/><Stack gap={2}><VersionCheck/><VersionHistory/></Stack></Box>}
 </>;
}
