import {useState} from 'react';
import {Button,Stack} from '@mui/material';
import {ImageOutlined} from '@mui/icons-material';
import MediaUploader from './MediaUploader';
import MediaPicker from './MediaPicker';
export default function ThumbnailMediaControls({context,disabled,onBusy,onChange}){
  const [open,setOpen]=useState(false);
  return <Stack gap={1} sx={{flex:1,minWidth:0}}>
    <MediaUploader context={context} disabled={disabled} onBusy={onBusy} onUploaded={row=>onChange(row.url)}/>
    <Button variant="outlined" startIcon={<ImageOutlined/>} disabled={disabled} onClick={()=>setOpen(true)}>Select from media library</Button>
    {open&&<MediaPicker key={context} open context={context} onClose={()=>setOpen(false)} onSelect={row=>{onChange(row.url);setOpen(false);}}/>}
  </Stack>;
}
