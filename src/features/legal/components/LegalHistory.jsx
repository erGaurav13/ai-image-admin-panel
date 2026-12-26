import {useState} from 'react';
import {Alert,Box,Button,Dialog,DialogActions,DialogContent,DialogTitle,Divider,LinearProgress,Stack,Typography,useMediaQuery} from '@mui/material';
import {useTheme} from '@mui/material/styles';
import {useGetLegalVersionQuery} from '../api/legalApi';
import {errorText} from '../../../api/baseApi';
import LegalPreview from './LegalPreview';
export default function LegalHistory({document,onUse,disabled}){
  const [version,setVersion]=useState(null);
  const small=useMediaQuery(useTheme().breakpoints.down('sm'));
  const q=useGetLegalVersionQuery({slug:document.slug,version},{skip:version===null});
  return <Stack gap={1.5}>
    <Typography variant="h6">Published history</Typography>
    {!document.versions.length&&<Typography color="text.secondary" variant="body2">No published versions yet.</Typography>}
    {document.versions.map(v=><Box key={v.version} sx={{p:1.25,border:1,borderColor:'divider',borderRadius:2}}>
      <Stack direction="row" gap={1} flexWrap="wrap" alignItems="center">
        <Box flex={1} minWidth={0}>
          <Typography fontWeight={650}>Version {v.version}{v.version===document.publishedVersion?' · Current':''}</Typography>
          <Typography variant="caption" color="text.secondary" display="block">{v.publishedAt?new Date(v.publishedAt).toLocaleString():'—'} · {v.publishedBy||'workspace'}</Typography>
          {v.changeNote&&<Typography variant="body2" sx={{overflowWrap:'anywhere'}}>{v.changeNote}</Typography>}
        </Box>
        <Button type="button" disabled={disabled} onClick={()=>setVersion(v.version)}>View</Button>
      </Stack>
    </Box>)}
    {document.updatedAt&&<><Divider/><Typography variant="caption" color="text.secondary">Last saved or published: {new Date(document.updatedAt).toLocaleString()}. Individual admin identity will be available after RBAC.</Typography></>}
    <Dialog open={version!==null} onClose={()=>setVersion(null)} fullScreen={small} fullWidth maxWidth="md" scroll="paper">
      <DialogTitle>Published version {version}</DialogTitle>
      <DialogContent dividers>
        {q.isFetching&&<LinearProgress/>}
        {q.isError&&<Alert severity="error" action={<Button onClick={()=>q.refetch()}>Retry</Button>}>{errorText(q.error)}</Alert>}
        {q.currentData&&!q.isError&&<LegalPreview document={q.currentData} caption="Immutable published version"/>}
      </DialogContent>
      <DialogActions sx={{flexWrap:'wrap'}}>
        <Button onClick={()=>setVersion(null)}>Close</Button>
        <Button variant="outlined" disabled={!q.currentData||q.isFetching||disabled} onClick={()=>{if(onUse(q.currentData))setVersion(null);}}>Use as new draft</Button>
      </DialogActions>
    </Dialog>
  </Stack>;
}
