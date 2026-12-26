import {Alert,LinearProgress,Stack,Typography} from '@mui/material';
export default function UploadProgress({state}){
  if(state.phase==='idle')return null;
  const label={authorizing:'Requesting upload authorization…',uploading:'Uploading to R2 · '+state.progress+'%',verifying:'Verifying image…',ready:'Verified and ready'}[state.phase];
  return <Stack gap={.5} aria-live="polite" sx={{minWidth:0,overflowWrap:'anywhere'}}>
    {state.phase==='error'?<Alert severity="error">{state.error}{state.mediaId&&<Typography variant="caption" display="block" sx={{overflowWrap:'anywhere'}}>Media ID: {state.mediaId}. Check Media Management before starting another upload.</Typography>}</Alert>:
      <><Typography variant="caption">{label}</Typography>{state.phase!=='ready'&&<LinearProgress variant={state.phase==='uploading'?'determinate':'indeterminate'} value={state.progress}/>}</>}
  </Stack>;
}
