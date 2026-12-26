import {useRef} from 'react';
import {Button,Stack} from '@mui/material';
import {UploadOutlined} from '@mui/icons-material';
import {useMediaUpload} from '../hooks/useMediaUpload';
import UploadProgress from './UploadProgress';
import {IMAGE_TYPES} from '../utils/mediaValidation';
export default function MediaUploader({context,disabled=false,onBusy,onUploaded,label='Upload image'}){
  const {upload,state,busy}=useMediaUpload(),lock=useRef(false);
  async function choose(e){
    const file=e.target.files?.[0];e.target.value='';
    if(!file||lock.current||disabled)return;
    lock.current=true;onBusy?.(true);
    try{const row=await upload(file,context);if(row)onUploaded?.(row);}
    finally{lock.current=false;onBusy?.(false);}
  }
  return <Stack gap={1} sx={{minWidth:0}}>
    <Button component="label" variant="outlined" startIcon={<UploadOutlined/>} disabled={disabled||busy}>
      {label}<input hidden type="file" accept={IMAGE_TYPES.join(',')} disabled={disabled||busy} onChange={choose}/>
    </Button>
    <UploadProgress state={state}/>
  </Stack>;
}
