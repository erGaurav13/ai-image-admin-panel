import {useState} from 'react';
import {Alert,Button,LinearProgress,Snackbar,Stack} from '@mui/material';
import PageHeader from '../../../components/common/PageHeader';
import {errorText} from '../../../api/baseApi';
import {useGetAppConfigQuery} from '../api/appConfigApi';
import ConfigEditor from '../components/ConfigEditor';
export default function AppConfigPage(){
 const q=useGetAppConfigQuery(undefined,{refetchOnMountOrArgChange:true}),[notice,setNotice]=useState(null);
 return <>
  <PageHeader title="Application Configuration" subtitle="Manage backend-enforced business settings and mobile-safe app configuration."/>
  <Stack gap={2}>
   <Alert severity="info">Settings are saved as a single revision. App versions, ads, legal documents, categories and creative presets remain in their existing modules.</Alert>
   {q.isFetching&&!q.currentData&&<LinearProgress/>}
   {q.isError&&!q.currentData&&<Alert severity="error" action={<Button onClick={()=>q.refetch()}>Retry</Button>}>{errorText(q.error)}</Alert>}
   {q.currentData&&<ConfigEditor initial={q.currentData} query={q} onNotice={(severity,text)=>setNotice({severity,text})}/>}
  </Stack>
  <Snackbar open={!!notice} autoHideDuration={5000} onClose={()=>setNotice(null)}>{notice&&<Alert severity={notice.severity} onClose={()=>setNotice(null)}>{notice.text}</Alert>}</Snackbar>
 </>;
}
