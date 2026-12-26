import {useState} from 'react';
import {Alert,Box,Button,Card,CardContent,Chip,LinearProgress,Snackbar,Stack,Typography} from '@mui/material';
import {PolicyOutlined,RefreshOutlined} from '@mui/icons-material';
import PageHeader from '../../../components/common/PageHeader';
import {errorText} from '../../../api/baseApi';
import {useListLegalQuery,useGetLegalQuery} from '../api/legalApi';
import LegalEditor from '../components/LegalEditor';

export default function LegalPage(){
  const [selected,setSelected]=useState('privacy-policy'),[locked,setLocked]=useState(false),[working,setWorking]=useState(false),[notice,setNotice]=useState(null);
  const list=useListLegalQuery(undefined,{refetchOnMountOrArgChange:true});
  const detail=useGetLegalQuery(selected,{refetchOnMountOrArgChange:true});
  const docs=list.currentData||[];
  function select(slug){
    if(slug===selected||working)return;
    if(locked&&!window.confirm('Leave this document? Unsaved edits may be lost.'))return;
    setLocked(false);setSelected(slug);
  }
  return <>
    <PageHeader title="Legal & Privacy" subtitle="Edit, review and publish public app policies. Drafts never change the live document."
      action={<Button startIcon={<RefreshOutlined/>} variant="outlined" disabled={list.isFetching} onClick={()=>list.refetch()}>Refresh document list</Button>}/>
    <Stack gap={2}>
      <Alert severity="info">Review operator details, actual data processing, retention and legal requirements before publishing. Account deletion is managed separately under Management → Privacy & Data Requests and requires activation and verification. Payment/refund processing remains separate; publishing a policy does not perform deletion.</Alert>
      <Stack direction="row" gap={1} flexWrap="wrap"><Button href="/privacy" variant="outlined">Privacy & data requests</Button><Button href="/delete-account" target="_blank" rel="noopener noreferrer">Public deletion instructions</Button></Stack>
      {list.isError&&<Alert severity="error" action={<Button onClick={()=>list.refetch()}>Retry</Button>}>{errorText(list.error)}</Alert>}
      {list.isFetching&&<LinearProgress/>}
      {docs.length>0&&<Box sx={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%, 190px),1fr))',gap:1.25}}>
        {docs.map(doc=><Card key={doc.slug} sx={{borderColor:doc.slug===selected?'primary.main':'divider',minWidth:0}}>
          <Button fullWidth type="button" onClick={()=>select(doc.slug)} disabled={working} aria-pressed={doc.slug===selected} sx={{p:0,textAlign:'left',justifyContent:'flex-start',color:'text.primary',height:'100%',alignItems:'stretch'}}>
            <CardContent sx={{width:'100%',minWidth:0}}><Stack gap={.75}>
              <PolicyOutlined color={doc.slug===selected?'primary':'disabled'}/>
              <Typography fontWeight={650} variant="body2" sx={{overflowWrap:'anywhere'}}>{doc.title}</Typography>
              <Stack direction="row" gap={.5} flexWrap="wrap">
                <Chip size="small" color={doc.publishedVersion?'success':'default'} variant="outlined" label={doc.publishedVersion?'Live v'+doc.publishedVersion:'Unpublished'}/>
                {doc.hasDraft&&<Chip size="small" label="Draft" variant="outlined"/>}
              </Stack>
            </Stack></CardContent>
          </Button>
        </Card>)}
      </Box>}
      {detail.isFetching&&!detail.currentData&&<LinearProgress/>}
      {detail.isError&&!detail.currentData&&<Alert severity="error" action={<Button onClick={()=>detail.refetch()}>Retry</Button>}>{errorText(detail.error)}</Alert>}
      {detail.currentData&&<LegalEditor key={selected} initial={detail.currentData} query={detail} onLock={(dirty,busy=false)=>{setLocked(dirty);setWorking(busy);}} onNotice={(severity,text)=>setNotice({severity,text})}/>}
    </Stack>
    <Snackbar open={!!notice} autoHideDuration={5000} onClose={()=>setNotice(null)}>{notice&&<Alert severity={notice.severity} onClose={()=>setNotice(null)}>{notice.text}</Alert>}</Snackbar>
  </>;
}
