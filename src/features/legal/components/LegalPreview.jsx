import {Box,Stack,Typography} from '@mui/material';
import {legalBlocks,inlineParts} from '../utils/legalFields';
function Inline({text}){return inlineParts(text).map((part,i)=>part.bold?<strong key={i}>{part.text}</strong>:<span key={i}>{part.text}</span>);}
export default function LegalPreview({document,caption='Preview · not a public page'}){
  return <Box sx={{bgcolor:'#f7f7fa',color:'#20202b',borderRadius:2,p:{xs:2,sm:3},minWidth:0,overflowWrap:'anywhere'}}>
    <Stack gap={2}>
      <Typography variant="caption" sx={{color:'#535363'}}>{caption}</Typography>
      <Typography fontWeight={700} sx={{color:'#6633bc'}}>Posiv</Typography>
      <Typography component="h1" variant="h5">{document.title||'Untitled document'}</Typography>
      {document.version&&<Typography variant="caption" sx={{color:'#535363'}}>Version {document.version} · Effective {String(document.effectiveAt||'').slice(0,10)} UTC</Typography>}
      {!document.body?<Typography sx={{color:'#535363'}}>Add document content to see the preview.</Typography>:legalBlocks(document.body).map((b,i)=>b.type==='heading'?<Typography component={b.level===2?'h2':'h3'} variant={b.level===2?'h6':'subtitle1'} key={i} fontWeight={700} sx={{mt:1}}><Inline text={b.text}/></Typography>:b.type==='list'?<Box component="ul" key={i} sx={{m:0,pl:3}}>{b.items.map((item,j)=><li key={j}><Inline text={item}/></li>)}</Box>:<Typography component="p" key={i} sx={{whiteSpace:'pre-wrap',lineHeight:1.7}}><Inline text={b.text}/></Typography>)}
    </Stack>
  </Box>;
}
