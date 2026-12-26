import {useRef,useState} from 'react';
import {Alert,Box,Button,Card,CardContent,Checkbox,Chip,Dialog,DialogActions,DialogContent,DialogTitle,FormControlLabel,LinearProgress,Stack,TextField,Typography} from '@mui/material';
import {ContentCopyOutlined,OpenInNewOutlined,SaveOutlined,RefreshOutlined,PublishOutlined} from '@mui/icons-material';
import {useSaveLegalDraftMutation,usePublishLegalMutation} from '../api/legalApi';
import {draftPayload,fromDocument,insertFormat,MAX_BODY,publicLink,sameForm} from '../utils/legalFields';
import LegalPreview from './LegalPreview';
import LegalHistory from './LegalHistory';
import {errorText} from '../../../api/baseApi';

export default function LegalEditor({initial,query,onLock,onNotice}){
  const [doc,setDoc]=useState(initial),[form,setForm]=useState(()=>fromDocument(initial)),[error,setError]=useState(''),[confirm,setConfirm]=useState(false),[preview,setPreview]=useState(false),[refreshing,setRefreshing]=useState(false);
  const [saveDraft,s]=useSaveLegalDraftMutation(),[publish,p]=usePublishLegalMutation();
  const input=useRef(null);
  const busy=s.isLoading||p.isLoading||refreshing;
  const dirty=!sameForm(form,fromDocument(doc));
  const set=(key,value)=>{const next={...form,[key]:value};setForm(next);onLock(!sameForm(next,fromDocument(doc)));};
  const sync=next=>{setDoc(next);setForm(fromDocument(next));setError('');onLock(false);};
  const link=doc.publishedVersion?publicLink(doc.publicPath,import.meta.env.VITE_PUBLIC_LEGAL_BASE_URL,window.location.origin):'';
  const canSave=!!form.title.trim()&&!!form.body.trim()&&!busy;
  function format(kind){
    const field=input.current;
    const next=insertFormat(form.body,field?.selectionStart??form.body.length,field?.selectionEnd??form.body.length,kind);
    if(next.text.length>MAX_BODY)return;
    set('body',next.text);requestAnimationFrame(()=>{field?.focus();field?.setSelectionRange(next.cursor,next.cursor);});
  }
  async function refresh(){
    if(busy)return;
    if(dirty&&!window.confirm('Discard unsaved changes and load the latest version?'))return;
    setRefreshing(true);onLock(true,true);setError('');
    try{const next=await query.refetch().unwrap();sync(next);}
    catch(e){setError(errorText(e));onLock(dirty);}
    finally{setRefreshing(false);}
  }
  async function save(){
    if(!canSave)return;
    setError('');
    try{
      const body=draftPayload(form,doc.revision,doc.acceptanceAllowed);
      onLock(true,true);
      sync(await saveDraft({slug:doc.slug,...body}).unwrap());
      onNotice('success','Draft saved. Public content is unchanged.');
    }catch(e){setError(errorText(e));onLock(dirty);}
  }
  async function publishNow(){
    if(busy||dirty||!doc.hasDraft)return;
    setError('');onLock(true,true);
    try{
      sync(await publish({slug:doc.slug,revision:doc.revision}).unwrap());
      setConfirm(false);onNotice('success','Document published. Public page is now updated.');
    }catch(e){setConfirm(false);setError(errorText(e));onLock(false);}
  }
  async function copy(){
    try{await navigator.clipboard.writeText(link);onNotice('success','Public link copied.');}
    catch{onNotice('error','Clipboard unavailable. Open the public page and copy its address.');}
  }
  function useVersion(v){
    if(dirty&&!window.confirm('Replace your unsaved changes with this historical version?'))return false;
    setForm({title:v.title,body:v.body,changeNote:'Restore published version '+v.version,requiresAcceptance:!!v.requiresAcceptance&&doc.acceptanceAllowed});onLock(true);
    return true;
  }
  return <Stack gap={2}>
    {error&&<Alert severity="error" action={<Button type="button" onClick={refresh} disabled={busy}>Reload</Button>}>{error}</Alert>}
    {busy&&<LinearProgress/>}
    <Card><CardContent><Stack gap={1.5}>
      <Stack direction="row" gap={1} flexWrap="wrap" alignItems="center">
        <Box flex={1} minWidth={0}>
          <Typography variant="h5">{doc.title}</Typography>
          <Typography variant="caption" color="text.secondary">Revision {doc.revision} · {doc.publishedVersion?'Published v'+doc.publishedVersion:'Not published'}</Typography>
        </Box>
        {doc.hasDraft&&<Chip label="Saved draft" size="small" variant="outlined" color="warning"/>}
        {dirty&&<Chip label="Unsaved edits" size="small" variant="outlined"/>}
      </Stack>
      {doc.publishedVersion?<Stack gap={1}>
        <Typography variant="body2">Effective: {new Date(doc.effectiveAt).toLocaleString()} · UTC timestamp stored</Typography>
        {doc.acceptanceCount!==null&&<Typography variant="body2">Recorded acceptances for this version: {doc.acceptanceCount}</Typography>}
        {link&&<><TextField label="Public URL" value={link} slotProps={{input:{readOnly:true}}}/><Stack direction="row" gap={1} flexWrap="wrap"><Button type="button" startIcon={<ContentCopyOutlined/>} onClick={copy}>Copy URL</Button><Button component="a" href={link} target="_blank" rel="noopener noreferrer" startIcon={<OpenInNewOutlined/>}>Open published page</Button></Stack></>}
        {!import.meta.env.VITE_PUBLIC_LEGAL_BASE_URL&&<Typography variant="caption" color="text.secondary">Uses the current host. Set VITE_PUBLIC_LEGAL_BASE_URL to the deployed public HTTPS origin before sharing production links.</Typography>}
      </Stack>:<Alert severity="info">Public URL will become available after the first publication. No legal content is live yet.</Alert>}
    </Stack></CardContent></Card>
    <Box sx={{display:'grid',gridTemplateColumns:{xs:'minmax(0,1fr)',xl:'minmax(0,3fr) minmax(0,2fr)'},gap:2,alignItems:'start'}}>
      <Card sx={{minWidth:0}}><CardContent><Stack gap={1.5}>
        <Typography variant="h6">Draft editor</Typography>
        <TextField label="Document title" value={form.title} onChange={e=>set('title',e.target.value)} disabled={busy} inputProps={{maxLength:160}} required/>
        <Stack direction="row" gap={.5} flexWrap="wrap">
          {['heading','bold','list'].map((kind,i)=><Button key={kind} type="button" size="small" variant="outlined" disabled={busy} onMouseDown={e=>e.preventDefault()} onClick={()=>format(kind)}>{['Heading','Bold','Bullet list'][i]}</Button>)}
        </Stack>
        <TextField label="Document content" inputRef={input} value={form.body} onChange={e=>set('body',e.target.value)} disabled={busy} multiline minRows={12} maxRows={30} required inputProps={{maxLength:MAX_BODY}} helperText={form.body.length.toLocaleString()+' / '+MAX_BODY.toLocaleString()+' characters · # headings, **bold**, - bullets'}/>
        <TextField label="Internal change note" value={form.changeNote} onChange={e=>set('changeNote',e.target.value)} disabled={busy} multiline minRows={2} inputProps={{maxLength:1000}} helperText="Recorded with the published version; not shown on the public page."/>
        {doc.acceptanceAllowed?<FormControlLabel label="Request explicit user agreement for this version" control={<Checkbox disabled={busy} checked={form.requiresAcceptance} onChange={e=>set('requiresAcceptance',e.target.checked)}/>}/>:<Typography variant="caption" color="text.secondary">Informational document · no agreement checkbox.</Typography>}
        {doc.acceptanceAllowed&&<Typography variant="caption" color="text.secondary">Records agreement when the mobile client submits acceptance. Does not block app access by itself.</Typography>}
        <Stack direction="row" gap={1} flexWrap="wrap">
          <Button type="button" startIcon={<RefreshOutlined/>} disabled={busy} onClick={refresh}>Reload</Button>
          <Button type="button" variant="outlined" onClick={()=>setPreview(true)}>Preview</Button>
          <Button type="button" variant="contained" startIcon={<SaveOutlined/>} disabled={!canSave||(!dirty&&doc.hasDraft)} onClick={save}>{s.isLoading?'Saving…':'Save draft'}</Button>
          <Button type="button" color="secondary" variant="contained" startIcon={<PublishOutlined/>} disabled={busy||dirty||!doc.hasDraft} onClick={()=>setConfirm(true)}>Publish saved draft</Button>
        </Stack>
        {dirty&&<Typography variant="caption" color="text.secondary">Save your changes before publishing.</Typography>}
      </Stack></CardContent></Card>
      <Stack gap={2} minWidth={0}>
        <LegalPreview document={form} caption="Live draft preview"/>
        <Card><CardContent><LegalHistory document={doc} onUse={useVersion} disabled={busy}/></CardContent></Card>
      </Stack>
    </Box>
    <Dialog open={confirm} onClose={()=>!busy&&setConfirm(false)}>
      <DialogTitle>Publish version {(doc.publishedVersion||0)+1}?</DialogTitle>
      <DialogContent><Stack gap={1.5}><Alert severity="warning">This replaces the public document immediately and records an immutable published version.</Alert><Typography>Confirm the legal content is accurate, reviewed and ready for users. The effective date will be the publication time.</Typography>{form.requiresAcceptance&&<Typography>Users who accepted older versions will be shown as not yet accepted for this version.</Typography>}</Stack></DialogContent>
      <DialogActions><Button disabled={busy} onClick={()=>setConfirm(false)}>Cancel</Button><Button color="secondary" variant="contained" disabled={busy||dirty||!doc.hasDraft} onClick={publishNow}>{p.isLoading?'Publishing…':'Confirm publication'}</Button></DialogActions>
    </Dialog>
    <Dialog open={preview} onClose={()=>setPreview(false)} fullWidth maxWidth="md" scroll="paper">
      <DialogTitle>Unpublished draft preview</DialogTitle><DialogContent dividers><LegalPreview document={form}/></DialogContent><DialogActions><Button onClick={()=>setPreview(false)}>Close</Button></DialogActions>
    </Dialog>
  </Stack>;
}
