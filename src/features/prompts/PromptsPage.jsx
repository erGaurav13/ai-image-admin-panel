import {useMemo,useState} from 'react';
import {Alert,Box,Button,Card,CardContent,Chip,Dialog,DialogActions,DialogContent,DialogTitle,InputAdornment,LinearProgress,MenuItem,Pagination,Skeleton,Snackbar,Stack,Tab,Tabs,TextField,ToggleButton,ToggleButtonGroup,Typography} from '@mui/material';
import {Add,DownloadOutlined,GridViewOutlined,RefreshOutlined,SearchOutlined,ViewListOutlined} from '@mui/icons-material';
import PageHeader from '../../components/common/PageHeader';
import {errorText} from '../../api/baseApi';
import {useCreateItemMutation,useDeleteItemMutation,useGetCatalogQuery,useUpdateItemMutation} from '../catalog/catalogApi';
import {downloadJson} from '../catalog/catalogFields';
import {loadedCategories,preparePrompt,promptStats,selectPrompts} from './promptLibraryFields';
import PromptCard from './components/PromptCard';
import PromptEditor from './components/PromptEditor';
import PromptPreview from './components/PromptPreview';

const initialFilters={search:'',category:'',visibility:'all',tier:'all',sort:'recent'};

export default function PromptsPage(){
  const [kind,setKind]=useState('styles'),[view,setView]=useState('grid'),[page,setPage]=useState(1),[limit,setLimit]=useState(24);
  const [filters,setFilters]=useState(initialFilters),[editor,setEditor]=useState(null),[preview,setPreview]=useState(null),[deleting,setDeleting]=useState(null),[modalBusy,setModalBusy]=useState(false),[notice,setNotice]=useState(null),[deleteError,setDeleteError]=useState('');
  const q=useGetCatalogQuery({kind,page,limit},{refetchOnMountOrArgChange:true});
  const [create,c]=useCreateItemMutation(),[update,u]=useUpdateItemMutation(),[remove,d]=useDeleteItemMutation();
  const busy=c.isLoading||u.isLoading||d.isLoading||modalBusy,locked=busy||!!editor||!!preview||!!deleting;
  const rows=q.currentData?.rows||[],count=q.currentData?.count??0;
  const categories=useMemo(()=>loadedCategories(rows),[rows]),visible=useMemo(()=>selectPrompts(rows,kind,filters),[rows,kind,filters]);
  const stats=promptStats(rows),pageCount=Math.max(1,Math.ceil(count/limit)),noun=kind==='poses'?'pose':'style';
  const filter=(key,value)=>setFilters(f=>({...f,[key]:value}));
  function switchKind(next){if(locked||next===kind)return;setKind(next);setPage(1);setFilters(initialFilters);}
  function changePage(next){setPage(next);setFilters(f=>({...f,category:''}));}
  function show(severity,text){setNotice({severity,text});}
  async function copy(text){
    if(!text)return;
    try{await navigator.clipboard.writeText(text);show('success','Full prompt copied.');}
    catch{show('error','Clipboard unavailable. Open Preview and select the full prompt text manually.');}
  }
  function open(row,duplicate=false){
    setPreview(null);setEditor({initial:preparePrompt(row||{},kind,duplicate),original:row&&!duplicate?row:null});
  }
  async function save(body,id){
    await(id?update({kind,id,body}):create({kind,body})).unwrap();
    setEditor(null);if(!id)changePage(1);
    show('success',id?'Prompt updated.':'Prompt created.');
  }
  async function activate(row,active){
    try{await update({kind,id:row.id,body:{active}}).unwrap();show('success',row.name+(active?' activated.':' deactivated.')+(active&&Number(row.categoryActive)!==1?' Still hidden by its category.':''));}
    catch(e){show('error',errorText(e));}
  }
  async function del(){
    if(!deleting||busy)return;
    setDeleteError('');
    try{
      await remove({kind,id:deleting.id}).unwrap();
      if(rows.length===1&&page>1)changePage(page-1);
      setDeleting(null);show('success','Catalog item deleted.');
    }catch(e){setDeleteError(errorText(e));}
  }
  const categoryValue=categories.some(c=>c.value===filters.category)?filters.category:'';
  const hasFilters=Boolean(filters.search||filters.category||filters.visibility!=='all'||filters.tier!=='all'||filters.sort!=='recent');
  return <>
    <PageHeader title="Prompt Library" subtitle="Browse, reuse and refine the prompts behind your mobile style and pose catalog."
      action={<Stack direction="row" gap={1} flexWrap="wrap">
        <Button type="button" variant="outlined" startIcon={<RefreshOutlined/>} disabled={locked||q.isFetching} onClick={()=>q.refetch()}>Refresh</Button>
        <Button type="button" variant="contained" startIcon={<Add/>} disabled={locked} onClick={()=>open()}>New {noun} prompt</Button>
      </Stack>}/>
    <Stack gap={2}>
      <Card><CardContent sx={{p:1.5,'&:last-child':{pb:1.5}}}>
        <Tabs value={kind} onChange={(_,v)=>switchKind(v)} variant="scrollable" scrollButtons="auto" aria-label="Prompt type" sx={{mb:1.5}}>
          <Tab value="styles" label="Style prompts" disabled={locked}/><Tab value="poses" label="Pose prompts" disabled={locked}/>
        </Tabs>
        <Box sx={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%, 145px),1fr))',gap:1}}>
          {[['Total '+noun+' records',q.currentData?count:'—'],['Loaded in this batch',q.currentData?stats.loaded:'—'],['Visible · loaded',q.currentData?stats.visible:'—'],['Premium · loaded',q.currentData?stats.pro:'—']].map(([label,value])=><Box key={label} sx={{p:1.25,border:1,borderColor:'divider',borderRadius:2,minWidth:0}}><Typography variant="caption" color="text.secondary">{label}</Typography><Typography variant="h5" sx={{fontVariantNumeric:'tabular-nums'}}>{value}</Typography></Box>)}
        </Box>
      </CardContent></Card>
      <Card><CardContent><Stack gap={1.5}>
        <Stack direction={{xs:'column',sm:'row'}} gap={1} alignItems={{sm:'center'}}>
          <TextField label="Search loaded prompts" value={filters.search} onChange={e=>filter('search',e.target.value)} placeholder="Name, prompt, tag or creative preset" slotProps={{input:{startAdornment:<InputAdornment position="start"><SearchOutlined fontSize="small"/></InputAdornment>}}}/>
          <ToggleButtonGroup exclusive size="small" value={view} onChange={(_,v)=>v&&setView(v)} aria-label="Prompt layout" sx={{flexShrink:0}}>
            <ToggleButton value="grid" aria-label="Grid view"><GridViewOutlined fontSize="small"/>&nbsp;Grid</ToggleButton>
            <ToggleButton value="list" aria-label="Compact list"><ViewListOutlined fontSize="small"/>&nbsp;List</ToggleButton>
          </ToggleButtonGroup>
        </Stack>
        <Box sx={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%, 160px),1fr))',gap:1}}>
          <TextField select label="Category (batch)" value={categoryValue} onChange={e=>filter('category',e.target.value)}><MenuItem value="">All categories</MenuItem>{categories.map(x=><MenuItem key={x.value} value={x.value}>{x.label}</MenuItem>)}</TextField>
          <TextField select label="Visibility" value={filters.visibility} onChange={e=>filter('visibility',e.target.value)}>{[['all','All visibility'],['visible','Visible in app'],['inactive','Inactive item'],['hidden','Hidden by category']].map(([v,l])=><MenuItem key={v} value={v}>{l}</MenuItem>)}</TextField>
          <TextField select label="Access" value={filters.tier} onChange={e=>filter('tier',e.target.value)}><MenuItem value="all">All access</MenuItem><MenuItem value="free">Free</MenuItem><MenuItem value="pro">Premium</MenuItem></TextField>
          <TextField select label="Sort (batch)" value={filters.sort} onChange={e=>filter('sort',e.target.value)}><MenuItem value="recent">Newest first</MenuItem><MenuItem value="name">Name A–Z</MenuItem><MenuItem value="popular">Most generated</MenuItem></TextField>
          <TextField select label="Batch size" value={limit} disabled={locked} onChange={e=>{setLimit(Number(e.target.value));changePage(1);}}>{[24,48,96].map(n=><MenuItem key={n} value={n}>{n} records</MenuItem>)}</TextField>
        </Box>
        <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
          <Chip size="small" label={visible.length+' matching loaded records'} variant="outlined"/>
          {hasFilters&&<Button type="button" size="small" onClick={()=>setFilters(initialFilters)}>Clear filters</Button>}
          <Box sx={{flex:1}}/>
          <Button type="button" size="small" startIcon={<DownloadOutlined/>} disabled={!visible.length||q.isFetching} onClick={()=>downloadJson(visible,noun+'-prompts-batch.json')}>Export matching batch</Button>
        </Stack>
        <Typography variant="caption" color="text.secondary">Search, filters and sorting apply to this loaded batch only. Use pagination to browse the full catalog.</Typography>
      </Stack></CardContent></Card>
      {q.isError&&<Alert severity="error" action={<Button onClick={()=>q.refetch()}>Retry</Button>}>{errorText(q.error)}</Alert>}
      {q.isFetching&&<LinearProgress/>}
      {!q.currentData&&!q.isError&&<Box sx={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(min(100%, 245px),1fr))',gap:1.5}}>{Array.from({length:6},(_,i)=><Skeleton key={i} variant="rounded" height={320}/>)}</Box>}
      {q.currentData&&!q.isError&&<>
        {!visible.length?<Card><CardContent><Stack gap={1} alignItems="center" textAlign="center" sx={{py:4}}><SearchOutlined color="disabled" sx={{fontSize:40}}/><Typography variant="h6">{rows.length?'No matching prompts':'No prompts in this batch'}</Typography><Typography color="text.secondary" variant="body2">{rows.length?'Try removing a filter or changing your search.':'Create a prompt or browse another batch.'}</Typography>{hasFilters?<Button onClick={()=>setFilters(initialFilters)}>Clear filters</Button>:<Button variant="contained" disabled={locked} onClick={()=>open()}>New prompt</Button>}</Stack></CardContent></Card>:
          <Box sx={{display:'grid',gridTemplateColumns:view==='grid'?'repeat(auto-fill,minmax(min(100%, 255px),1fr))':'minmax(0,1fr)',gap:1.5,minWidth:0}}>
            {visible.map(row=><PromptCard key={row.id} row={row} kind={kind} compact={view==='list'} disabled={locked||q.isFetching} onPreview={setPreview} onCopy={copy} onEdit={r=>open(r)} onDuplicate={r=>open(r,true)} onDelete={r=>{setDeleteError('');setDeleting(r);}} onActivate={activate}/>)}
          </Box>}
        <Card><CardContent sx={{p:1.5,'&:last-child':{pb:1.5}}}><Stack direction={{xs:'column',sm:'row'}} justifyContent="space-between" alignItems={{sm:'center'}} gap={1}>
          <Typography variant="caption" color="text.secondary">{count?Math.min((page-1)*limit+1,count):0}–{Math.min(page*limit,count)} of {count} total records</Typography>
          <Pagination page={Math.min(page,pageCount)} count={pageCount} siblingCount={0} boundaryCount={1} size="small" color="primary" disabled={locked||q.isFetching} onChange={(_,v)=>changePage(v)}/>
        </Stack></CardContent></Card>
      </>}
    </Stack>
    {preview&&<PromptPreview row={preview} kind={kind} onClose={()=>setPreview(null)} onCopy={copy} onEdit={r=>open(r)}/>}
    {editor&&<PromptEditor kind={kind} initial={editor.initial} original={editor.original} onClose={()=>setEditor(null)} onSave={save} onBusy={setModalBusy}/>}
    <Dialog open={!!deleting} onClose={()=>!busy&&setDeleting(null)}><DialogTitle>Delete catalog item?</DialogTitle><DialogContent><Stack gap={1}>{deleteError&&<Alert severity="error">{deleteError}</Alert>}<Typography>{deleting?.name} will be removed from the mobile catalog, not just from this library. Its uploaded media is not deleted.</Typography></Stack></DialogContent><DialogActions><Button disabled={busy} onClick={()=>setDeleting(null)}>Cancel</Button><Button disabled={busy} color="error" variant="contained" onClick={del}>{d.isLoading?'Deleting…':'Delete item'}</Button></DialogActions></Dialog>
    <Snackbar open={!!notice} autoHideDuration={4500} onClose={()=>setNotice(null)} anchorOrigin={{vertical:'bottom',horizontal:'center'}}>{notice&&<Alert severity={notice.severity} onClose={()=>setNotice(null)} variant="filled" sx={{width:'100%'}}>{notice.text}</Alert>}</Snackbar>
  </>;
}
