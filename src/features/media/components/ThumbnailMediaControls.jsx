import {useState} from 'react';
import {Box,Button,Stack,Typography} from '@mui/material';
import {ImageOutlined,AutoAwesomeOutlined} from '@mui/icons-material';
import MediaUploader from './MediaUploader';
import MediaPicker from './MediaPicker';

const actionSx={minWidth:0,minHeight:44,whiteSpace:'normal',lineHeight:1.35};
export default function ThumbnailMediaControls({context,disabled,onBusy,onChange,onGenerate,generating=false}){
  const [open,setOpen]=useState(false);
  return <Stack gap={1.25} sx={{width:'100%',minWidth:0,p:1.25,border:1,borderColor:'divider',borderRadius:2}}>
    <Typography variant="body2" fontWeight={650}>Thumbnail actions</Typography>
    <MediaUploader key={context} context={context} label="Upload image to R2" disabled={disabled} onBusy={onBusy} onUploaded={row=>onChange(row.url)}/>
    <Box sx={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%, 180px),1fr))',gap:1,minWidth:0}}>
      <Button type="button" fullWidth variant="outlined" startIcon={<ImageOutlined/>} disabled={disabled} onClick={()=>setOpen(true)} sx={actionSx}>Choose from media library</Button>
      {onGenerate&&<Button type="button" fullWidth variant="outlined" startIcon={<AutoAwesomeOutlined/>} disabled={disabled} onClick={onGenerate} sx={actionSx}>{generating?'Generating…':'Generate AI thumbnail'}</Button>}
    </Box>
    <Typography variant="caption" color="text.secondary" sx={{overflowWrap:'anywhere'}}>JPEG, PNG or WebP · up to 5 MiB. Only verified public catalog images can be selected.</Typography>
    {open&&<MediaPicker key={context} open context={context} onClose={()=>setOpen(false)} onSelect={row=>{onChange(row.url);setOpen(false);}}/>}
  </Stack>;
}
