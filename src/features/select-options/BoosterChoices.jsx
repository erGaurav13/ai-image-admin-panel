import {Chip,Stack,Typography} from '@mui/material';
import {activeOptions,optionsWithSaved} from './optionUtils';
export default function BoosterChoices({data,value,onChange,disabled=false}){
  const selected=Array.isArray(value)?value:[];
  const rows=optionsWithSaved(activeOptions(data,'boosters'),selected);
  return <Stack gap={.75}>
    <Typography variant="body2">Quality boosters</Typography>
    <Stack direction="row" gap={.6} flexWrap="wrap">
      {rows.map(row=><Chip key={row.value} label={row.label+(row.retired?' (saved)':'')} clickable disabled={disabled}
        color={selected.includes(row.value)?'secondary':'default'} variant={selected.includes(row.value)?'filled':'outlined'}
        onClick={()=>onChange(selected.includes(row.value)?selected.filter(x=>x!==row.value):[...selected,row.value])}/>)}
    </Stack>
    {!rows.length&&<Typography variant="caption" color="text.secondary">No booster presets available.</Typography>}
  </Stack>;
}
