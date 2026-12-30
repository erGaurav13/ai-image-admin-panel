import {Box,Stack,Typography} from '@mui/material';
import {useLocation} from 'react-router-dom';
import {menu} from '../layout/menuConfig';
import {findRoute} from '../layout/navigation';
import {editorialDeck} from '../../theme/theme';
export default function PageHeader({title,subtitle,action}){
 const {pathname}=useLocation(),route=findRoute(menu,pathname);
 return <Box sx={{mb:3,pb:2.5,borderBottom:1,borderColor:'divider'}}>
 {route&&<Typography variant="overline" color="text.secondary" sx={{display:'block',mb:1}}>{route.group} / {route.label}</Typography>}
 <Stack direction={{xs:'column',sm:'row'}} alignItems={{sm:'center'}} justifyContent="space-between" gap={2}><Box sx={{minWidth:0}}><Typography component="h1" variant="h4" sx={{fontSize:{xs:28,md:36},lineHeight:1.12,overflowWrap:'anywhere'}}>{title}</Typography>{subtitle&&<Typography color="text.secondary" sx={{fontFamily:editorialDeck,fontSize:{xs:17,md:18},lineHeight:1.45,mt:.6}}>{subtitle}</Typography>}</Box>{action&&<Box sx={{flexShrink:0,maxWidth:'100%'}}>{action}</Box>}</Stack>
 </Box>;
}
