import {AppBar,Toolbar,IconButton,Typography,Stack,Box,Button,Tooltip} from '@mui/material';
import {Menu,Search,MenuOpen,Refresh,Logout} from '@mui/icons-material';
import {useGetHealthQuery} from '../../api/dashboardApi';
import {useAuth} from '../../features/auth/AuthGate';
export default function Topbar({onMenu,onCollapse,onSearch}){
 const q=useGetHealthQuery(undefined,{pollingInterval:30000}),{logout}=useAuth(),online=!q.isError&&q.data?.status==='ok';
 return <AppBar position="sticky" elevation={0} color="inherit" sx={{borderBottom:1,borderColor:'divider'}}>
 <Toolbar disableGutters sx={{px:{xs:1,sm:2.5},gap:1,minHeight:60}}>
 <IconButton onClick={onMenu} sx={{display:{md:'none'}}} aria-label="Open navigation"><Menu fontSize="small"/></IconButton><IconButton onClick={onCollapse} sx={{display:{xs:'none',md:'inline-flex'}}} aria-label="Toggle sidebar"><MenuOpen fontSize="small"/></IconButton>
 <Button variant="outlined" onClick={onSearch} startIcon={<Search fontSize="small"/>} sx={{justifyContent:'flex-start',color:'text.secondary',minWidth:{xs:0,sm:235},borderColor:'divider',minHeight:36}}><Box component="span" sx={{display:{xs:'none',sm:'inline'}}}>Search pages…</Box><Box component="span" sx={{display:{sm:'none'}}}>Search</Box><Box sx={{flex:1,display:{xs:'none',sm:'block'}}}/><Typography component="kbd" variant="caption" sx={{ml:2,display:{xs:'none',sm:'inline'},border:1,borderColor:'divider',px:.5}}>Ctrl/⌘ K</Typography></Button>
 <Box flex={1}/><Stack direction="row" alignItems="center" gap={{xs:.5,sm:1.25}}>
 <Stack direction="row" alignItems="center" gap={.75} role="status"><Box sx={{width:7,height:7,bgcolor:q.isError?'error.main':online?'success.main':'warning.main',flexShrink:0}}/><Typography variant="overline" sx={{fontSize:10,letterSpacing:'.65px'}} color={q.isError?'error.main':online?'success.main':'text.secondary'}>{q.isError?'Unavailable':online?'Connected':'Connecting'}<Box component="span" sx={{display:{xs:'none',lg:'inline'}}}> · API V2</Box></Typography></Stack>
 <Tooltip title="Refresh backend health"><span><IconButton aria-label="Refresh backend health" disabled={q.isFetching} onClick={()=>q.refetch()}><Refresh fontSize="small"/></IconButton></span></Tooltip>
 <Tooltip title="Disconnect workspace"><Button onClick={logout} startIcon={<Logout sx={{fontSize:16}}/>} sx={{display:{xs:'none',sm:'inline-flex'},color:'text.secondary'}}>Disconnect</Button></Tooltip><IconButton aria-label="Disconnect workspace" onClick={logout} sx={{display:{xs:'inline-flex',sm:'none'}}}><Logout fontSize="small"/></IconButton>
 </Stack></Toolbar></AppBar>;
}
