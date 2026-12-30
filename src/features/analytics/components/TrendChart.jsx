import {Box,Card,CardContent,Stack,Typography} from '@mui/material';
import {useTheme} from '@mui/material/styles';
import {chartValues,chartSegments,number} from '../utils/metrics';
export default function TrendChart({title,rows,series}){
  const theme=useTheme(),colors=[theme.palette.primary.main,theme.palette.secondary.main,theme.palette.error.main];
  const {max,available}=chartValues(rows,series.map(s=>s.key));
  const W=720,H=238,L=60,R=12,T=14,B=42,w=W-L-R,h=H-T-B;
  const x=i=>L+(rows.length<=1?w/2:i*w/(rows.length-1)),y=n=>T+h*(1-n/max);
  const point=(i,n)=>[x(i),y(n)];
  const ticks=[0,Math.ceil(max/2),max].filter((n,i,a)=>a.indexOf(n)===i);
  const labels=Array.from(new Set([0,Math.floor((rows.length-1)/2),rows.length-1])).filter(i=>i>=0);
  return <Card sx={{minWidth:0}}><CardContent><Stack gap={1.5}>
    <Typography variant="h6">{title}</Typography>
    <Stack direction="row" flexWrap="wrap" gap={2}>{series.map((s,i)=><Stack key={s.key} direction="row" alignItems="center" gap={.75}><Box sx={{width:10,height:10,borderRadius:1,bgcolor:colors[i]}}/><Typography variant="caption">{s.label}</Typography></Stack>)}</Stack>
    {!available?<Typography color="text.secondary">No tracked activity for this period.</Typography>:<Box sx={{width:'100%',minWidth:0,overflowX:'auto'}}>
      <Box component="svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={title+' by UTC date'} sx={{display:'block',width:'100%',minWidth:320,height:'auto'}}>
        {ticks.map(n=><g key={n}><line x1={L} x2={W-R} y1={y(n)} y2={y(n)} stroke={theme.palette.divider}/><text x={L-8} y={y(n)+4} textAnchor="end" fontSize="11" fill={theme.palette.text.secondary}>{number(n)}</text></g>)}
        {labels.map(i=><text key={i} x={x(i)} y={H-12} textAnchor={i===0?'start':i===rows.length-1?'end':'middle'} fontSize="11" fill={theme.palette.text.secondary}>{rows[i]?.day}</text>)}
        {series.map((s,i)=><g key={s.key}>{chartSegments(rows,s.key,point).map((points,j)=><g key={j}>{points.length>1&&<polyline points={points.map(p=>p.join(',')).join(' ')} fill="none" stroke={colors[i]} strokeWidth="2.5" strokeLinejoin="miter"/>}{points.map(([cx,cy],k)=><circle key={k} cx={cx} cy={cy} r="2.3" fill={colors[i]}/>)}</g>)}</g>)}
      </Box>
    </Box>}
    <Typography variant="caption" color="text.secondary">UTC dates · missing activity before tracking is left blank; today is partial.</Typography>
  </Stack></CardContent></Card>;
}
