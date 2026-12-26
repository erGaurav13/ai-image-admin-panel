import {useState} from 'react';
import {Alert,Button,Dialog,DialogActions,DialogContent,DialogTitle,LinearProgress,Stack,TextField,Typography} from '@mui/material';
import {useListMediaQuery} from '../api/mediaApi';
import {normalizeMediaSearch,MEDIA_CONTEXTS,readyCatalogMedia} from '../utils/mediaValidation';
import MediaTable from './MediaTable';
import {errorText} from '../../../api/baseApi';
const limit=12;
export default function MediaPicker({open,context,onClose,onSelect}){
  const [page,setPage]=useState(1),[draft,setDraft]=useState(''),[search,setSearch]=useState(''),[error,setError]=useState('');
  const q=useListMediaQuery({page,limit,context,status:'READY',search},{skip:!open});
  function find(){try{setSearch(normalizeMediaSearch(draft));setPage(1);setError('');}catch(e){setError(e.message);}}
  const data=q.currentData;
  return <Dialog open={open} onClose={onClose} fullWidth maxWidth="lg">
    <DialogTitle>Select {MEDIA_CONTEXTS[context]?.toLowerCase()||'media'}</DialogTitle>
    <DialogContent><Stack gap={2} pt={1}>
      <Stack direction="row" gap={1}><TextField fullWidth size="small" label="Media ID or prefix" value={draft} onChange={e=>setDraft(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();find();}}}/><Button onClick={find}>Search</Button></Stack>
      {error&&<Alert severity="error">{error}</Alert>}
      {q.isError&&<Alert severity="error" action={<Button onClick={()=>q.refetch()}>Retry</Button>}>{errorText(q.error)}</Alert>}
      {q.isFetching&&<LinearProgress/>}
      {data&&!q.isError&&<><MediaTable rows={data.rows||[]} disabled={q.isFetching} onSelect={row=>{if(readyCatalogMedia(row,context))onSelect(row);}}/>
        <Stack direction="row" alignItems="center" gap={1}><Button disabled={page===1||q.isFetching} onClick={()=>setPage(p=>p-1)}>Previous</Button><Typography variant="caption">Page {page} · {data.count} matching</Typography><Button disabled={page*limit>=data.count||q.isFetching} onClick={()=>setPage(p=>p+1)}>Next</Button></Stack></>}
    </Stack></DialogContent><DialogActions><Button onClick={onClose}>Close</Button></DialogActions>
  </Dialog>;
}
