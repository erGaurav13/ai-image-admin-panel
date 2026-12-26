import {useRef} from 'react';
import {Button,Stack} from '@mui/material';
import {UploadOutlined} from '@mui/icons-material';
import {useMediaUpload} from '../hooks/useMediaUpload';
import UploadProgress from './UploadProgress';
import {IMAGE_TYPES,openMediaFilePicker} from '../utils/mediaValidation';

export default function MediaUploader({context,disabled=false,onBusy,onUploaded,label='Upload image'}){
  const {upload,state,busy}=useMediaUpload();
  const inputRef=useRef(null),lock=useRef(false);
  const blocked=disabled||busy;
  async function choose(e){
    const file=e.target.files?.[0];
    e.target.value='';
    if(!file||lock.current||blocked)return;
    lock.current=true;
    onBusy?.(true);
    try{
      const row=await upload(file,context);
      if(row)onUploaded?.(row);
    }finally{
      lock.current=false;
      onBusy?.(false);
    }
  }
  return <Stack gap={1} sx={{width:'100%',minWidth:0}} aria-busy={busy}>
    <input ref={inputRef} hidden type="file" accept={IMAGE_TYPES.join(',')} disabled={blocked} onChange={choose} aria-label={label+' file'}/>
    <Button type="button" fullWidth variant="outlined" startIcon={<UploadOutlined/>} disabled={blocked}
      onClick={()=>openMediaFilePicker(inputRef.current,blocked||lock.current)}
      sx={{minHeight:44,whiteSpace:'normal',lineHeight:1.35}}>
      {busy?'Uploading / verifying…':label}
    </Button>
    <UploadProgress state={state}/>
  </Stack>;
}
