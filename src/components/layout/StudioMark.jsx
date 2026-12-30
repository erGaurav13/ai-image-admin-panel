import {Box,Stack,Typography} from '@mui/material';
export default function StudioMark({collapsed=false,admin=true}){
 return <Stack direction="row" alignItems="center" gap={1.25}>
  <Box component="svg" viewBox="0 0 24 24" aria-hidden="true" sx={{width:28,height:28,flexShrink:0}} fill="none"><rect x="2" y="2" width="20" height="20" stroke="currentColor" strokeWidth="1.5"/><circle cx="12" cy="12" r="5" stroke="currentColor" strokeWidth="1.5"/><path d="M12 2v5" stroke="#C4452B" strokeWidth="1.5"/><path d="M12 17v5" stroke="currentColor" strokeWidth="1.5"/></Box>
  {!collapsed&&<Stack direction="row" alignItems="baseline" gap={1}><Typography variant="h5" sx={{fontSize:28,lineHeight:1}}>Posiv</Typography>{admin&&<Typography variant="overline" color="text.secondary" sx={{fontSize:10}}>Admin</Typography>}</Stack>}
 </Stack>;
}
