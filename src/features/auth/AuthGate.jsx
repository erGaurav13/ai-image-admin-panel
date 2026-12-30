import {createContext,useContext,useEffect,useState} from 'react';
import {useDispatch} from 'react-redux';
import {Alert,Box,Button,Card,CardContent,Stack,TextField,Typography,Divider} from '@mui/material';
import {LockOutlined} from '@mui/icons-material';
import {baseApi,WORKSPACE} from '../../api/baseApi';
import StudioMark from '../../components/layout/StudioMark';
import {editorialDeck} from '../../theme/theme';
const AuthContext=createContext(null);export const useAuth=()=>useContext(AuthContext);
export default function AuthGate({children}){
 const dispatch=useDispatch();const [token,setToken]=useState(''),[ready,setReady]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
 async function check(value){setBusy(true);setError('');try{const r=await fetch(`${WORKSPACE}/session`,{headers:{'X-Admin-Token':value}});const j=await r.json();if(!r.ok||!j.success)throw Error(j.message||'Authentication failed');sessionStorage.setItem('posiv.workspace.token',value);dispatch(baseApi.util.resetApiState());setToken('');setReady(true);}catch(e){sessionStorage.removeItem('posiv.workspace.token');setError(e.message);}finally{setBusy(false);}}
 useEffect(()=>{const saved=sessionStorage.getItem('posiv.workspace.token');if(saved)check(saved);},[]);
 function logout(){sessionStorage.removeItem('posiv.workspace.token');dispatch(baseApi.util.resetApiState());setReady(false);}
 if(ready)return <AuthContext.Provider value={{logout}}>{children}</AuthContext.Provider>;
 return <Box sx={{minHeight:'100dvh',display:'flex',flexDirection:'column',p:{xs:2,md:3}}}>
 <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{borderBottom:1,borderColor:'divider',pb:2}}><StudioMark/><Typography variant="overline" color="text.secondary">Operator access / V2</Typography></Stack>
 <Box component="main" sx={{flex:1,display:'grid',placeItems:'center',py:5}}>
 <Card sx={{width:'min(448px,100%)'}}><CardContent sx={{p:{xs:3,sm:4},'&:last-child':{pb:{xs:3,sm:4}}}}>
 <Stack component="form" gap={3} onSubmit={e=>{e.preventDefault();if(!busy)check(token);}}>
 <Box><Typography variant="overline" color="text.secondary">Private workspace</Typography><Typography component="h1" variant="h4" sx={{mt:1}}>Posiv Studio</Typography><Typography color="text.secondary" sx={{fontFamily:editorialDeck,fontSize:18,mt:1}}>Operator access · Enter the backend workspace token.</Typography></Box>
 <Divider/>{error&&<Alert severity="error">{error}</Alert>}
 <TextField label="Workspace token" type="password" autoComplete="off" value={token} onChange={e=>setToken(e.target.value)} required disabled={busy} helperText="Use the workspace token configured on your backend."/>
 <Button type="submit" variant="contained" disabled={busy||!token}>{busy?'Connecting…':'Connect to backend'}</Button>
 <Divider/><Stack direction="row" gap={1} alignItems="flex-start"><LockOutlined sx={{fontSize:17,color:'text.secondary'}}/><Typography variant="caption" color="text.secondary">Your token is kept in this browser tab’s session storage. Disconnect to clear it. Use a trusted operator device.</Typography></Stack>
 </Stack></CardContent></Card>
 </Box><Typography variant="overline" color="text.secondary" textAlign="center">Posiv Studio · Administrative workspace</Typography></Box>;
}
