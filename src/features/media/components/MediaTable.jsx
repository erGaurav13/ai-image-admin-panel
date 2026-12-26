import {Box,Button,Chip,Stack,Table,TableBody,TableCell,TableContainer,TableHead,TableRow,Typography} from '@mui/material';
import MediaPreview from './MediaPreview';
import MediaCards from './MediaCards';
import {MEDIA_CONTEXTS,formatBytes,readyCatalogMedia} from '../utils/mediaValidation';
const statusColor=s=>s==='READY'?'success':s==='REJECTED'?'error':s==='PENDING'||s==='VERIFYING'?'warning':'default';
export default function MediaTable({rows,disabled,onCopy,onConfirm,onSelect}){
  return <><Box sx={{display:{xs:'block',lg:'none'},minWidth:0}}><MediaCards rows={rows} disabled={disabled} onCopy={onCopy} onConfirm={onConfirm} onSelect={onSelect}/></Box><TableContainer sx={{display:{xs:'none',lg:'block'},maxWidth:'100%',overflowX:'auto'}}><Table sx={{minWidth:680}} size="small" aria-label="Catalog media"><TableHead><TableRow>
    <TableCell>Media / ID</TableCell><TableCell>Context</TableCell><TableCell>Status</TableCell><TableCell>Details</TableCell><TableCell>Actions</TableCell>
  </TableRow></TableHead><TableBody>
    {rows.map(row=><TableRow key={row.mediaId}>
      <TableCell><Stack direction="row" alignItems="center" gap={1.5}><MediaPreview row={row}/><Box minWidth={120}><Typography variant="caption" sx={{overflowWrap:'anywhere',display:'block',maxWidth:210}}>{row.mediaId}</Typography></Box></Stack></TableCell>
      <TableCell>{MEDIA_CONTEXTS[row.context]||row.context}</TableCell>
      <TableCell><Chip size="small" color={statusColor(row.status)} label={row.status} variant="outlined"/>{row.rejectionCode&&<Typography variant="caption" color="error" display="block">{row.rejectionCode}</Typography>}</TableCell>
      <TableCell><Typography variant="body2">{formatBytes(row.sizeBytes)}</Typography><Typography variant="caption" display="block">{row.width&&row.height?row.width+' × '+row.height+' · ':''}{row.mimeType}</Typography><Typography variant="caption" display="block" color="text.secondary">{row.createdAt?new Date(row.createdAt).toLocaleString():'—'}</Typography></TableCell>
      <TableCell><Stack direction="row" gap={.5} flexWrap="wrap">
        {onSelect?<Button type="button" size="small" disabled={disabled||!readyCatalogMedia(row)} onClick={()=>onSelect(row)}>Select</Button>:<>
          {readyCatalogMedia(row)&&<><Button type="button" size="small" disabled={disabled} onClick={()=>onCopy(row.url)}>Copy URL</Button><Button size="small" href={row.url} target="_blank" rel="noopener noreferrer">Open</Button></>}
          {row.status==='PENDING'&&<Button type="button" size="small" disabled={disabled} onClick={()=>onConfirm(row)}>Confirm upload</Button>}
        </>}
      </Stack></TableCell>
    </TableRow>)}
    {!rows.length&&<TableRow><TableCell colSpan={5} align="center">No matching media.</TableCell></TableRow>}
  </TableBody></Table></TableContainer></>;
}
