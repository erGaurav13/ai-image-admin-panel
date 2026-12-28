import {Autocomplete,TextField} from '@mui/material';
import {useGetCategoriesQuery} from './categoriesApi';
import {categoryOptions,categoryTypeLabel} from './categoryFields';
export default function CategorySelect({value,onChange,disabled=false,allowInactive=false,required=true,label='Category',name='',categoryType,...props}){
 const query=useGetCategoriesQuery();
 const rows=query.data||[];
 const options=categoryOptions(rows,value,allowInactive,categoryType);
 const selected=options.find(row=>Number(row.id)===Number(value))||null;
 const invalid=value!=null&&value!==''&&!selected&&!query.isLoading;
 const noActive=!rows.some(row=>Number(row.active)===1&&(categoryType===undefined||row.categoryType===categoryType));
 return <Autocomplete options={options} value={selected} isOptionEqualToValue={(a,b)=>a.id===b.id}
  getOptionLabel={row=>row.name+(categoryType===undefined?' · '+categoryTypeLabel(row.categoryType):'')+(Number(row.active)===0?' (Inactive)':'')}
  disabled={disabled||query.isLoading||query.isError} loading={query.isLoading}
  onChange={(_,row)=>onChange(row)} noOptionsText="No active categories of this type. Create one under Masters."
  renderInput={params=><TextField {...params} required={required} label={label} error={query.isError||invalid}
   helperText={query.isError?'Unable to load Category Master.':invalid?'Select an active category of the correct type.':selected&&Number(selected.active)===0?'Existing inactive assignment; select an active category to reassign.':noActive&&!query.isLoading?'Create an active category under Masters.':name&&!selected?'Select the master for '+name:!required?'Leave empty to let AI choose an active category.':''}/>} {...props}/>;
}
