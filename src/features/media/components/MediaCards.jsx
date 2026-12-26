import {Alert,Box,Button,Card,Chip,Stack,Typography} from '@mui/material';
import MediaPreview from './MediaPreview';
import {MEDIA_CONTEXTS,formatBytes,readyCatalogMedia} from '../utils/mediaValidation';
const color=s=>s==='READY'?'success':s==='REJECTED'?'error':s==='PENDING'||s==='VERIFYING'?'warning':'default';
export default function MediaCards({rows,disabled,onSelect,onCopy,onConfirm}){
  if(!rows.length)return <Alert severity="info">No matching media.</Alert>;
  return <Box sx={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(min(100%, 220px),1fr))',gap:1.5,minWidth:0}}>
    {rows.map(row=>{
      const ready=readyCatalogMedia(row);
      return <Card key={row.mediaId} sx={{p:1.25,minWidth:0}}>
        <Stack gap={1}>
          <MediaPreview row={row} size="100%" square/>
          <Typography fontWeight={650} variant="body2">{MEDIA_CONTEXTS[row.context]||row.context}</Typography>
          <Stack direction="row" gap={.5} flexWrap="wrap" alignItems="center">
            <Chip size="small" label={row.status} color={color(row.status)} variant="outlined"/>
            <Typography variant="caption" color="text.secondary">{formatBytes(row.sizeBytes)}</Typography>
          </Stack>
          <Typography variant="caption" sx={{overflowWrap:'anywhere'}}>{row.mediaId}</Typography>
          <Typography variant="caption" color="text.secondary">{row.width&&row.height?row.width+' × '+row.height+' · ':''}{row.mimeType}</Typography>
          {row.createdAt&&<Typography variant="caption" color="text.secondary">{new Date(row.createdAt).toLocaleString()}</Typography>}
          {row.rejectionCode&&<Typography variant="caption" color="error" sx={{overflowWrap:'anywhere'}}>{row.rejectionCode}</Typography>}
          {onSelect?<Button type="button" variant="contained" fullWidth disabled={disabled||!ready} onClick={()=>onSelect(row)} sx={{minHeight:44}}>Use image</Button>:<>
            {ready&&<Stack direction="row" gap={.5} flexWrap="wrap">
              <Button type="button" disabled={disabled} onClick={()=>onCopy(row.url)}>Copy URL</Button>
              <Button href={row.url} target="_blank" rel="noopener noreferrer">Open</Button>
            </Stack>}
            {row.status==='PENDING'&&<Button type="button" variant="outlined" fullWidth disabled={disabled} onClick={()=>onConfirm(row)}>Confirm upload</Button>}
          </>}
        </Stack>
      </Card>;
    })}
  </Box>;
}
