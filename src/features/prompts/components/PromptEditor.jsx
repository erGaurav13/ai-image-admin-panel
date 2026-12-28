import {useState} from 'react';
import {Accordion,AccordionDetails,AccordionSummary,Alert,Box,Button,Checkbox,Dialog,DialogActions,DialogContent,DialogTitle,FormControlLabel,LinearProgress,MenuItem,Stack,TextField,Typography,useMediaQuery} from '@mui/material';
import {useTheme} from '@mui/material/styles';
import {ExpandMore,SaveOutlined} from '@mui/icons-material';
import CategorySelect from '../../categories/CategorySelect';
import {categorySelection} from '../../categories/categoryFields';
import {useSelectOptions} from '../../select-options/selectOptionsApi';
import PresetChoice from '../../select-options/PresetChoice';
import BoosterChoices from '../../select-options/BoosterChoices';
import SelectOptionsState from '../../select-options/SelectOptionsState';
import ThumbnailMediaControls from '../../media/components/ThumbnailMediaControls';
import {useGenerateThumbnailMutation} from '../../catalog/catalogApi';
import {errorText} from '../../../api/baseApi';
import {changedPromptFields,preparePrompt,promptKey} from '../promptLibraryFields';
import PromptImage from './PromptImage';

const grid={display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%, 190px),1fr))',gap:1.25,minWidth:0};
function Section({title,children}){
  return <Accordion disableGutters sx={{border:1,borderColor:'divider',borderRadius:'8px!important','&:before':{display:'none'}}}>
    <AccordionSummary expandIcon={<ExpandMore/>}><Typography fontWeight={650} variant="body2">{title}</Typography></AccordionSummary>
    <AccordionDetails><Stack gap={1.5}>{children}</Stack></AccordionDetails>
  </Accordion>;
}
export default function PromptEditor({kind,initial,original,onClose,onSave,onBusy}){
  const [form,setForm]=useState(()=>preparePrompt(initial,kind)),[dirty,setDirty]=useState(false),[uploading,setUploading]=useState(false),[saving,setSaving]=useState(false),[error,setError]=useState('');
  const presets=useSelectOptions(),[generateThumb,g]=useGenerateThumbnailMutation();
  const small=useMediaQuery(useTheme().breakpoints.down('sm'));
  const pose=kind==='poses',key=promptKey(kind),busy=uploading||saving||g.isLoading;
  const set=(k,v)=>{setDirty(true);setForm(f=>({...f,[k]:v}));};
  function close(){if(busy)return;if(!dirty||window.confirm('Discard unsaved changes?'))onClose();}
  async function save(e){
    e.preventDefault();if(busy)return;setError('');
    let body;try{body=changedPromptFields(form,original,kind);}catch(e){setError(errorText(e));return;}
    if(original&&!Object.keys(body).length){onClose();return;}
    setSaving(true);onBusy(true);
    try{await onSave(body,original?.id);}
    catch(e){setError(errorText(e));}
    finally{setSaving(false);onBusy(false);}
  }
  async function thumb(){
    if(busy)return;
    const prompt=String(form[key]||'').trim();
    if(!prompt){setError('Enter a prompt first.');return;}
    if(!window.confirm('Generate a live Vertex AI thumbnail? This may incur charges.'))return;
    setError('');onBusy(true);
    try{
      const extra=[form.lighting,form.camera,form.mood,...form.boosters].filter(Boolean).filter(v=>!prompt.includes(v));
      const result=await generateThumb({prompt:[prompt,...extra,form.negativePrompt?'Avoid: '+form.negativePrompt:''].filter(Boolean).join('. ')}).unwrap();
      if(!result.thumbnail)throw Error('No thumbnail returned.');
      set('thumbnail',result.thumbnail);
    }catch(e){setError(errorText(e));}
    finally{onBusy(false);}
  }
  const field=(k,label,props={})=><TextField label={label} value={form[k]??''} onChange={e=>set(k,e.target.value)} disabled={busy} {...props}/>;
  const choice=(k,label)=><PresetChoice data={presets.data} group={k} label={label} value={form[k]} onChange={v=>set(k,v)} disabled={busy} loading={presets.isLoading}/>;
  const check=(k,label,numeric=false)=><FormControlLabel label={label} control={<Checkbox disabled={busy} checked={numeric?Number(form[k])===1:Boolean(form[k])} onChange={e=>set(k,numeric?Number(e.target.checked):e.target.checked)}/>}/>;
  return <Dialog open fullScreen={small} fullWidth maxWidth="lg" scroll="paper" onClose={close} aria-labelledby="prompt-editor-title">
    <Box component="form" onSubmit={save} sx={{display:'flex',flexDirection:'column',minHeight:0,overflow:'hidden'}}>
      <DialogTitle id="prompt-editor-title">{original?'Edit':'Create'} {pose?'pose':'style'} prompt<Typography variant="caption" color="text.secondary" display="block">Changes update the mobile catalog. Creative metadata does not silently rewrite the stored prompt.</Typography></DialogTitle>
      <DialogContent dividers sx={{p:{xs:1.5,sm:2.5},minHeight:0}}>
        <Stack gap={2}>
          {error&&<Alert severity="error" onClose={()=>setError('')}>{error}</Alert>}
          <SelectOptionsState query={presets}/>
          <Box sx={{display:'grid',gridTemplateColumns:{xs:'minmax(0,1fr)',md:'minmax(0,3fr) minmax(260px,2fr)'},gap:2,alignItems:'start'}}>
            <Stack gap={1.5} minWidth={0}>
              <Typography variant="subtitle2">Prompt details</Typography>
              {field('name','Display name',{required:true,inputProps:{maxLength:300}})}
              <CategorySelect categoryType={pose?2:1} value={form.categoryId} name={form.category} allowInactive={Boolean(original)} disabled={busy} onChange={row=>{setDirty(true);setForm(f=>({...f,...categorySelection(row)}));}}/>
              {field(key,pose?'Pose description':'Full prompt',{required:true,multiline,minRows:7,maxRows:16,inputProps:{maxLength:16000},helperText:String(form[key]||'').length.toLocaleString()+' / 16,000 characters'})}
              {field('negativePrompt','Negative prompt',{multiline,minRows:2,inputProps:{maxLength:16000}})}
              <Section title="Creative presets & tags">
                <Box sx={grid}>{choice('lighting','Lighting')}{choice('camera','Camera')}{choice('mood','Mood / color')}{choice('qualityTier','Quality tier (metadata)')}</Box>
                <BoosterChoices data={presets.data} value={form.boosters} onChange={v=>set('boosters',v)} disabled={busy}/>
                <TextField label="Custom boosters (comma separated)" value={form.boosters.join(',')} disabled={busy} onChange={e=>set('boosters',e.target.value.split(','))}/>
                <TextField label="Tags (comma separated)" value={form.tags.join(',')} disabled={busy} onChange={e=>set('tags',e.target.value.split(','))}/>
                {field('strength','Strength',{type:'number',inputProps:{min:0,max:1,step:.05}})}
              </Section>
              {pose&&<Section title="Pose-specific settings"><Box sx={grid}>{choice('theme','Theme')}{choice('faceFocus','Face focus')}{field('subjectCount','Subjects',{type:'number',inputProps:{min:1,max:20,step:1}})}</Box><Stack direction="row" flexWrap="wrap">{check('changeBg','Change background')}{check('changeClothes','Change clothes')}</Stack></Section>}
              <Section title="Placement, access & visibility">
                <Box sx={grid}>{choice('badge','Badge')}{field('sortOrder','Sort order',{type:'number',inputProps:{min:0,max:100000,step:1}})}
                  <TextField select label="Status (metadata)" value={form.status||'published'} disabled={busy} onChange={e=>set('status',e.target.value)}>{['published','draft','archived'].map(v=><MenuItem key={v} value={v}>{v}</MenuItem>)}</TextField>
                </Box>
                <Stack direction="row" flexWrap="wrap">{check('active','Active',true)}{check('is_pro','Premium',true)}{check('is_trending','Trending',true)}</Stack>
                <Typography variant="caption" color="text.secondary">App visibility depends on item and category activation, not the draft status field alone.</Typography>
              </Section>
            </Stack>
            <Stack gap={1.5} minWidth={0}>
              <Typography variant="subtitle2">Thumbnail & app preview</Typography>
              <PromptImage row={form} large/>
              <Typography fontWeight={700} sx={{overflowWrap:'anywhere'}}>{form.name||'Untitled prompt'}</Typography>
              {field('thumbnail','Thumbnail URL or data URI',{required:true,multiline:true,maxRows:2,helperText:'Upload to R2, choose existing media, or generate an AI thumbnail.'})}
              <ThumbnailMediaControls context={pose?'POSE_THUMBNAIL':'STYLE_THUMBNAIL'} disabled={busy} onBusy={v=>{setUploading(v);onBusy(v);}} onChange={url=>set('thumbnail',url)} onGenerate={thumb} generating={g.isLoading}/>
            </Stack>
          </Box>
          {busy&&<LinearProgress/>}
        </Stack>
      </DialogContent>
      <DialogActions sx={{p:1.5,gap:.5,flexWrap:'wrap'}}>
        <Button type="button" disabled={busy} onClick={close}>Cancel</Button>
        <Button type="submit" variant="contained" startIcon={<SaveOutlined/>} disabled={busy}>{saving?'Saving…':original?'Save changes':'Create prompt'}</Button>
      </DialogActions>
    </Box>
  </Dialog>;
}
