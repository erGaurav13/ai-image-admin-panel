import {useState} from 'react';
import {Alert,Box,Button,Card,CardContent,Checkbox,Chip,Divider,FormControlLabel,LinearProgress,Stack,TextField,Typography} from '@mui/material';
import {errorText} from '../../api/baseApi';
import {useGetRewardAuthorizationQuery,useSaveRewardAuthorizationMutation} from './adsApi';
import {approvalPayload,changedApprovals,toggleApproval} from './rewardAuthorizationFields';
function Editor({doc,onReload,onSaved}){
 const [ids,setIds]=useState(()=>[...doc.approvedAdUnitIds]),[note,setNote]=useState(''),[error,setError]=useState('');
 const [save,m]=useSaveRewardAuthorizationMutation(),dirty=changedApprovals(doc.approvedAdUnitIds,ids);
 const all=[...new Set([...doc.configuredAdUnitIds,...doc.approvedAdUnitIds])];
 async function submit(e){
  e.preventDefault();if(m.isLoading)return;setError('');
  try{
   const body=approvalPayload(doc,ids,note);
   if(!window.confirm('Change which rewarded ad units can authorize Posiv credits? Existing issued intents remain valid.'))return;
   await save(body).unwrap();setNote('');onSaved();
  }catch(e){setError(errorText(e));}
 }
 return <Stack component="form" gap={2} onSubmit={submit}>
 <Stack direction="row" flexWrap="wrap" gap={1}><Chip size="small" label={doc.ssvReady?'SSV environment ready':'SSV environment disabled / incomplete'} color={doc.ssvReady?'success':'default'}/><Chip size="small" label={doc.adsActive?'AdMob placements active':'AdMob placements inactive'}/><Chip size="small" label={'Revision '+doc.revision}/></Stack>
 <Alert severity="info">Only explicitly approved rewarded AdMob IDs can authorize credits. Google SSV is mandatory; approvals do not enable the global reward policy. Configure Credits & Rewards separately and verify the callback with Google. Revoking approval blocks new intents, not already issued rewards.</Alert>
 {!all.length&&<Alert severity="warning">No valid unambiguous rewarded AdMob IDs configured. Save the rewardedAds list above first.</Alert>}
 {all.map(id=>{const configured=doc.configuredAdUnitIds.includes(id);return <Box key={id} sx={{p:1.5,border:1,borderColor:'divider',borderRadius:1}}>
 <Typography variant="body2" sx={{overflowWrap:'anywhere',fontFamily:'monospace'}}>{id}</Typography>
 <Stack direction={{xs:'column',sm:'row'}} gap={1} alignItems={{sm:'center'}}>
 <FormControlLabel label="Credit reward enabled" control={<Checkbox checked={ids.includes(id)} disabled={m.isLoading||!configured&&!ids.includes(id)} onChange={(_,checked)=>setIds(old=>toggleApproval(old,id,checked))}/>}/>
 <Chip size="small" label={configured?(doc.adsActive?'Active placement':'Placement configured / ads off'):'Not eligible — revoke'} color={!configured?'warning':'default'}/>
 <Chip size="small" label="SSV required"/>
 </Stack></Box>;})}
 <TextField label="Approval change note" value={note} onChange={e=>setNote(e.target.value)} inputProps={{maxLength:300}} multiline minRows={2} disabled={m.isLoading} required/>
 {error&&<Alert severity="error">{error}</Alert>}
 <Stack direction="row" gap={1} flexWrap="wrap"><Button type="submit" variant="contained" disabled={!dirty||!note.trim()||m.isLoading}>{m.isLoading?'Saving…':'Save reward approval'}</Button><Button disabled={m.isLoading} onClick={()=>{if(!dirty||window.confirm('Discard unsaved approval changes?'))onReload();}}>Reload approvals</Button></Stack>
 <Divider/><Typography variant="subtitle2">Approval audit history (latest 200 changes)</Typography>
 {!doc.history.length&&<Typography variant="body2" color="text.secondary">No approval changes recorded.</Typography>}
 {doc.history.slice().reverse().map(h=><Box key={h.revision} sx={{p:1.5,border:1,borderColor:'divider',borderRadius:1}}>
 <Typography variant="caption">Revision {h.revision} · {new Date(h.at).toLocaleString()} · {h.actor}</Typography>
 <Typography variant="body2" sx={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{h.changeNote}</Typography>
 <Typography variant="caption" component="div" sx={{overflowWrap:'anywhere'}}>Before: {(h.before||[]).join(', ')||'None'}</Typography>
 <Typography variant="caption" component="div" sx={{overflowWrap:'anywhere'}}>After: {(h.after||[]).join(', ')||'None'}</Typography></Box>)}
 </Stack>;
}
export default function RewardAuthorization(){
 const q=useGetRewardAuthorizationQuery(),[reload,setReload]=useState(0),[notice,setNotice]=useState('');
 const refresh=async()=>{try{await q.refetch().unwrap();setReload(n=>n+1);}catch{}};
 return <Card><CardContent><Stack gap={2}>
 <Typography variant="h6">Rewarded Ad — Credit Authorization</Typography>
 {notice&&<Alert severity="success" onClose={()=>setNotice('')}>{notice}</Alert>}
 {q.isFetching&&<LinearProgress/>}
 {q.isError&&<Alert severity="error" action={<Button onClick={refresh}>Retry</Button>}>{errorText(q.error)}. Pull the matching backend changes and save Ads Master before approving units.</Alert>}
 {q.currentData&&!q.isError&&<Editor key={q.currentData.revision+':'+reload} doc={q.currentData} onReload={refresh} onSaved={()=>{setNotice('Reward approvals saved.');refresh();}}/>}
 </Stack></CardContent></Card>;
}
