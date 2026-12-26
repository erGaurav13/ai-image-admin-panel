import {useState} from 'react';
import {Box} from '@mui/material';
import {ImageOutlined} from '@mui/icons-material';
import {readyCatalogMedia} from '../utils/mediaValidation';
export default function MediaPreview({row,size=72,square=false}){
  const [failed,setFailed]=useState(null);
  const show=readyCatalogMedia(row)&&failed!==row.url;
  return <Box sx={{width:size,...(square?{aspectRatio:'1',height:'auto'}:{height:size}),flexShrink:0,borderRadius:2,bgcolor:'action.hover',overflow:'hidden',display:'grid',placeItems:'center'}}>
    {show?<Box component="img" src={row.url} alt="Verified catalog image" loading="lazy" referrerPolicy="no-referrer" onError={()=>setFailed(row.url)} sx={{width:'100%',height:'100%',objectFit:'cover'}}/>:<ImageOutlined color="disabled"/>}
  </Box>;
}
