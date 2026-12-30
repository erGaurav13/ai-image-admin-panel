import {Box,Stack,Typography,List,ListItemButton,ListItemIcon,ListItemText,Tooltip} from '@mui/material';
import {NavLink,useLocation} from 'react-router-dom';
import {menu} from './menuConfig';
import StudioMark from './StudioMark';
export default function Sidebar({onNavigate,collapsed=false}){
 const {pathname}=useLocation();
 return <Box component="nav" aria-label="Studio navigation" sx={{width:collapsed?72:256,display:'flex',flexDirection:'column',minHeight:'100%'}}>
 <Box sx={{height:60,display:'flex',alignItems:'center',justifyContent:collapsed?'center':'flex-start',px:collapsed?1:2.5,borderBottom:1,borderColor:'divider'}}><StudioMark collapsed={collapsed}/></Box>
 <Box sx={{px:collapsed?.75:1.5,py:2,flex:1}}>
 {menu.map(group=><Box key={group.label} mb={1.5}>{!collapsed&&<Typography variant="overline" color="text.secondary" sx={{px:1.25,display:'block',mb:.5}}>{group.label}</Typography>}
 <List dense disablePadding>{group.items.map(([path,label,Icon])=>{
 const selected=pathname===path||(path==='/styles'&&pathname==='/poses')||(path==='/users'&&pathname==='/users/generated-images');
 return <Tooltip key={path} title={collapsed?label:''} placement="right"><ListItemButton component={NavLink} to={path} end onClick={onNavigate} selected={selected} aria-label={label} sx={{minHeight:36,mb:.25,px:collapsed?1:1.25,justifyContent:collapsed?'center':'flex-start',borderLeft:'2px solid transparent',color:'text.secondary','&.Mui-selected':{borderLeftColor:'secondary.main',bgcolor:'#291512',color:'text.primary'},'&.Mui-selected:hover':{bgcolor:'#33201B'},'&:hover':{color:'text.primary'}}}><ListItemIcon sx={{minWidth:collapsed?0:30,color:'inherit'}}><Icon sx={{fontSize:18}}/></ListItemIcon>{!collapsed&&<ListItemText primary={label} primaryTypographyProps={{fontSize:12.5,fontWeight:selected?600:400}}/>}</ListItemButton></Tooltip>;
 })}</List></Box>)}
 </Box>
 {!collapsed&&<Box sx={{borderTop:1,borderColor:'divider',px:2.5,py:2}}><Typography variant="overline" color="text.secondary">Posiv Studio / API V2</Typography><Typography variant="caption" display="block" color="text.secondary">Operator workspace</Typography></Box>}
 </Box>;
}
