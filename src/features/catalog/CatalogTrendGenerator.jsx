import CategorySelect from '../categories/CategorySelect';
import PresetChoice from '../select-options/PresetChoice';
import {useState} from 'react';
import {Alert,Autocomplete,Box,Button,Card,Checkbox,FormControlLabel,LinearProgress,Stack,TextField,Typography} from '@mui/material';
import {AutoAwesomeOutlined} from '@mui/icons-material';
import {useGenerateTrendMutation} from '../trend-creator/trendApi';
import {useCreateItemMutation} from './catalogApi';
import {readImage} from './catalogFields';
import {payload,toForm} from './workspaceFields';
import {errorText} from '../../api/baseApi';

export default function CatalogTrendGenerator({kind,names,disabled,presetData,presetsLoading,onBusy,onUse,onSaved}) {
  const [region,setRegion]=useState('Global'),[niche,setNiche]=useState(''),[categoryId,setCategoryId]=useState(null),[count,setCount]=useState(1),[reference,setReference]=useState(''),[autoSave,setAutoSave]=useState(false),[items,setItems]=useState([]),[saved,setSaved]=useState({}),[notice,setNotice]=useState(null),[working,setWorking]=useState(false);
  const [generate]=useGenerateTrendMutation(),[create]=useCreateItemMutation();
  const busy=disabled||working;
  const mark=v=>{setWorking(v);onBusy(v);};
  async function saveBatch(rows,indices) {
    const errors=[];let successes=0;
    for(const i of indices){
      try{
        if(!rows[i].categoryId)throw Error('Generated item has no master category.');
        const persisted=await create({kind,body:payload(toForm(rows[i],kind),kind)}).unwrap();
        setItems(old=>old.map((item,j)=>j===i?{...item,id:persisted.id,thumbnail:persisted.thumbnail}:item));
        setSaved(old=>({...old,[i]:true}));successes++;
      }catch(error){errors.push((rows[i].name||'Item '+(i+1))+': '+errorText(error));}
    }
    if(successes)onSaved();
    setNotice(errors.length?{severity:'error',text:successes+' saved. '+errors.join('; ')}:{severity:'success',text:successes+' saved with thumbnail URLs.'});
  }
  async function run(){
    if(!window.confirm('Generate '+count+' live Vertex AI concepts with thumbnails? '+(autoSave?'Successful thumbnails will be uploaded to public R2 and their URLs saved automatically. ':'')+'This may incur charges.'))return;
    mark(true);setNotice(null);setItems([]);setSaved({});
    try{
      const result=await generate({kind:kind==='poses'?'pose':'style',region:region.trim()||'Global',niche:niche.trim()||'general',...(categoryId?{categoryId}:{}),count,referenceImage:reference,autoGenerateThumb:true,existingNames:names}).unwrap();
      if(!result?.success)throw Error(result?.message||'Trend generation failed.');
      const rows=(result.items||[result.data]).filter(Boolean);
      if(!rows.length)throw Error('No generated items returned.');
      setItems(rows);
      if(autoSave)await saveBatch(rows,rows.map((_,i)=>i));
    }catch(error){setNotice({severity:'error',text:errorText(error)});}finally{mark(false);}
  }
  async function save(indices){
    if(!indices.length||!window.confirm('Save '+indices.length+' generated item(s) with public thumbnail URLs?'))return;
    mark(true);try{await saveBatch(items,indices);}finally{mark(false);}
  }
  async function upload(e){
    const file=e.target.files?.[0];e.target.value='';if(!file)return;
    mark(true);try{setReference(await readImage(file));}catch(error){setNotice({severity:'error',text:errorText(error)});}finally{mark(false);}
  }
  return <Card sx={{p:1.5,borderColor:'rgba(155,92,255,.45)',background:'linear-gradient(135deg,rgba(123,44,250,.17),rgba(204,114,245,.04))'}}>
    <Stack gap={1.25}>
      <Stack direction="row" alignItems="center" gap={.75}><AutoAwesomeOutlined color="secondary" fontSize="small"/><Typography fontWeight={700} variant="body2">AI Unique Generator</Typography></Stack>
      <Typography variant="caption" color="text.secondary">Vertex AI concepts · thumbnails stay as previews until saved. Save uploads to public R2 and stores the URL. Not live market research.</Typography>
      <Box sx={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:1}}><PresetChoice data={presetData} group="region" label="Region" value={region} disabled={busy} loading={presetsLoading} onChange={setRegion}/><TextField label="Niche (optional)" value={niche} disabled={busy} onChange={e=>setNiche(e.target.value)}/></Box>
      <Stack direction="row" gap={1} alignItems="center"><CategorySelect categoryType={kind==='poses'?2:1} value={categoryId} onChange={row=>setCategoryId(row?.id??null)} required={false} label="Category (auto if empty)" disabled={busy} sx={{flex:1,minWidth:0}}/><Stack direction="row" alignItems="center"><Button size="small" disabled={busy||count<=1} onClick={()=>setCount(x=>x-1)} sx={{minWidth:30}}>−</Button><Typography aria-label="Generation count">{count}</Typography><Button size="small" disabled={busy||count>=10} onClick={()=>setCount(x=>x+1)} sx={{minWidth:30}}>+</Button></Stack></Stack>
      <Stack direction="row" gap={1}><Button component="label" size="small" variant="outlined" disabled={busy}>From reference image (optional)<input hidden type="file" accept="image/png,image/jpeg,image/webp" onChange={upload}/></Button>{reference&&<Button size="small" disabled={busy} onClick={()=>setReference('')}>Clear</Button>}</Stack>
      {reference&&<Box component="img" src={reference} alt="Reference" sx={{width:58,height:58,objectFit:'cover',borderRadius:1}}/>}
      <Stack direction={{xs:'column',sm:'row'}} alignItems={{sm:'center'}} gap={.5}><Button variant="contained" size="small" disabled={busy} onClick={run} sx={{flex:1}}>Auto-create trending</Button><FormControlLabel label="Auto-save" control={<Checkbox size="small" checked={autoSave} disabled={busy} onChange={e=>setAutoSave(e.target.checked)}/>}/></Stack>
      {working&&<LinearProgress/>}{notice&&<Alert severity={notice.severity}>{notice.text}</Alert>}
      {items.length>0&&<>
        <Stack direction="row" justifyContent="space-between" alignItems="center"><Typography variant="body2">Generated batch ({items.length})</Typography><Button size="small" disabled={busy||items.every((_,i)=>saved[i])} onClick={()=>save(items.map((_,i)=>i).filter(i=>!saved[i]))}>Save all</Button></Stack>
        {items.map((item,i)=><Card key={i} sx={{p:1}}><Stack direction="row" gap={1}>{item.thumbnail&&<Box component="img" src={item.thumbnail} alt="" sx={{width:60,height:60,borderRadius:1,objectFit:'cover'}}/>}<Box flex={1} minWidth={0}><Typography fontWeight={650} variant="body2">{item.name}</Typography><Typography variant="caption" color="text.secondary" sx={{overflowWrap:'anywhere'}}>{item.trendReason||item.category}</Typography><Stack direction="row" flexWrap="wrap"><Button size="small" disabled={busy||saved[i]} onClick={()=>onUse({...item,id:undefined})}>Use</Button><Button size="small" disabled={busy||saved[i]} onClick={()=>save([i])}>{saved[i]?'Saved':'Save'}</Button>{saved[i]&&/^https?:\/\//i.test(item.thumbnail||'')&&<Button size="small" href={item.thumbnail} target="_blank" rel="noopener noreferrer">Open saved image</Button>}</Stack></Box></Stack></Card>)}
      </>}
    </Stack>
  </Card>;
}
