import {Button,Chip,Dialog,DialogActions,DialogContent,DialogTitle,Stack,Typography,Box,useMediaQuery} from '@mui/material';
import {useTheme} from '@mui/material/styles';
import {ContentCopyOutlined,EditOutlined} from '@mui/icons-material';
import {promptText} from '../promptLibraryFields';
import PromptImage from './PromptImage';

export default function PromptPreview({row,kind,onClose,onCopy,onEdit}){
  const small=useMediaQuery(useTheme().breakpoints.down('sm'));
  const text=promptText(row,kind);
  return <Dialog open fullScreen={small} fullWidth maxWidth="md" onClose={onClose} scroll="paper" aria-labelledby="prompt-preview-title">
    <DialogTitle id="prompt-preview-title" sx={{overflowWrap:'anywhere'}}>{row.name||'Untitled'}</DialogTitle>
    <DialogContent dividers>
      <Box sx={{display:'grid',gridTemplateColumns:{xs:'minmax(0,1fr)',md:'minmax(180px,1fr) minmax(0,2fr)'},gap:2}}>
        <Stack gap={1.25} minWidth={0}>
          <PromptImage row={row} large/>
          <Stack direction="row" gap={.5} flexWrap="wrap"><Chip label={row.category||'Uncategorized'} size="small"/><Chip label={Number(row.is_pro)===1?'PRO':'Free'} size="small" variant="outlined"/></Stack>
          {['lighting','camera','mood','qualityTier','theme','faceFocus'].filter(key=>row[key]).map(key=><Box key={key}><Typography variant="caption" color="text.secondary">{key}</Typography><Typography variant="body2" sx={{overflowWrap:'anywhere'}}>{row[key]}</Typography></Box>)}
        </Stack>
        <Stack gap={1.5} minWidth={0}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap"><Typography variant="subtitle2">Full stored prompt</Typography><Typography variant="caption" color="text.secondary">{text.length.toLocaleString()} characters</Typography></Stack>
          <Box tabIndex={0} sx={{p:2,bgcolor:'background.default',borderRadius:2,border:1,borderColor:'divider',whiteSpace:'pre-wrap',overflowWrap:'anywhere',userSelect:'text',lineHeight:1.7,maxHeight:{xs:'none',md:430},overflowY:'auto'}}>{text||'No prompt saved.'}</Box>
          {!!row.negativePrompt&&<><Typography variant="subtitle2">Negative prompt (metadata)</Typography><Box sx={{p:1.5,bgcolor:'action.hover',borderRadius:2,whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{row.negativePrompt}</Box></>}
          {Array.isArray(row.boosters)&&row.boosters.length>0&&<Stack direction="row" gap={.5} flexWrap="wrap">{row.boosters.map((v,i)=><Chip key={i} label={v} size="small" variant="outlined"/>)}</Stack>}
        </Stack>
      </Box>
    </DialogContent>
    <DialogActions sx={{flexWrap:'wrap',gap:.5,p:1.5}}>
      <Button type="button" onClick={onClose}>Close</Button>
      <Button type="button" startIcon={<EditOutlined/>} onClick={()=>onEdit(row)}>Edit</Button>
      <Button type="button" variant="contained" startIcon={<ContentCopyOutlined/>} disabled={!text} onClick={()=>onCopy(text)}>Copy full prompt</Button>
    </DialogActions>
  </Dialog>;
}
