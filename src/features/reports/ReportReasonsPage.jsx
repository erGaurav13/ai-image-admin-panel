import {useState} from 'react';
import {Alert,Box,Button,Card,CardContent,Checkbox,Chip,Dialog,DialogActions,DialogContent,DialogTitle,FormControlLabel,LinearProgress,MenuItem,Stack,Switch,Table,TableBody,TableCell,TableContainer,TableHead,TableRow,TextField,Typography} from '@mui/material';
import {AddOutlined,RefreshOutlined} from '@mui/icons-material';
import PageHeader from '../../components/common/PageHeader';
import {errorText} from '../../api/baseApi';
import {useGetReportReasonsQuery,useCreateReportReasonMutation,useUpdateReportReasonMutation} from './reportsApi';
import {TARGETS,emptyReason,reasonPayload} from './reportFields';

function ReasonEditor({row,onClose,onSaved}){
 const editing=!!row?.id,[form,setForm]=useState(()=>row?{...row,description:row.description??''}:emptyReason()),[error,setError]=useState('');
 const [create,c]=useCreateReportReasonMutation(),[update,u]=useUpdateReportReasonMutation(),busy=c.isLoading||u.isLoading;
 const set=(k,v)=>setForm(old=>({...old,[k]:v}));
 async function save(){
  if(busy)return;setError('');
  try{const payload=reasonPayload(form,editing);await (editing?update({id:row.id,...payload}):create(payload)).unwrap();onSaved();}
  catch(e){setError(errorText(e));}
 }
 return <Dialog open onClose={()=>!busy&&onClose()} fullWidth maxWidth="sm"><DialogTitle>{editing?'Edit':'Add'} report reason</DialogTitle><DialogContent dividers><Stack gap={2}>
 {error&&<Alert severity="error">{error}</Alert>}
 <TextField label="Immutable key" value={form.key} disabled={editing||busy} onChange={e=>set('key',e.target.value.toUpperCase())} inputProps={{maxLength:64}} helperText="Example: IMAGE_DISTORTION. Cannot change after creation."/>
 <TextField label="Display name" value={form.name} disabled={busy} onChange={e=>set('name',e.target.value)} inputProps={{maxLength:100}}/>
 <TextField label="Description" value={form.description} multiline minRows={2} disabled={busy} onChange={e=>set('description',e.target.value)} inputProps={{maxLength:500}}/>
 <Typography variant="subtitle2">Applicable report targets</Typography>
 <Stack direction="row" flexWrap="wrap">{TARGETS.map(t=><FormControlLabel key={t} label={t} control={<Checkbox disabled={busy} checked={form.targetTypes.includes(t)} onChange={(_,checked)=>set('targetTypes',checked?[...form.targetTypes,t]:form.targetTypes.filter(v=>v!==t))}/>}/>)}</Stack>
 <TextField label="Sort order" type="number" value={form.sortOrder} disabled={busy} onChange={e=>set('sortOrder',e.target.value)} inputProps={{min:0,max:100000,step:1}}/>
 <FormControlLabel label="Require user note" control={<Switch disabled={busy} checked={form.requiresNote} onChange={(_,v)=>set('requiresNote',v)}/>}/>
 <FormControlLabel label="Active / selectable in app" control={<Switch disabled={busy} checked={form.active} onChange={(_,v)=>set('active',v)}/>}/>
 <Alert severity="info">Changes affect new submissions only. Existing reports retain the reason name and key captured at submission. Deactivate instead of deleting.</Alert>
 </Stack></DialogContent><DialogActions><Button disabled={busy} onClick={onClose}>Cancel</Button><Button variant="contained" disabled={busy} onClick={save}>{busy?'Saving…':'Save reason'}</Button></DialogActions></Dialog>;
}
export default function ReportReasonsPage(){
 const q=useGetReportReasonsQuery(),[search,setSearch]=useState(''),[filter,setFilter]=useState(''),[target,setTarget]=useState(''),[selected,setSelected]=useState(null),[notice,setNotice]=useState('');
 const rows=(q.data||[]).filter(r=>(!filter||String(r.active)===filter)&&(!target||r.targetTypes.includes(target))&&[r.key,r.name,r.description].some(v=>String(v??'').toLowerCase().includes(search.toLowerCase())));
 return <><PageHeader title="Report Reason Master" subtitle="Manage the selectable reasons shown in the Android reporting dialog." action={<Button variant="contained" startIcon={<AddOutlined/>} onClick={()=>setSelected({})}>Add reason</Button>}/>
 <Stack gap={2}>{notice&&<Alert severity="success" onClose={()=>setNotice('')}>{notice}</Alert>}{q.isError&&<Alert severity="error" action={<Button onClick={()=>q.refetch()}>Retry</Button>}>{errorText(q.error)}</Alert>}{q.isFetching&&<LinearProgress/>}
 <Card><CardContent><Stack direction={{xs:'column',md:'row'}} gap={1.5}><TextField size="small" label="Search reasons" value={search} onChange={e=>setSearch(e.target.value)}/><TextField size="small" select label="Status" value={filter} onChange={e=>setFilter(e.target.value)} sx={{minWidth:140}}><MenuItem value="">All</MenuItem><MenuItem value="true">Active</MenuItem><MenuItem value="false">Inactive</MenuItem></TextField><TextField size="small" select label="Target type" value={target} onChange={e=>setTarget(e.target.value)} sx={{minWidth:140}}><MenuItem value="">All</MenuItem>{TARGETS.map(t=><MenuItem key={t} value={t}>{t}</MenuItem>)}</TextField><Button startIcon={<RefreshOutlined/>} onClick={()=>q.refetch()}>Refresh</Button></Stack></CardContent>
 <TableContainer><Table size="small"><TableHead><TableRow>{['Name / key','Targets','Note','Order','Status','Actions'].map(x=><TableCell key={x}>{x}</TableCell>)}</TableRow></TableHead><TableBody>{rows.map(r=><TableRow key={r.id}><TableCell><Typography variant="body2">{r.name}</Typography><Typography variant="caption" color="text.secondary">{r.key}</Typography></TableCell><TableCell>{r.targetTypes.join(', ')}</TableCell><TableCell>{r.requiresNote?'Required':'Optional'}</TableCell><TableCell>{r.sortOrder}</TableCell><TableCell><Chip size="small" label={r.active?'Active':'Inactive'} color={r.active?'success':'default'}/></TableCell><TableCell><Button onClick={()=>setSelected(r)}>Edit</Button></TableCell></TableRow>)}</TableBody></Table></TableContainer>
 {!q.isFetching&&!q.isError&&!rows.length&&<Box p={2}><Typography color="text.secondary">No matching reasons.</Typography></Box>}</Card>
 </Stack>{selected!==null&&<ReasonEditor key={selected.id??'new'} row={selected.id?selected:null} onClose={()=>setSelected(null)} onSaved={()=>{setSelected(null);setNotice('Report reason saved.');}}/>}</>;
}
