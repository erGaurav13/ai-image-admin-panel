import {useEffect,useState} from 'react';
import {Box,Drawer} from '@mui/material';
import {Outlet} from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import CommandPalette from './CommandPalette';
export default function AdminLayout(){
 const [open,setOpen]=useState(false),[collapsed,setCollapsed]=useState(false),[palette,setPalette]=useState(false);
 useEffect(()=>{function keys(e){if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();setPalette(v=>!v);}}window.addEventListener('keydown',keys);return()=>window.removeEventListener('keydown',keys);},[]);
 return <Box sx={{display:'flex',minHeight:'100dvh'}}>
 <Box component="a" href="#studio-main" sx={{position:'fixed',top:0,left:8,zIndex:1500,p:1,bgcolor:'primary.main',color:'primary.contrastText',transform:'translateY(-120%)','&:focus':{transform:'none'}}}>Skip to content</Box>
 <Box component="aside" sx={{display:{xs:'none',md:'block'},width:collapsed?72:256,flexShrink:0,borderRight:1,borderColor:'divider',bgcolor:'#0F0F0E',position:'sticky',top:0,height:'100dvh',overflowY:'auto',overflowX:'hidden'}}><Sidebar collapsed={collapsed}/></Box>
 <Drawer open={open} onClose={()=>setOpen(false)} sx={{display:{md:'none'}}}><Sidebar onNavigate={()=>setOpen(false)}/></Drawer>
 <Box sx={{flex:1,minWidth:0}}><Topbar onMenu={()=>setOpen(true)} onCollapse={()=>setCollapsed(v=>!v)} onSearch={()=>setPalette(true)}/><Box id="studio-main" component="main" tabIndex={-1} sx={{p:{xs:2,md:3},maxWidth:1680,mx:'auto',minWidth:0}}><Outlet/></Box></Box>
 <CommandPalette open={palette} onClose={()=>setPalette(false)}/>
 </Box>;
}
