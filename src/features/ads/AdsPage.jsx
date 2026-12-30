import {useState} from 'react';
import {Alert,Box,Button,Card,CardContent,Divider,FormControlLabel,IconButton,Stack,Switch,TextField,Typography} from '@mui/material';
import {Add,DeleteOutline,SaveOutlined} from '@mui/icons-material';
import {useGetAdsQuery,useSaveAdsMutation} from './adsApi';
import PageHeader from '../../components/common/PageHeader';
import QueryState from '../../components/common/QueryState';
import {errorText} from '../../api/baseApi';
import RewardAuthorization from './RewardAuthorization';
import {placementForm,placementPayload,placementKeys} from './placementFields';
const labels={rewardedAds:'Rewarded ads',interstitialAds:'Interstitial ads',bannerAds:'Banner ads',nativeAds:'Native ads'};
function PlacementEditor({row}){
 const [form,setForm]=useState(()=>placementForm(row)),[notice,setNotice]=useState(null),[save,m]=useSaveAdsMutation();
 const set=(k,v)=>setForm(f=>({...f,[k]:v}));
 const edit=(k,i,value)=>setForm(f=>({...f,[k]:f[k].map((v,n)=>n===i?value:v)}));
 async function submit(e){e.preventDefault();if(m.isLoading)return;try{const body=placementPayload(form);if(!window.confirm('Update actual app ad configuration?'))return;await save(body).unwrap();setNotice({severity:'success',text:'Placements saved.'});}catch(e){setNotice({severity:'error',text:errorText(e)});}}
 return <Card><CardContent><Stack component="form" gap={2.5} onSubmit={submit}>
 <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={1}><Box><Typography variant="overline" color="text.secondary">AdMob inventory</Typography><Typography variant="h6">Placement IDs</Typography></Box><FormControlLabel label="Ads enabled" control={<Switch checked={form.adsEnabled===true} disabled={m.isLoading} onChange={(_,v)=>set('adsEnabled',v)}/>}/></Stack>
 {notice&&<Alert severity={notice.severity}>{notice.text}</Alert>}
 <Alert severity="info">Use full ad unit IDs. Revoke credit authorization below before removing an approved rewarded placement.</Alert>
 {['rewardedAds','interstitialAds','bannerAds','nativeAds'].map(k=><Stack key={k} gap={1}><Stack direction="row" alignItems="center" justifyContent="space-between"><Typography variant="subtitle2">{labels[k]}</Typography><Button size="small" startIcon={<Add/>} disabled={m.isLoading} onClick={()=>set(k,[...form[k],''])}>Add ID</Button></Stack>{!form[k].length&&<Typography variant="caption" color="text.secondary">No placements configured.</Typography>}{form[k].map((v,i)=><Stack key={i} direction="row" gap={.75} alignItems="center"><TextField label={labels[k]+' '+(i+1)} value={v} onChange={e=>edit(k,i,e.target.value)} disabled={m.isLoading} inputProps={{maxLength:300}}/><IconButton aria-label={'Remove '+labels[k]+' '+(i+1)} disabled={m.isLoading} onClick={()=>set(k,form[k].filter((_,n)=>n!==i))}><DeleteOutline fontSize="small"/></IconButton></Stack>)}</Stack>)}
 <Divider/><Typography variant="overline" color="text.secondary">Network settings</Typography>
 <Box sx={{display:'grid',gridTemplateColumns:{xs:'1fr',sm:'repeat(2,minmax(0,1fr))'},gap:2}}>{[['admob','AdMob flag'],['ironsource','ironSource flag'],['coolDown','Cooldown (sec)']].map(([k,label])=><TextField key={k} type="number" label={label} value={form[k]} disabled={m.isLoading} onChange={e=>set(k,e.target.value)} inputProps={{min:0,step:1}}/>)}<TextField label="Current version" value={form.currentVersion??''} disabled={m.isLoading} onChange={e=>set('currentVersion',e.target.value)}/></Box>
 <Typography variant="caption" color="text.secondary">Existing tabIndex and errorFlag settings are preserved when saving.</Typography>
 <Button type="submit" variant="contained" startIcon={<SaveOutlined/>} disabled={m.isLoading}>{m.isLoading?'Saving…':'Save placements'}</Button>
 </Stack></CardContent></Card>;
}
export default function AdsPage(){
 const q=useGetAdsQuery();
 let key=null,parseError='';if(q.isSuccess){try{key=JSON.stringify(placementForm(q.data));}catch(e){parseError=errorText(e);}}
 return <><PageHeader title="Ad Configuration (Ads Master)" subtitle="Ad placements, interstitial cooldown and server-side verified credit authorization."/><QueryState query={q}/>{parseError&&<Alert severity="error">{parseError}</Alert>}
 {q.isSuccess&&<Box sx={{display:'grid',gridTemplateColumns:{xs:'1fr',xl:'minmax(0,1fr) minmax(0,1fr)'},alignItems:'start',gap:2}}>{key!==null&&<PlacementEditor key={key} row={q.data}/>}<RewardAuthorization/></Box>}</>;
}
