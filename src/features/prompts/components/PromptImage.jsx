import {useState} from 'react';
import {Box} from '@mui/material';
import {ImageOutlined} from '@mui/icons-material';
import {safeThumbnail} from '../promptLibraryFields';

export default function PromptImage({row,compact=false,large=false}){
  const [failed,setFailed]=useState('');
  const src=safeThumbnail(row?.thumbnail);
  const size=compact?88:undefined;
  return <Box sx={{width:size||'100%',height:size||'auto',aspectRatio:compact?'1':large?'4/3':'16/10',maxHeight:large?360:undefined,
    borderRadius:2,overflow:'hidden',flexShrink:0,display:'grid',placeItems:'center',bgcolor:'action.hover',minWidth:0}}>
    {src&&failed!==src?<Box component="img" src={src} alt={row?.name||'Catalog thumbnail'} loading="lazy" referrerPolicy="no-referrer" onError={()=>setFailed(src)} sx={{width:'100%',height:'100%',objectFit:large?'contain':'cover',display:'block'}}/>:<ImageOutlined sx={{fontSize:compact?28:48,color:'text.disabled'}}/>}
  </Box>;
}
