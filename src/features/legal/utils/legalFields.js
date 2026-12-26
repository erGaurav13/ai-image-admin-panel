export const MAX_BODY=40000;
export function fromDocument(doc){
  const source=doc.draft||doc.published;
  return {title:source?.title||doc.title||'',body:source?.body||'',changeNote:doc.draft?.changeNote||'',requiresAcceptance:!!source?.requiresAcceptance&&!!doc.acceptanceAllowed};
}
export function sameForm(a,b){
  return ['title','body','changeNote','requiresAcceptance'].every(k=>a[k]===b[k]);
}
export function draftPayload(form,revision,acceptanceAllowed){
  const title=form.title.trim(),body=form.body.trim(),changeNote=form.changeNote.trim();
  if(!title||title.length>160||!body||body.length>MAX_BODY||changeNote.length>1000)throw Error('Enter a title and content within the displayed limits.');
  if(form.requiresAcceptance&&!acceptanceAllowed)throw Error('Agreement is unavailable for this informational document.');
  return {revision,title,body,changeNote,requiresAcceptance:!!form.requiresAcceptance};
}
export function publicLink(path,base,origin){
  if(!/^\/(privacy-policy|terms-and-conditions|ai-content-policy|data-retention-policy|account-deletion|refund-policy)$/.test(path||''))return '';
  try{
    const url=new URL(base||origin);
    if(!['https:','http:'].includes(url.protocol)||url.username||url.password)return '';
    return new URL(path,url.origin).href;
  }catch{return '';}
}
export function legalBlocks(body){
  const blocks=[];let paragraph=[],items=[];
  const flush=()=>{if(paragraph.length){blocks.push({type:'paragraph',text:paragraph.join('\n')});paragraph=[];}if(items.length){blocks.push({type:'list',items});items=[];}};
  for(const raw of String(body??'').replace(/\r\n?/g,'\n').split('\n')){
    const line=raw.trim();
    if(!line){flush();continue;}
    const heading=/^(#{1,3})\s+(.+)$/.exec(line);
    if(heading){flush();blocks.push({type:'heading',level:Math.min(3,heading[1].length+1),text:heading[2]});continue;}
    const bullet=/^[-*]\s+(.+)$/.exec(line);
    if(bullet){if(paragraph.length)flush();items.push(bullet[1]);continue;}
    if(items.length)flush();paragraph.push(line);
  }
  flush();return blocks;
}
export function inlineParts(text){
  return String(text).split(/(\*\*[^*\n]+\*\*)/g).filter(Boolean).map(value=>value.startsWith('**')&&value.endsWith('**')?{bold:true,text:value.slice(2,-2)}:{bold:false,text:value});
}
export function insertFormat(text,start,end,kind){
  start=Math.max(0,Math.min(text.length,start));end=Math.max(start,Math.min(text.length,end));
  const selected=text.slice(start,end),left=text.slice(0,start),right=text.slice(end);
  let value;
  if(kind==='bold')value='**'+(selected||'Bold text')+'**';
  else{
    const prefix=kind==='heading'?'## ':'- ';
    value=(left&&!left.endsWith('\n')?'\n':'')+(selected|| (kind==='heading'?'Section heading':'List item')).split('\n').map(line=>prefix+line).join('\n')+(right&&!right.startsWith('\n')?'\n':'');
  }
  return {text:left+value+right,cursor:start+value.length};
}
