import {Chip,FormControlLabel,Stack,Switch} from '@mui/material';
import {isActive,nextActivation} from './catalogVisibility';
export default function CatalogActivation({row,disabled,onChange}){
 const active=isActive(row);
 return <Stack gap={0.5} alignItems="flex-start">
  <FormControlLabel sx={{m:0,gap:0.5}} control={<Switch size="small" color="success" checked={active} disabled={disabled} inputProps={{'aria-label':(active?'Deactivate ':'Activate ')+row.name}} onChange={()=>onChange(nextActivation(row))}/>} label={active?'Active':'Inactive'}/>
  {active&&Number(row.categoryActive)!==1&&<Chip size="small" variant="outlined" label="Hidden: inactive category"/>}
 </Stack>;
}
