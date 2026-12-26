import CatalogActivation from './CatalogActivation';
import {isVisible,matchesActivation} from './catalogVisibility';
import CategorySelect from '../categories/CategorySelect';
import {categorySelection} from '../categories/categoryFields';
import {useRef,useState} from 'react';
import {Accordion,AccordionDetails,AccordionSummary,Alert,Autocomplete,Box,Button,Card,CardContent,Chip,Dialog,DialogActions,DialogContent,DialogTitle,FormControlLabel,LinearProgress,MenuItem,Slider,Stack,Switch,TextField,ToggleButton,ToggleButtonGroup,Typography} from '@mui/material';
import {AutoAwesomeOutlined,ExpandMore,ImageOutlined,UploadOutlined} from '@mui/icons-material';
import PageHeader from '../../components/common/PageHeader';
import QueryState from '../../components/common/QueryState';
import {errorText} from '../../api/baseApi';
import {useGetCatalogQuery,useCreateItemMutation,useUpdateItemMutation,useDeleteItemMutation,useGenerateThumbnailMutation} from './catalogApi';
import {readImage,downloadJson} from './catalogFields';
import {boosters,compose,matches,options,payload,promptKey,toForm} from './workspaceFields';
import CatalogTrendGenerator from './CatalogTrendGenerator';

const grid={display:'grid',gridTemplateColumns:{xs:'1fr',sm:'repeat(2,minmax(0,1fr))'},gap:1.5};
const imageBox={width:'100%',aspectRatio:'1',objectFit:'cover',display:'block',borderRadius:2};
const batchSize=100;
const title=kind=>kind==='poses'?'Pose':'Style';
function Section({title,children,expanded=false}) {
  return <Accordion defaultExpanded={expanded} disableGutters sx={{border:1,borderColor:'divider',borderRadius:'10px !important',overflow:'hidden','&:before':{display:'none'}}}>
    <AccordionSummary expandIcon={<ExpandMore/>}><Typography fontWeight={650} variant="body2">{title}</Typography></AccordionSummary>
    <AccordionDetails><Stack gap={1.5}>{children}</Stack></AccordionDetails>
  </Accordion>;
}
function Choice({label,value,choices,onChange,disabled}) {
  return <Autocomplete freeSolo options={choices} value={value||null} inputValue={value||''} onChange={(_,v)=>onChange(v||'')} onInputChange={(_,v,reason)=>{if(reason==='input'||reason==='clear')onChange(v);}} disabled={disabled} renderInput={params=><TextField {...params} label={label}/>}/>;
}
function Preview({form,kind}) {
  return <Stack direction="row" gap={1.5} alignItems="center" sx={{p:1.5,border:1,borderColor:'divider',borderRadius:2,bgcolor:'background.default'}}>
    <Box sx={{width:78,flexShrink:0}}>{form.thumbnail?<Box component="img" src={form.thumbnail} alt="App thumbnail" sx={imageBox}/>:<Box sx={{...imageBox,display:'grid',placeItems:'center',bgcolor:'action.hover'}}><ImageOutlined color="disabled"/></Box>}</Box>
    <Box minWidth={0}><Stack direction="row" gap={.5} flexWrap="wrap">{form.badge&&<Chip size="small" color="secondary" label={form.badge}/>} {!!Number(form.is_pro)&&<Chip size="small" color="primary" label="PRO"/>}<Typography variant="caption" color="text.secondary">{form.category||'Category'}</Typography></Stack>
      <Typography fontWeight={700} noWrap>{form.name||'Untitled'}</Typography><Typography variant="caption" color="text.secondary">{kind==='poses'?'Pose Mimic tab':Number(form.is_trending)?'3D / Trending tab':'Home Styles tab'}</Typography>
    </Box>
  </Stack>;
}
function Pager({name,query,page,setPage}) {
  return <Stack direction="row" alignItems="center" gap={.5} flexWrap="wrap"><Typography variant="caption" color="text.secondary">{name}: batch {page} · {query.currentData?.count??'—'} total</Typography>
    <Button size="small" disabled={page===1||query.isFetching} onClick={()=>setPage(p=>p-1)}>Prev</Button>
    <Button size="small" disabled={!query.currentData||page*batchSize>=query.currentData.count||query.isFetching} onClick={()=>setPage(p=>p+1)}>Next</Button>
  </Stack>;
}
export default function CatalogWorkspace({initialKind='styles'}) {
  const [kind,setKind]=useState(initialKind),[form,setForm]=useState(()=>toForm({},initialKind));
  const [stylePage,setStylePage]=useState(1),[posePage,setPosePage]=useState(1);
  const [filter,setFilter]=useState('all'),[activationFilter,setActivationFilter]=useState('all'),[search,setSearch]=useState(''),[notice,setNotice]=useState(null),[deleting,setDeleting]=useState(null),[fileBusy,setFileBusy]=useState(false),[trendBusy,setTrendBusy]=useState(false);
  const editor=useRef(null);
  const styles=useGetCatalogQuery({kind:'styles',page:stylePage,limit:batchSize});
  const poses=useGetCatalogQuery({kind:'poses',page:posePage,limit:batchSize});
  const [create,c]=useCreateItemMutation(),[update,u]=useUpdateItemMutation(),[remove,d]=useDeleteItemMutation(),[generateThumb,t]=useGenerateThumbnailMutation();
  const busy=c.isLoading||u.isLoading||d.isLoading||t.isLoading||fileBusy||trendBusy;
  const styleRows=styles.currentData?.rows||[],poseRows=poses.currentData?.rows||[];
  const all=[...styleRows.map(x=>({...x,kind:'styles'})),...poseRows.map(x=>({...x,kind:'poses'}))];
  const visible=all.filter(x=>matches(x,filter,search)&&matchesActivation(x,activationFilter));
  const key=promptKey(kind),composed=compose(form,kind);
  const set=(k,v)=>setForm(f=>({...f,[k]:v}));
  const notify=(severity,text)=>setNotice({severity,text});
  function reset(nextKind=kind){setKind(nextKind);setForm(toForm({},nextKind));setNotice(null);}
  function open(row,nextKind=row.kind){setKind(nextKind);setForm(toForm(row,nextKind));setNotice(null);editor.current?.scrollIntoView({behavior:'smooth',block:'start'});}
  async function save(e) {
    e.preventDefault();setNotice(null);
    try {
      if(!form.categoryId)throw Error('Select a Category Master record.');
      const body=payload(form,kind);
      await (form.id?update({kind,id:form.id,body}):create({kind,body})).unwrap();
      const msg=title(kind)+(form.id?' updated.':' saved to catalog.');
      if(!form.id){if(kind==='styles')setStylePage(1);else setPosePage(1);}
      reset();notify('success',msg);
    }catch(error){notify('error',errorText(error));}
  }
  async function changeActivation(row,active){
    setNotice(null);
    try{
      await update({kind:row.kind,id:row.id,body:{active}}).unwrap();
      if(kind===row.kind)setForm(old=>old.id===row.id?{...old,active}:old);
      notify('success',row.name+(active===1?' activated.':' deactivated.')+(active===1&&Number(row.categoryActive)!==1?' It remains hidden while its category is inactive.':''));
    }catch(error){notify('error',errorText(error));}
  }
  async function upload(e){
    const file=e.target.files?.[0];e.target.value='';if(!file)return;
    setFileBusy(true);setNotice(null);
    try{set('thumbnail',await readImage(file));}catch(error){notify('error',errorText(error));}finally{setFileBusy(false);}
  }
  async function thumbnail(){
    if(!String(form[key]||'').trim()){notify('error','Enter a base prompt first.');return;}
    if(!window.confirm('Generate a live Vertex AI thumbnail? This may incur charges.'))return;
    setNotice(null);
    try{
      const prompt=[composed,form.negativePrompt?'Avoid: '+form.negativePrompt:''].filter(Boolean).join('. ');
      const result=await generateThumb({prompt}).unwrap();
      if(!result?.thumbnail)throw Error('The API did not return a thumbnail.');
      set('thumbnail',result.thumbnail);
    }catch(error){notify('error',errorText(error));}
  }
  async function del(){
    try{
      await remove({kind:deleting.kind,id:deleting.id}).unwrap();
      if(form.id===deleting.id&&kind===deleting.kind)reset();
      if(deleting.kind==='styles'&&styleRows.length===1&&stylePage>1)setStylePage(p=>p-1);
      if(deleting.kind==='poses'&&poseRows.length===1&&posePage>1)setPosePage(p=>p-1);
      setDeleting(null);notify('success','Catalog item deleted.');
    }catch(error){notify('error',errorText(error));}
  }
  const field=(name,label,props={})=><TextField label={label} value={form[name]??''} onChange={e=>set(name,e.target.value)} {...props}/>;
  const choice=(name,label,choices=options[name])=><Choice label={label} value={form[name]} choices={choices} onChange={v=>set(name,v)} disabled={busy}/>;
  const flag=(name,label,numeric=false)=><FormControlLabel label={label} control={<Switch checked={numeric?Boolean(Number(form[name])):Boolean(form[name])} onChange={e=>set(name,numeric?Number(e.target.checked):e.target.checked)}/>}/>;
  const partial=(styles.currentData?.count||0)>styleRows.length||(poses.currentData?.count||0)>poseRows.length;
  return <>
    <PageHeader title="Style & Pose Creator" subtitle="Create, preview and manage your mobile app catalog in one workspace." action={<Button variant="outlined" disabled={busy} onClick={()=>{styles.refetch();poses.refetch();}}>Refresh catalog</Button>}/>
    <Box sx={{display:'grid',gridTemplateColumns:{xs:'repeat(2,minmax(0,1fr))',md:'repeat(4,minmax(0,1fr))'},gap:1.5,mb:2}}>
      {[
        ['Home Styles',styleRows.filter(x=>!Number(x.is_trending)).length,styles.currentData],
        ['3D / Trending',styleRows.filter(x=>Number(x.is_trending)).length,styles.currentData],
        ['Poses',poses.currentData?.count,poses.currentData],
        ['Active / Visible',all.filter(isVisible).length,styles.currentData&&poses.currentData]
      ].map(([label,count,ready])=><Card key={label}><CardContent sx={{p:1.5,'&:last-child':{pb:1.5}}}><Typography variant="caption" color="text.secondary">{label}</Typography><Typography variant="h5" color="secondary.light">{ready?count:'—'}</Typography></CardContent></Card>)}
    </Box>
    {partial&&<Typography variant="caption" color="text.secondary" display="block" mb={1}>Home, trending and active counts reflect the loaded batches; pose total is server-wide.</Typography>}
    <Box sx={{display:'grid',gridTemplateColumns:{xs:'minmax(0,1fr)',lg:'minmax(340px,5fr) minmax(0,7fr)'},gap:2,alignItems:'start'}}>
      <Card ref={editor} sx={{scrollMarginTop:90,minWidth:0}}><CardContent><Stack gap={1.5}>
        <ToggleButtonGroup fullWidth exclusive size="small" color="primary" value={kind} disabled={busy} onChange={(_,v)=>{if(v&&v!==kind&&(!form.id&&!form.name&&!form[key]||window.confirm('Switch type and clear the current editor?')))reset(v);}}>
          <ToggleButton value="styles">Style</ToggleButton><ToggleButton value="poses">Pose</ToggleButton>
        </ToggleButtonGroup>
        <CatalogTrendGenerator key={kind} kind={kind} names={(kind==='styles'?styleRows:poseRows).map(x=>x.name)} disabled={busy&&!trendBusy} onBusy={setTrendBusy} onUse={row=>open(row,kind)} onSaved={()=>{if(kind==='styles')setStylePage(1);else setPosePage(1);}}/>
        <Typography variant="h6">{form.id?'Edit '+title(kind):'Create '+title(kind)}</Typography>
        {notice&&<Alert severity={notice.severity} onClose={()=>setNotice(null)}>{notice.text}</Alert>}
        <Box component="form" onSubmit={save}>
          <Stack gap={1.5} component="fieldset" disabled={busy} sx={{border:0,p:0,m:0,minWidth:0}}>
            <Box sx={grid}>{field('name','Display name',{required:true,inputProps:{maxLength:300}})}<CategorySelect value={form.categoryId} name={form.category} disabled={busy} allowInactive={Boolean(form.id)} onChange={row=>setForm(old=>({...old,...categorySelection(row)}))}/></Box>
            <FormControlLabel label={Number(form.active)===1?'Active — available in active categories':'Inactive — hidden from app'} control={<Switch color="success" checked={Number(form.active)===1} disabled={busy} onChange={e=>set('active',Number(e.target.checked))}/>}/>
            {field(key,kind==='poses'?'Pose description':'Base prompt',{required:true,multiline:true,minRows:3,helperText:String(form[key]||'').length+' characters'})}
            {field('negativePrompt','Negative prompt (avoid)',{placeholder:'Blurry, watermark, distorted face'})}
            <Section title="Creative Direction (Lighting, Lens, Mood, Quality)" expanded>
              <Box sx={grid}>{choice('lighting','Lighting')}{choice('camera','Camera / shot')}{choice('mood','Color grading / mood')}{choice('qualityTier','Quality tier (metadata)')}</Box>
              <Typography variant="body2">Style strength · {Number(form.strength).toFixed(2)}</Typography>
              <Slider value={Number(form.strength)} min={0} max={1} step={.05} onChange={(_,v)=>set('strength',v)} aria-label="Style strength" valueLabelDisplay="auto" disabled={busy}/>
              <Typography variant="body2">Quality boosters</Typography>
              <Stack direction="row" gap={.6} flexWrap="wrap">{[...boosters,...form.boosters.filter(b=>!boosters.some(x=>x[0]===b)).map(b=>[b,b])].map(([value,label])=><Chip key={value} label={label} clickable disabled={busy} color={form.boosters.includes(value)?'secondary':'default'} variant={form.boosters.includes(value)?'filled':'outlined'} onClick={()=>set('boosters',form.boosters.includes(value)?form.boosters.filter(x=>x!==value):[...form.boosters,value])}/>)}</Stack>
              <Typography variant="body2">Composed final prompt</Typography>
              <Box sx={{bgcolor:'background.default',border:1,borderColor:'divider',p:1.5,borderRadius:2,whiteSpace:'pre-wrap',overflowWrap:'anywhere',fontSize:13,color:'text.secondary'}}>{composed||'Type a prompt or pick creative options above…'}</Box>
            </Section>
            {kind==='poses'&&<Section title="Pose-Specific Options" expanded>
              <Box sx={grid}>{field('theme','Theme')}{field('subjectCount','Subjects',{type:'number',inputProps:{min:1,max:20,step:1},onChange:e=>set('subjectCount',Number(e.target.value))})}{choice('faceFocus','Face focus')}</Box>
              <Stack direction="row" flexWrap="wrap">{flag('changeBg','Default: change background')}{flag('changeClothes','Default: change clothes')}</Stack>
            </Section>}
            <Section title="App Placement, Badge & Visibility">
              <Box sx={grid}>
                <TextField select label="Placement" value={Number(form.is_trending)} onChange={e=>set('is_trending',Number(e.target.value))}><MenuItem value={0}>Standard tab</MenuItem><MenuItem value={1}>3D / Trending</MenuItem></TextField>
                {choice('badge','Badge')}{field('sortOrder','Sort order',{type:'number',inputProps:{min:0,max:100000,step:1},onChange:e=>set('sortOrder',Number(e.target.value))})}
                <TextField select label="Status" value={form.status} onChange={e=>set('status',e.target.value)}>{['published','draft','archived'].map(x=><MenuItem key={x} value={x}>{x}</MenuItem>)}</TextField>
              </Box>
              <TextField label="Tags (comma separated)" value={form.tags.join(',')} onChange={e=>set('tags',e.target.value.split(','))}/>
              <Stack direction="row" flexWrap="wrap">{flag('is_pro','Premium only (PRO)',true)}</Stack>
            </Section>
            {field('thumbnail','Thumbnail URL or uploaded image',{required:true,placeholder:'Paste a URL, upload or generate'})}
            <Stack direction={{xs:'column',sm:'row'}} gap={1}>
              <Button fullWidth component="label" variant="outlined" startIcon={<UploadOutlined/>} disabled={busy}>Upload image<input hidden type="file" accept="image/png,image/jpeg,image/webp" onChange={upload}/></Button>
              <Button fullWidth variant="outlined" startIcon={<AutoAwesomeOutlined/>} disabled={busy} onClick={thumbnail}>{t.isLoading?'Generating…':'Generate thumbnail'}</Button>
            </Stack>
            <Typography variant="caption" color="text.secondary">Live app preview · saved thumbnails are normalized by the backend.</Typography>
            <Preview form={form} kind={kind}/>
            {busy&&<LinearProgress/>}
            <Stack direction="row" gap={1}><Button fullWidth variant="contained" type="submit" disabled={busy}>{form.id?'Update ':'Save '}{title(kind)}</Button><Button disabled={busy} onClick={()=>reset()}>Clear</Button></Stack>
          </Stack>
        </Box>
      </Stack></CardContent></Card>
      <Card sx={{minWidth:0}}><CardContent><Stack gap={2}>
        <Typography variant="h6">Catalog</Typography>
        <ToggleButtonGroup exclusive value={filter} onChange={(_,v)=>v&&setFilter(v)} size="small" color="primary" sx={{flexWrap:'wrap'}}><ToggleButton value="all">All</ToggleButton><ToggleButton value="home">Styles</ToggleButton><ToggleButton value="trending">3D</ToggleButton><ToggleButton value="poses">Poses</ToggleButton></ToggleButtonGroup>
        <ToggleButtonGroup exclusive value={activationFilter} onChange={(_,v)=>v&&setActivationFilter(v)} size="small" sx={{flexWrap:'wrap'}}><ToggleButton value="all">All statuses</ToggleButton><ToggleButton value="active">Active</ToggleButton><ToggleButton value="inactive">Inactive</ToggleButton></ToggleButtonGroup>
        <TextField label="Search name, category, tag or prompt" value={search} onChange={e=>setSearch(e.target.value)}/>
        <QueryState query={styles}/><QueryState query={poses}/>
        {notice&&<Alert severity={notice.severity} onClose={()=>setNotice(null)}>{notice.text}</Alert>}
        <Stack direction="row" alignItems="center" justifyContent="space-between"><Typography variant="caption" color="text.secondary">{visible.length} matching loaded items</Typography><Button size="small" disabled={!visible.length} onClick={()=>downloadJson(visible,'catalog-batch.json')}>Export batch</Button></Stack>
        {partial&&<Typography variant="caption" color="text.secondary">Search and filters apply to the loaded batches. Use the batch controls below to browse more.</Typography>}
        {!visible.length&&!styles.isFetching&&!poses.isFetching&&<Alert severity="info">No matching catalog items in these batches.</Alert>}
        <Box sx={{display:'grid',gridTemplateColumns:{xs:'minmax(0,1fr)',sm:'repeat(2,minmax(0,1fr))',xl:'repeat(3,minmax(0,1fr))'},gap:1.25}}>
          {visible.map(row=><Card key={row.kind+'-'+row.id} sx={{overflow:'hidden'}}>
            {row.thumbnail?<Box component="img" src={row.thumbnail} alt={row.name} loading="lazy" sx={{...imageBox,borderRadius:0}}/>:<Box sx={{...imageBox,display:'grid',placeItems:'center',bgcolor:'action.hover'}}><ImageOutlined/></Box>}
            <CardContent sx={{p:1.25,'&:last-child':{pb:1.25}}}><Stack gap={.75}>
              <Stack direction="row" gap={.5} flexWrap="wrap"><Chip size="small" label={row.kind==='poses'?'Pose':Number(row.is_trending)?'3D':'Style'}/>{!!Number(row.is_pro)&&<Chip size="small" color="secondary" label="PRO"/>}</Stack>
              <Typography fontWeight={700} sx={{overflowWrap:'anywhere'}}>{row.name}</Typography><Typography variant="caption" color="text.secondary">{row.category} · {row.status||'published'}</Typography>
              <CatalogActivation row={row} disabled={busy||styles.isFetching||poses.isFetching} onChange={active=>changeActivation(row,active)}/>
              <Stack direction="row" gap={.25} flexWrap="wrap"><Button size="small" disabled={busy} onClick={()=>open(row)}>Edit</Button><Button size="small" disabled={busy} onClick={()=>open({...row,id:undefined,name:row.name+' copy'})}>Duplicate</Button><Button size="small" color="error" disabled={busy} onClick={()=>{setNotice(null);setDeleting(row);}}>Delete</Button></Stack>
            </Stack></CardContent>
          </Card>)}
        </Box>
        {filter!=='poses'&&<Pager name="Styles" query={styles} page={stylePage} setPage={setStylePage}/>}
        {(filter==='all'||filter==='poses')&&<Pager name="Poses" query={poses} page={posePage} setPage={setPosePage}/>}
      </Stack></CardContent></Card>
    </Box>
    <Dialog open={Boolean(deleting)} onClose={()=>!busy&&setDeleting(null)}><DialogTitle>Delete {deleting&&title(deleting.kind)}?</DialogTitle><DialogContent><Typography>{deleting?.name} will be removed from MongoDB.</Typography>{notice?.severity==='error'&&<Alert severity="error" sx={{mt:1}}>{notice.text}</Alert>}</DialogContent><DialogActions><Button disabled={busy} onClick={()=>setDeleting(null)}>Cancel</Button><Button disabled={busy} color="error" onClick={del}>Delete</Button></DialogActions></Dialog>
  </>;
}
