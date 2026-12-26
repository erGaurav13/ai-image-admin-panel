import {useState} from 'react';
import {Alert,Button,Card,CardContent,Chip,IconButton,MenuItem,Stack,Table,TableBody,TableCell,TableContainer,TableHead,TableRow,TextField,Typography} from '@mui/material';
import {Add,EditOutlined} from '@mui/icons-material';
import PageHeader from '../../components/common/PageHeader';
import QueryState from '../../components/common/QueryState';
import CategoryForm from './CategoryForm';
import {useGetCategoriesQuery} from './categoriesApi';
import {normalizeCategory} from './categoryFields';
export default function CategoriesPage(){
 const q=useGetCategoriesQuery();
 const [search,setSearch]=useState(''),[filter,setFilter]=useState('all'),[editor,setEditor]=useState(null),[notice,setNotice]=useState('');
 const rows=q.data||[],visible=rows.filter(row=>normalizeCategory(row.name).includes(normalizeCategory(search))&&(filter==='all'||Number(row.active)===Number(filter)));
 const active=rows.filter(row=>Number(row.active)===1).length;
 return <><PageHeader title="Category Master" subtitle="Manage the shared categories for AI Styles and Poses." action={<Button variant="contained" startIcon={<Add/>} onClick={()=>setEditor({})}>Add category</Button>}/>
 <Stack direction={{xs:'column',sm:'row'}} gap={1.5} mb={2}>{[['Total',rows.length],['Active',active],['Inactive',rows.length-active]].map(([label,count])=><Card key={label} sx={{flex:1}}><CardContent><Typography color="text.secondary" variant="caption">{label}</Typography><Typography variant="h5">{q.data?count:'—'}</Typography></CardContent></Card>)}</Stack>
 {notice&&<Alert severity="success" sx={{mb:2}} onClose={()=>setNotice('')}>{notice}</Alert>}
 <Card><CardContent><Stack gap={2}>
 <Stack direction={{xs:'column',sm:'row'}} gap={1.5}><TextField fullWidth label="Search categories" value={search} onChange={e=>setSearch(e.target.value)}/><TextField select label="Status" value={filter} onChange={e=>setFilter(e.target.value)} sx={{minWidth:140}}><MenuItem value="all">All</MenuItem><MenuItem value="1">Active</MenuItem><MenuItem value="0">Inactive</MenuItem></TextField><Button onClick={q.refetch}>Refresh</Button></Stack>
 <QueryState query={q}/>
 <TableContainer><Table size="small"><TableHead><TableRow><TableCell>ID</TableCell><TableCell>Category name</TableCell><TableCell>Status</TableCell><TableCell align="right">Action</TableCell></TableRow></TableHead><TableBody>
 {visible.map(row=><TableRow key={row.id}><TableCell>{row.id}</TableCell><TableCell>{row.name}</TableCell><TableCell><Chip size="small" variant="outlined" color={Number(row.active)===1?'success':'default'} label={Number(row.active)===1?'Active':'Inactive'}/></TableCell><TableCell align="right"><IconButton aria-label={'Edit '+row.name} onClick={()=>setEditor(row)}><EditOutlined/></IconButton></TableCell></TableRow>)}
 {!visible.length&&!q.isFetching&&!q.isError&&<TableRow><TableCell colSpan={4}><Typography color="text.secondary" py={2}>No matching categories.</Typography></TableCell></TableRow>}
 </TableBody></Table></TableContainer>
 <Typography variant="caption" color="text.secondary">Category IDs remain stable on rename. Deactivate instead of deleting to preserve catalog relationships.</Typography>
 </Stack></CardContent></Card>
 {editor&&<CategoryForm row={editor} onClose={()=>setEditor(null)} onSaved={message=>{setEditor(null);setNotice(message);}}/>}</>;
}
