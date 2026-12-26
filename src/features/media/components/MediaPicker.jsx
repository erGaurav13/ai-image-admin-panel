import {useState} from 'react';
import {Alert,Button,Dialog,DialogActions,DialogContent,DialogTitle,LinearProgress,Stack,TextField,Typography,useMediaQuery} from '@mui/material';
import {useTheme} from '@mui/material/styles';
import {useListMediaQuery} from '../api/mediaApi';
import {normalizeMediaSearch,MEDIA_CONTEXTS,readyCatalogMedia} from '../utils/mediaValidation';
import MediaCards from './MediaCards';
import {errorText} from '../../../api/baseApi';
const limit=12;
export default function MediaPicker({open,context,onClose,onSelect}){
  const [page,setPage]=useState(1),[draft,setDraft]=useState(''),[search,setSearch]=useState(''),[error,setError]=useState('');
  const theme=useTheme(),small=useMediaQuery(theme.breakpoints.down('sm'));
  const q=useListMediaQuery({page,limit,context,status:'READY',search},{skip:!open,refetchOnMountOrArgChange:true});
  function find(){try{setSearch(normalizeMediaSearch(draft));setPage(1);setError('');}catch(e){setError(e.message);}}
  const data=q.currentData;
  return <Dialog open={open} onClose={onClose} fullScreen={small} fullWidth maxWidth="md" scroll="paper" aria-labelledby="catalog-media-picker-title">
    <DialogTitle id="catalog-media-picker-title">Select {MEDIA_CONTEXTS[context]?.toLowerCase()||'media'}</DialogTitle>
    <DialogContent dividers sx={{minWidth:0,p:{xs:1.5,sm:2}}}><Stack gap={2} sx={{minWidth:0}}>
      <Stack direction={{xs:'column',sm:'row'}} gap={1}>
        <TextField fullWidth size="small" label="Media ID or prefix" value={draft} onChange={e=>setDraft(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();find();}}}/>
        <Button type="button" variant="outlined" onClick={find}>Search</Button>
        <Button type="button" onClick={()=>{setDraft('');setSearch('');setPage(1);setError('');}}>Clear</Button>
      </Stack>
      {error&&<Alert severity="error">{error}</Alert>}
      {q.isError&&<Alert severity="error" action={<Button type="button" onClick={()=>q.refetch()}>Retry</Button>}>{errorText(q.error)}</Alert>}
      {q.isFetching&&<LinearProgress/>}
      {data&&!q.isError&&<><MediaCards rows={data.rows||[]} disabled={q.isFetching} onSelect={row=>{if(readyCatalogMedia(row,context))onSelect(row);}}/>
        <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
          <Button type="button" disabled={page===1||q.isFetching} onClick={()=>setPage(p=>p-1)}>Previous</Button>
          <Typography variant="caption">Page {page} · {data.count} matching</Typography>
          <Button type="button" disabled={page*limit>=data.count||q.isFetching} onClick={()=>setPage(p=>p+1)}>Next</Button>
        </Stack></>}
    </Stack></DialogContent>
    <DialogActions><Button type="button" onClick={onClose}>Close</Button></DialogActions>
  </Dialog>;
}
