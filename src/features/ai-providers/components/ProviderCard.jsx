import {useState} from 'react';
import {Alert,Box,Button,Card,CardContent,Checkbox,Chip,Divider,FormControlLabel,FormGroup,LinearProgress,MenuItem,Stack,Switch,TextField,Typography} from '@mui/material';
import {CloudOutlined,ScienceOutlined} from '@mui/icons-material';
import {LIMIT_FIELDS,usageView} from '../utils/providerFields';
const grid={display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%, 175px),1fr))',gap:1.25,minWidth:0};
const statusColor=s=>s==='RESPONDING'?'success':s==='COOLDOWN'?'warning':s==='QUARANTINED'?'error':'default';
const fmt=n=>Number(n||0).toLocaleString();
export default function ProviderCard({source,form,metrics,disabled,masterEnabled,onChange,onProbe,probing}){
 const [model,setModel]=useState('');
 const health=metrics?.health||source.health||{},usage=usageView(metrics?.usage||source.usage);
 const selected=source.models.includes(model)?model:source.models[0]||'';
 const cap=Number(source.dailyLimit)||1;
 return <Card sx={{minWidth:0,borderColor:form.enabled?'primary.main':'divider'}}>
  <CardContent><Stack gap={1.5}>
   <Stack direction="row" alignItems="flex-start" gap={1.25}>
    <CloudOutlined color={form.enabled?'primary':'disabled'} sx={{fontSize:30,mt:.5}}/>
    <Box flex={1} minWidth={0}>
     <Typography variant="h6" sx={{overflowWrap:'anywhere'}}>{source.label}</Typography>
     <Typography variant="caption" color="text.secondary" sx={{overflowWrap:'anywhere'}}>{source.project} · {source.location} · {source.id}</Typography>
     <Stack direction="row" gap={.5} flexWrap="wrap" mt={.75}>
      <Chip size="small" variant="outlined" label={source.credentialReady?'Credential registered':'Credential unavailable'} color={source.credentialReady?'success':'error'}/>
      <Chip size="small" variant="outlined" label={health.status||'UNTESTED'} color={statusColor(health.status)}/>
      {!source.enabled&&<Chip size="small" label="Saved: disabled" variant="outlined"/>}
     </Stack>
    </Box>
   </Stack>
   {!source.credentialReady&&<Alert severity="warning">Check the server manifest and service account file, then restart the backend. No credentials are accepted through this page.</Alert>}
   {source.reviewRequired&&<Alert severity="warning">Registered identity or model list changed. Review settings before enabling.</Alert>}
   <FormControlLabel control={<Switch checked={form.enabled} disabled={disabled||(!source.credentialReady&&!form.enabled)} onChange={e=>onChange('enabled',e.target.checked)}/>} label="Accept new routed calls"/>
   <Typography variant="caption" color="text.secondary">Disabling stops new selections after saving; existing in-flight calls can finish.</Typography>
   <Box sx={grid}>{LIMIT_FIELDS.map(([key,label,min,max])=><TextField key={key} label={label} type="number" value={form[key]} disabled={disabled} inputProps={{min,max,step:1}} onChange={e=>onChange(key,e.target.value===''?'':Number(e.target.value))}/>)}</Box>
   <Typography variant="subtitle2">Allowed model subset</Typography>
   <FormGroup sx={{...grid,gap:.25}}>{source.allowedModels.map(name=><FormControlLabel key={name} sx={{m:0,alignItems:'flex-start',minWidth:0,'& .MuiFormControlLabel-label':{overflowWrap:'anywhere',fontSize:13,pt:1.1}}} control={<Checkbox size="small" checked={form.models.includes(name)} disabled={disabled} onChange={e=>onChange('models',e.target.checked?[...form.models,name]:form.models.filter(m=>m!==name))}/>} label={name}/>)}</FormGroup>
   <Divider/>
   <Stack gap={.75}>
    <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap"><Typography fontWeight={650} variant="body2">Today's provider attempts</Typography><Typography variant="caption" color="text.secondary">{fmt(usage.attempts)} / {fmt(cap)} saved cap</Typography></Stack>
    <LinearProgress variant="determinate" value={Math.min(100,usage.attempts/cap*100)} color={usage.attempts>=cap?'warning':'primary'}/>
    <Box sx={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:1}}>
     {[['Returned',fmt(usage.returned)],['Failed',fmt(usage.failed)],['No recorded outcome',fmt(usage.incomplete)],['Avg completed latency',usage.avgMs===null?'—':fmt(usage.avgMs)+' ms'],['Probe attempts',fmt(usage.probes)],['Fallback attempts',fmt(usage.fallbackAttempts)],['Active · this process',fmt(health.active)],['Last outcome',health.lastCode||'—']].map(([label,value])=><Box key={label} sx={{minWidth:0}}><Typography variant="caption" color="text.secondary">{label}</Typography><Typography variant="body2" fontWeight={650} sx={{overflowWrap:'anywhere'}}>{value}</Typography></Box>)}
    </Box>
    {health.cooldownUntil>Date.now()&&<Typography variant="caption" color="warning.main">Cooldown until {new Date(health.cooldownUntil).toLocaleTimeString()}</Typography>}
    {health.lastAt!==null&&health.lastAt!==undefined&&<Typography variant="caption" color="text.secondary">Last local outcome: {new Date(health.lastAt).toLocaleString()}</Typography>}
   </Stack>
   <Divider/>
   <Typography variant="subtitle2">Direct connection probe</Typography>
   <Stack direction={{xs:'column',sm:'row'}} gap={1} alignItems={{sm:'flex-start'}}>
    <TextField select label="Saved model to test" value={selected} onChange={e=>setModel(e.target.value)} disabled={disabled||!source.credentialReady}>{source.models.map(m=><MenuItem key={m} value={m}>{m}</MenuItem>)}</TextField>
    <Button type="button" variant="outlined" startIcon={<ScienceOutlined/>} disabled={disabled||!masterEnabled||!source.credentialReady||!selected} onClick={()=>onProbe(source,selected)} sx={{minHeight:40,flexShrink:0}}>{probing?'Testing…':'Test provider'}</Button>
   </Stack>
   <Typography variant="caption" color="text.secondary">Uses a fixed non-user prompt; may incur charges and counts toward saved limits. No fallback during a probe.</Typography>
  </Stack></CardContent>
 </Card>;
}
