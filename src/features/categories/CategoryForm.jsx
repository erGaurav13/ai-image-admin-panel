import {useState} from 'react';
import {Alert,Box,Button,Dialog,DialogActions,DialogContent,DialogTitle,FormControlLabel,MenuItem,Stack,Switch,TextField} from '@mui/material';
import {useCreateCategoryMutation,useUpdateCategoryMutation} from './categoriesApi';
import {errorText} from '../../api/baseApi';
export default function CategoryForm({row,onClose,onSaved}){
 const [name,setName]=useState(row?.name||''),[categoryType,setCategoryType]=useState(row?.categoryType??''),[active,setActive]=useState(Number(row?.active??1)===1),[error,setError]=useState('');
 const [create,c]=useCreateCategoryMutation(),[update,u]=useUpdateCategoryMutation(),busy=c.isLoading||u.isLoading;
 async function save(e){
  e.preventDefault();setError('');
  const body={name:name.trim(),categoryType:Number(categoryType),active:active?1:0};
  if(![1,2].includes(body.categoryType)){setError("Select Style or Pose.");return;}
  if(!body.name){setError('Category name is required.');return;}
  try{await (row?.id?update({id:row.id,body}):create(body)).unwrap();onSaved(row?.id?'Category updated.':'Category created.');}
  catch(e){setError(errorText(e));}
 }
 return <Dialog open fullWidth maxWidth="xs" onClose={()=>!busy&&onClose()}>
  <Box component="form" onSubmit={save}><DialogTitle>{row?.id?'Edit category':'Add category'}</DialogTitle>
  <DialogContent><Stack gap={2} pt={1}>{error&&<Alert severity="error">{error}</Alert>}
   <TextField autoFocus required label="Category name" value={name} disabled={busy} inputProps={{maxLength:300}} onChange={e=>setName(e.target.value)}/>
   <TextField select required label="Category type" value={categoryType} disabled={busy||Boolean(row?.id)} onChange={e=>setCategoryType(Number(e.target.value))} helperText={row?.id?"Type is fixed after creation.":"Choose the catalog this category belongs to."}><MenuItem value={1}>Style (1)</MenuItem><MenuItem value={2}>Pose (2)</MenuItem></TextField>
   <FormControlLabel label={active?'Active':'Inactive'} control={<Switch checked={active} disabled={busy} onChange={e=>setActive(e.target.checked)}/>}/>
   {!active&&<Alert severity="info">Inactive categories are hidden from mobile catalog listings and unavailable for new assignments.</Alert>}
  </Stack></DialogContent><DialogActions><Button disabled={busy} onClick={onClose}>Cancel</Button><Button type="submit" variant="contained" disabled={busy||!name.trim()||![1,2].includes(Number(categoryType))}>{busy?'Saving…':'Save category'}</Button></DialogActions></Box>
 </Dialog>;
}
