import {useEffect,useMemo,useRef,useState} from 'react';
import {Box,Dialog,DialogContent,DialogTitle,List,ListItemButton,ListItemIcon,ListItemText,TextField,Typography,Stack,InputAdornment} from '@mui/material';
import {Search} from '@mui/icons-material';
import {useNavigate} from 'react-router-dom';
import {menu} from './menuConfig';
import {searchRoutes,nextSelection} from './navigation';
export default function CommandPalette({open,onClose}){
 const [search,setSearch]=useState(''),[active,setActive]=useState(0),navigate=useNavigate(),list=useRef(null);
 const choices=useMemo(()=>searchRoutes(menu,search),[search]);
 useEffect(()=>{if(open){setSearch('');setActive(0);}},[open]);
 useEffect(()=>{if(open)list.current?.querySelector('[data-current="true"]')?.scrollIntoView({block:'nearest'});},[active,open]);
 function go(path){navigate(path);onClose();}
 function keys(e){
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();setActive(i=>nextSelection(i,e.key==='ArrowDown'?1:-1,choices.length));}
  else if(e.key==='Enter'&&choices[active]){e.preventDefault();go(choices[active].item[0]);}
 }
 return <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm" aria-labelledby="palette-title">
 <DialogTitle id="palette-title">Navigate Posiv Studio</DialogTitle>
 <DialogContent sx={{p:2}}>
 <TextField autoFocus placeholder="Search pages…" inputProps={{'aria-label':'Search pages','aria-controls':'studio-palette-options','aria-activedescendant':choices[active]?'palette-option-'+active:undefined,role:'combobox','aria-expanded':true,'aria-autocomplete':'list'}} value={search} onChange={e=>{setSearch(e.target.value);setActive(0);}} onKeyDown={keys} InputProps={{startAdornment:<InputAdornment position="start"><Search fontSize="small"/></InputAdornment>}}/>
 <List id="studio-palette-options" role="listbox" ref={list} sx={{maxHeight:'min(52vh,460px)',overflowY:'auto',mt:1}}>
 {choices.map(({group,item:[path,label,Icon]},i)=><Box key={path}>{(i===0||choices[i-1].group!==group)&&<Typography variant="overline" display="block" color="text.secondary" sx={{px:1.5,mt:1}}>{group}</Typography>}<ListItemButton id={'palette-option-'+i} role="option" aria-selected={i===active} data-current={i===active} selected={i===active} onMouseEnter={()=>setActive(i)} onClick={()=>go(path)} sx={{minHeight:40,borderLeft:'2px solid',borderColor:i===active?'secondary.main':'transparent'}}><ListItemIcon sx={{minWidth:32}}><Icon fontSize="small"/></ListItemIcon><ListItemText primary={label}/></ListItemButton></Box>)}
 {!choices.length&&<Typography color="text.secondary" sx={{p:2}}>No matching pages.</Typography>}
 </List>
 </DialogContent><Stack direction="row" gap={2} sx={{p:2,borderTop:1,borderColor:'divider'}}><Typography variant="caption" color="text.secondary">↑↓ Navigate · Enter Open · Esc Close</Typography><Box flex={1}/><Typography variant="overline" color="text.secondary">{choices.length} routes</Typography></Stack>
 </Dialog>;
}
