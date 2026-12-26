import {Autocomplete,Box,TextField,Typography} from '@mui/material';
import {activeOptions,matchOptions} from './optionUtils';

export default function PresetChoice({data,group,label,value,onChange,disabled=false,loading=false}){
  const rows=activeOptions(data,group);
  // Store actual prompt/metadata values, not display labels. Custom and retired values remain editable.
  return <Autocomplete freeSolo fullWidth options={rows} value={value||''} inputValue={value||''}
    getOptionLabel={option=>typeof option==='string'?option:option.value}
    isOptionEqualToValue={(option,current)=>option.value===(typeof current==='string'?current:current?.value)}
    filterOptions={(options,state)=>matchOptions(options,state.inputValue)}
    renderOption={(props,option)=>{const {key,...liProps}=props;return <Box component="li" key={key||option.value} {...liProps} sx={{display:'block!important',overflowWrap:'anywhere'}}>
      <Typography variant="body2">{option.label}</Typography>{option.label!==option.value&&<Typography variant="caption" color="text.secondary" display="block">{option.value}</Typography>}
    </Box>;}}
    onChange={(_,next)=>onChange(typeof next==='string'?next:next?.value||'')}
    onInputChange={(_,next,reason)=>{if(reason==='input'||reason==='clear')onChange(next);}}
    disabled={disabled} loading={loading} renderInput={params=><TextField {...params} label={label}/>}/>;
}
