import {useState} from 'react';
import {Alert,Button,Card,CardContent,Chip,IconButton,MenuItem,Stack,Table,TableBody,TableCell,TableContainer,TableHead,TableRow,TextField,Typography} from '@mui/material';
import {Add,EditOutlined} from '@mui/icons-material';
import PageHeader from '../../components/common/PageHeader';
import QueryState from '../../components/common/QueryState';
import CategoryForm from './CategoryForm';
import {useGetCategoriesQuery} from './categoriesApi';
import {normalizeCategory,categoryTypeLabel} from './categoryFields';
export default function CategoriesPage(){
 const q=useGetCategoriesQuery();
 const [search,setSearch]=useState(''),[filter,setFilter]=useState('all'),[type,setType]=useState('all'),[editor,setEditor]=useState(null),[notice,setNotice]=useState('');
 const rows=q.data||[],visible=rows.filter(row=>normalizeCategory(row.name).includes(normalizeCategory(search))&&(filter==='all'||Number(row.active)===Number(filter))&&(type==='all'||row.categoryType===Number(type)));
 const active=rows.filter(row=>Number(row.active)===1).length;
 return <><PageHeader title="Category Master" subtitle="Manage separate Style and Pose categories." action={<Button variant="contained" startIcon={<Add/>} onClick={()=>setEditor(type==='all'?{}:{categoryType:Number(type)})}>Add category</Button>}/>
 <Stack direction={{xs:'column',sm:'row'}} gap={1.5} mb={2}>{[['Total',rows.length],['Styles',rows.filter(r=>r.categoryType===1).length],['Poses',rows.filter(r=>r.categoryType===2).length],['Active',active]].map(([label,count])=><Card key={label} sx={{flex:1}}><CardContent><Typography color="text.secondary" variant="caption">{label}</Typography><Typography variant="h5">{q.data?count:'—'}</Typography></CardContent></Card>)}</Stack>
 {notice&&<Alert severity="success" sx={{mb:2}} onClose={()=>setNotice('')}>{notice}</Alert>}
 <Card><CardContent><Stack gap={2}>
 <Stack direction={{xs:'column',sm:'row'}} gap={1.5}><TextField fullWidth label="Search categories" value={search} onChange={e=>setSearch(e.target.value)}/><TextField select label="Status" value={filter} onChange={e=>setFilter(e.target.value)} sx={{minWidth:140}}><MenuItem value="all">All</MenuItem><MenuItem value="1">Active</MenuItem><MenuItem value="0">Inactive</MenuItem></TextField><TextField select label="Type" value={type} onChange={e=>setType(e.target.value)} sx={{minWidth:140}}><MenuItem value="all">All types</MenuItem><MenuItem value="1">Style (1)</MenuItem><MenuItem value="2">Pose (2)</MenuItem></TextField><Button onClick={q.refetch}>Refresh</Button></Stack>
 <QueryState query={q}/>
 <TableContainer><Table size="small"><TableHead><TableRow><TableCell>ID</TableCell><TableCell>Category name</TableCell><TableCell>Type</TableCell><TableCell>Status</TableCell><TableCell align="right">Action</TableCell></TableRow></TableHead><TableBody>
 {visible.map(row=><TableRow key={row.id}><TableCell>{row.id}</TableCell><TableCell>{row.name}</TableCell><TableCell>{categoryTypeLabel(row.categoryType)} ({row.categoryType??"—"})</TableCell><TableCell><Chip size="small" variant="outlined" color={Number(row.active)===1?'success':'default'} label={Number(row.active)===1?'Active':'Inactive'}/></TableCell><TableCell align="right"><IconButton aria-label={'Edit '+row.name} onClick={()=>setEditor(row)}><EditOutlined/></IconButton></TableCell></TableRow>)}
 {!visible.length&&!q.isFetching&&!q.isError&&<TableRow><TableCell colSpan={5}><Typography color="text.secondary" py={2}>No matching categories.</Typography></TableCell></TableRow>}
 </TableBody></Table></TableContainer>
 <Typography variant="caption" color="text.secondary">Category IDs remain stable on rename; type is fixed after creation. The same name can be used once per type. Deactivate instead of deleting to preserve catalog relationships.</Typography>
 </Stack></CardContent></Card>
 {editor&&<CategoryForm row={editor} onClose={()=>setEditor(null)} onSaved={message=>{setEditor(null);setNotice(message);}}/>}</>;
}
