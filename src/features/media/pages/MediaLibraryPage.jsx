import {useState} from 'react';
import {Alert,Box,Button,Card,CardContent,LinearProgress,MenuItem,Stack,TextField,Typography} from '@mui/material';
import PageHeader from '../../../components/common/PageHeader';
import {errorText} from '../../../api/baseApi';
import {useListMediaQuery,useConfirmMediaMutation} from '../api/mediaApi';
import MediaUploader from '../components/MediaUploader';
import MediaTable from '../components/MediaTable';
import {MEDIA_CONTEXTS,MEDIA_STATUSES,normalizeMediaSearch,readyCatalogMedia} from '../utils/mediaValidation';
const limit=20;
export default function MediaLibraryPage(){
  const [page,setPage]=useState(1),[context,setContext]=useState(''),[status,setStatus]=useState(''),[draft,setDraft]=useState(''),[search,setSearch]=useState('');
  const [uploadContext,setUploadContext]=useState('STYLE_THUMBNAIL'),[uploadBusy,setUploadBusy]=useState(false),[notice,setNotice]=useState(null);
  const q=useListMediaQuery({page,limit,context,status,search});
  const [confirm,c]=useConfirmMediaMutation();
  const busy=uploadBusy||c.isLoading;
  const data=q.currentData,summary=data?.summary;
  function find(){try{setSearch(normalizeMediaSearch(draft));setPage(1);setNotice(null);}catch(e){setNotice({severity:'error',text:e.message});}}
  async function copy(url){try{await navigator.clipboard.writeText(url);setNotice({severity:'success',text:'Public URL copied.'});}catch{setNotice({severity:'error',text:'Clipboard unavailable. Open the image and copy its URL.'});}}
  async function confirmPending(row){
    if(busy)return;
    setNotice(null);
    try{
      const result=await confirm(row.mediaId).unwrap();
      if(!readyCatalogMedia(result,row.context))throw Error('Media is not READY. Refresh to check its status.');
      setNotice({severity:'success',text:'Image verified and ready.'});
    }catch(e){setNotice({severity:'error',text:errorText(e)});}
  }
  return <>
    <PageHeader title="Media Management" subtitle="Verified public catalog assets · Cloudflare R2 · private user images are excluded." action={<Button variant="outlined" disabled={q.isFetching||busy} onClick={()=>q.refetch()}>Refresh</Button>}/>
    <Stack gap={2}>
      <Box sx={{display:'grid',gridTemplateColumns:{xs:'repeat(2,minmax(0,1fr))',md:'repeat(4,minmax(0,1fr))'},gap:1.5}}>
        {[
          ['Total catalog media',summary?.total],['Ready',summary?.READY],['Pending / verifying',summary?summary.PENDING+summary.VERIFYING:undefined],['Rejected / expired',summary?summary.REJECTED+summary.EXPIRED:undefined]
        ].map(([label,value])=><Card key={label}><CardContent><Typography variant="caption" color="text.secondary">{label}</Typography><Typography variant="h5">{value??'—'}</Typography></CardContent></Card>)}
      </Box>
      <Card><CardContent><Stack gap={1.5}>
        <Typography variant="h6">Upload catalog image</Typography>
        <Typography variant="body2" color="text.secondary">JPEG, PNG or WebP up to 5 MiB. Images are verified before publishing to the public catalog bucket.</Typography>
        <Stack direction={{xs:'column',md:'row'}} gap={1.5} alignItems={{md:'flex-start'}}>
          <TextField select label="Upload context" value={uploadContext} disabled={busy} onChange={e=>setUploadContext(e.target.value)} sx={{width:{xs:'100%',md:240},minWidth:0,flexShrink:0}}>
            {Object.entries(MEDIA_CONTEXTS).map(([key,label])=><MenuItem key={key} value={key}>{label}</MenuItem>)}
          </TextField>
          <Box sx={{flex:1,minWidth:0,width:'100%'}}><MediaUploader key={uploadContext} context={uploadContext} disabled={busy} onBusy={setUploadBusy} onUploaded={()=>{setPage(1);setContext('');setStatus('');setSearch('');setDraft('');setNotice({severity:'success',text:'Image uploaded and verified. Ready to use in the catalog.'});}}/></Box>
        </Stack>
      </Stack></CardContent></Card>
      {notice&&<Alert severity={notice.severity} onClose={()=>setNotice(null)}>{notice.text}</Alert>}
      <Card><CardContent><Stack gap={2}>
        <Typography variant="h6">Media library</Typography>
        <Stack direction={{xs:'column',lg:'row'}} gap={1}>
          <TextField select label="Context" value={context} onChange={e=>{setContext(e.target.value);setPage(1);}} sx={{width:{xs:'100%',lg:185},minWidth:0,flexShrink:0}}>
            <MenuItem value="">All contexts</MenuItem>{Object.entries(MEDIA_CONTEXTS).map(([key,label])=><MenuItem key={key} value={key}>{label}</MenuItem>)}
          </TextField>
          <TextField select label="Status" value={status} onChange={e=>{setStatus(e.target.value);setPage(1);}} sx={{width:{xs:'100%',lg:145},minWidth:0,flexShrink:0}}>
            <MenuItem value="">All statuses</MenuItem>{MEDIA_STATUSES.map(s=><MenuItem key={s} value={s}>{s}</MenuItem>)}
          </TextField>
          <TextField fullWidth label="Media ID or prefix" value={draft} onChange={e=>setDraft(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();find();}}}/>
          <Button type="button" onClick={find}>Search</Button><Button type="button" onClick={()=>{setContext('');setStatus('');setDraft('');setSearch('');setPage(1);setNotice(null);}}>Clear</Button>
        </Stack>
        {q.isError&&<Alert severity="error" action={<Button type="button" onClick={()=>q.refetch()}>Retry</Button>}>{errorText(q.error)}</Alert>}
        {(q.isFetching||c.isLoading)&&<LinearProgress/>}
        {data&&!q.isError&&<><MediaTable rows={data.rows||[]} disabled={busy||q.isFetching} onCopy={copy} onConfirm={confirmPending}/>
          <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap"><Button type="button" disabled={page<=1||q.isFetching} onClick={()=>setPage(p=>p-1)}>Previous</Button><Typography variant="body2">Page {page} · {data.count} matching records</Typography><Button disabled={page*limit>=data.count||q.isFetching} onClick={()=>setPage(p=>p+1)}>Next</Button></Stack></>}
        <Typography variant="caption" color="text.secondary">Summary counts include all registered admin media. Existing external thumbnails are not imported. Deletion is disabled to protect catalog references.</Typography>
      </Stack></CardContent></Card>
    </Stack>
  </>;
}
