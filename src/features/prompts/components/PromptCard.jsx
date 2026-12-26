import {Box,Button,Card,CardContent,Chip,IconButton,Stack,Tooltip,Typography} from '@mui/material';
import {ContentCopyOutlined,EditOutlined,VisibilityOutlined,DeleteOutline,FileCopyOutlined} from '@mui/icons-material';
import CatalogActivation from '../../catalog/CatalogActivation';
import {isVisible} from '../../catalog/catalogVisibility';
import {promptText} from '../promptLibraryFields';
import PromptImage from './PromptImage';

export default function PromptCard({row,kind,compact,disabled,onPreview,onCopy,onEdit,onDuplicate,onDelete,onActivate}){
  const text=promptText(row,kind);
  return <Card sx={{minWidth:0,height:'100%',display:'flex',flexDirection:'column'}}>
    <CardContent sx={{display:'flex',flexDirection:'column',gap:1.25,p:1.5,'&:last-child':{pb:1.5},flex:1}}>
      <Stack direction={compact?'row':'column'} gap={1.5} alignItems="flex-start" sx={{minWidth:0}}>
        <PromptImage row={row} compact={compact}/>
        <Stack gap={.5} sx={{flex:1,minWidth:0,width:'100%'}}>
          <Stack direction="row" gap={.5} alignItems="center" flexWrap="wrap">
            <Chip size="small" label={row.category||'Uncategorized'} variant="outlined" sx={{maxWidth:'100%'}}/>
            {Number(row.is_pro)===1&&<Chip size="small" label="PRO" color="secondary"/>}
            {!!Number(row.is_trending)&&<Chip size="small" label="Trending"/>}
            {row.status&&row.status!=='published'&&<Chip size="small" label={row.status} variant="outlined"/>}
          </Stack>
          <Typography fontWeight={700} variant="subtitle1" sx={{overflowWrap:'anywhere'}}>{row.name||'Untitled'}</Typography>
          <Typography variant="caption" color="text.secondary">{Number(row.totalCreatedImage)||0} recorded generations · #{row.id}</Typography>
        </Stack>
      </Stack>
      <Box sx={{p:1.25,borderRadius:1.5,bgcolor:'background.default',border:1,borderColor:'divider',minWidth:0}}>
        <Typography variant="body2" sx={{whiteSpace:'pre-wrap',overflowWrap:'anywhere',display:'-webkit-box',WebkitLineClamp:compact?2:4,WebkitBoxOrient:'vertical',overflow:'hidden',lineHeight:1.6,minHeight:compact?undefined:'6.4em'}}>{text||'No prompt saved.'}</Typography>
        <Stack direction="row" justifyContent="space-between" alignItems="center" gap={.5} flexWrap="wrap">
          <Typography variant="caption" color="text.secondary">{text.length.toLocaleString()} characters</Typography>
          <Button type="button" size="small" startIcon={<VisibilityOutlined/>} disabled={disabled} onClick={()=>onPreview(row)}>Preview</Button>
        </Stack>
      </Box>
      <Stack direction="row" gap={.5} flexWrap="wrap" sx={{minHeight:24}}>
        {(Array.isArray(row.tags)?row.tags:[]).slice(0,3).map((tag,i)=><Chip key={i} size="small" variant="outlined" label={tag} sx={{maxWidth:'100%'}}/>)}
      </Stack>
      <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={1} sx={{mt:'auto'}}>
        <CatalogActivation row={row} disabled={disabled} onChange={active=>onActivate(row,active)}/>
        <Typography variant="caption" color={isVisible(row)?'success.main':'text.secondary'}>{isVisible(row)?'Visible in app':'Hidden in app'}</Typography>
      </Stack>
      <Stack direction="row" gap={.5} flexWrap="wrap" alignItems="center" sx={{borderTop:1,borderColor:'divider',pt:1}}>
        <Button type="button" variant="contained" size="small" startIcon={<ContentCopyOutlined/>} disabled={disabled||!text} onClick={()=>onCopy(text)}>Copy</Button>
        <Button type="button" size="small" startIcon={<EditOutlined/>} disabled={disabled} onClick={()=>onEdit(row)}>Edit</Button>
        <Tooltip title="Duplicate prompt"><span><IconButton size="small" aria-label={'Duplicate '+row.name} disabled={disabled} onClick={()=>onDuplicate(row)}><FileCopyOutlined fontSize="small"/></IconButton></span></Tooltip>
        <Tooltip title="Delete catalog item"><span><IconButton size="small" aria-label={'Delete '+row.name} color="error" disabled={disabled} onClick={()=>onDelete(row)}><DeleteOutline fontSize="small"/></IconButton></span></Tooltip>
      </Stack>
    </CardContent>
  </Card>;
}
