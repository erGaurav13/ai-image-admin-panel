import {useState} from 'react';
import {Alert,Box,Button,Card,CardContent,MenuItem,Stack,TextField,Typography} from '@mui/material';
import {useLazyCheckAppVersionQuery} from './appVersionApi';
import {errorText} from '../../api/baseApi';
import {semver} from './versionFields';
export default function VersionCheck(){
 const [platform,setPlatform]=useState('android'),[version,setVersion]=useState(''),[result,setResult]=useState(null),[error,setError]=useState('');
 const [check,q]=useLazyCheckAppVersionQuery();
 async function run(e){e.preventDefault();setError('');setResult(null);try{if(!semver.test(version.trim()))throw Error('Enter a version in MAJOR.MINOR.PATCH format.');setResult(await check({appType:'USER',platform,version:version.trim()},false).unwrap());}catch(e){setError(errorText(e));}}
 return <Card><CardContent><Stack gap={2}>
  <Typography variant="h6">Test saved mobile version policy</Typography>
  <Typography variant="body2" color="text.secondary">Calls the public check API. Unsaved form edits are not included.</Typography>
  <Stack component="form" direction={{xs:'column',sm:'row'}} gap={1.5} onSubmit={run}>
   <TextField select label="Platform" value={platform} onChange={e=>{setPlatform(e.target.value);setResult(null);}} sx={{minWidth:130}} disabled={q.isFetching}><MenuItem value="android">Android</MenuItem><MenuItem value="ios">iOS</MenuItem></TextField>
   <TextField fullWidth label="Installed version" required value={version} onChange={e=>{setVersion(e.target.value);setResult(null);}} placeholder="1.2.0" disabled={q.isFetching}/>
   <Button variant="outlined" type="submit" disabled={q.isFetching}>{q.isFetching?'Checking…':'Check'}</Button>
  </Stack>
  {error&&<Alert severity="error">{error}</Alert>}
  {result&&<><Alert severity={result.maintenanceMode||result.forceUpdate?'warning':result.askToUpdate?'info':'success'}>{result.messageType||'UP_TO_DATE'}{result.message?' — '+result.message:''}</Alert><Box component="pre" sx={{whiteSpace:'pre-wrap',overflowWrap:'anywhere',m:0,fontSize:12}}>{JSON.stringify(result,null,2)}</Box></>}
 </Stack></CardContent></Card>;
}
