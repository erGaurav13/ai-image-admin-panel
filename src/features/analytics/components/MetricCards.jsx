import {Box,Card,CardContent,Typography,Stack} from '@mui/material';
export default function MetricCards({items}){
  return <Box sx={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%, 185px),1fr))',gap:1.5,minWidth:0}}>
    {items.map(({label,value,note})=><Card key={label} sx={{minWidth:0}}><CardContent><Stack gap={.75}>
      <Typography variant="overline" color="text.secondary">{label}</Typography>
      <Typography variant="h3" sx={{fontSize:34,fontVariantNumeric:'tabular-nums',overflowWrap:'anywhere'}}>{value}</Typography>
      {note&&<Typography variant="caption" color="text.secondary">{note}</Typography>}
    </Stack></CardContent></Card>)}
  </Box>;
}
