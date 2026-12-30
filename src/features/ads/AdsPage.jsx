import {useEffect,useState} from 'react';
import {Alert,Button,Card,CardContent,Stack,TextField} from '@mui/material';
import {useGetAdsQuery,useSaveAdsMutation} from './adsApi';
import PageHeader from '../../components/common/PageHeader';
import QueryState from '../../components/common/QueryState';
import {errorText} from '../../api/baseApi';
import RewardAuthorization from './RewardAuthorization';
const keys=['admob','ironsource','coolDown','currentVersion','nativeAds','bannerAds','interstitialAds','rewardedAds','adsEnabled','tabIndex','errorFlag'];
const defaults={admob:1,ironsource:1,coolDown:0,adsEnabled:false,nativeAds:[],bannerAds:[],interstitialAds:[],rewardedAds:[]};
export default function AdsPage(){
 const q=useGetAdsQuery(),[save,m]=useSaveAdsMutation(),[text,setText]=useState(''),[notice,setNotice]=useState(null);
 useEffect(()=>{if(q.isSuccess){const row=q.data||defaults;setText(JSON.stringify(Object.fromEntries(keys.filter(k=>row[k]!=null).map(k=>[k,row[k]])),null,2));}},[q.data,q.isSuccess]);
 async function submit(e){
  e.preventDefault();try{const body=JSON.parse(text);if(!window.confirm('Update actual app ad configuration?'))return;await save(body).unwrap();setNotice({severity:'success',text:'Ads saved.'});}
  catch(e){setNotice({severity:'error',text:errorText(e)});}
 }
 return <><PageHeader title="Ad configuration" subtitle="Manage placements and authorize verified rewarded ad credits."/><QueryState query={q}/>
 <Stack gap={2}>{q.isSuccess&&<Card><CardContent><Stack component="form" gap={2} onSubmit={submit}>
 {notice&&<Alert severity={notice.severity}>{notice.text}</Alert>}
 <Alert severity="info">Save the full rewarded ad unit IDs in rewardedAds, then approve credit-granting units below. Revoke approval before removing an approved placement.</Alert>
 <TextField multiline minRows={12} label="Ad configuration JSON" value={text} onChange={e=>setText(e.target.value)} disabled={m.isLoading}/>
 <Button variant="contained" type="submit" disabled={m.isLoading}>Save placements</Button>
 </Stack></CardContent></Card>}
 {q.isSuccess&&<RewardAuthorization/>}</Stack></>;
}
