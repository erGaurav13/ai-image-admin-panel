import {Alert,Box,Card,CardContent,Chip,Stack,TextField,Typography} from '@mui/material';
export default function PlatformVersionForm({platform,config,draft,onChange,disabled}){
 const name=platform==='android'?'Android':'iOS';
 const field=(key,label,props={})=><TextField fullWidth label={label} value={draft[key]} onChange={e=>onChange(key,e.target.value)} disabled={disabled} {...props}/>;
 const configured=config?.status?.code==='UP_TO_DATE';
 return <Card><CardContent><Stack gap={2}>
  <Stack direction="row" alignItems="center" justifyContent="space-between"><Typography variant="h6">{name} release policy</Typography><Chip size="small" color={configured?'success':'default'} label={configured?'Configured':'Not configured'} variant="outlined"/></Stack>
  {!configured&&<Alert severity="info">Enter the actual shipped versions and verified {name} store link before enabling mobile checks.</Alert>}
  {field('versions','Allowed versions',{multiline:true,minRows:3,helperText:'One version per line (or comma-separated), sorted numerically.'})}
  {field('updateUrl','Store update URL',{placeholder:platform==='android'?'https://play.google.com/store/apps/details?id=…':'https://apps.apple.com/app/…'})}
  <Box sx={{display:'grid',gridTemplateColumns:{xs:'1fr',sm:'repeat(2,minmax(0,1fr))'},gap:1.5}}>
   {field('liveVersion','Live version',{placeholder:'1.2.0'})}
   {field('liveBuild','Live build',{type:'number',inputProps:{min:1,step:1}})}
   {field('forceUpdateBelow','Force update below',{placeholder:'1.0.0'})}
   {field('askToUpdateBelow','Ask to update below',{placeholder:'1.2.0'})}
  </Box>
  <Alert severity="info">{draft.forceUpdateBelow||draft.askToUpdateBelow?'Threshold mode: versions below the force threshold must update; versions below the optional threshold are prompted.':'Allowlist mode: any version not in the list is forced to update, including newer unknown versions.'}</Alert>
  {field('releaseNotes','Release notes',{multiline:true,minRows:3,inputProps:{maxLength:16000}})}
 </Stack></CardContent></Card>;
}
