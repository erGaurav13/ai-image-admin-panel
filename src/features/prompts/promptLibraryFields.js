import {blank,cleanItem} from '../catalog/catalogFields.js';
import {isActive,isVisible} from '../catalog/catalogVisibility.js';

export const promptKey=kind=>kind==='poses'?'description':'prompt';
const list=value=>Array.isArray(value)?value.map(x=>String(x??'')).filter(x=>x.trim()):String(value??'').split(',').map(x=>x.trim()).filter(Boolean);
export const promptText=(row,kind)=>String(row?.[promptKey(kind)]??'');
export const safeThumbnail=value=>typeof value==='string'&&/^(https?:\/\/|data:image\/(jpeg|png|webp);base64,)/i.test(value)?value:'';
export function preparePrompt(row={},kind='styles',duplicate=false){
  const form={...blank,...row,tags:list(row.tags),boosters:list(row.boosters)};
  form[promptKey(kind)]=promptText(row,kind);
  if(duplicate){
    delete form.id;
    form.name=(String(row.name||'Untitled').slice(0,295)+' copy').slice(0,300);
    // New records cannot be assigned to an inactive category.
    if(Number(row.categoryActive)!==1){form.categoryId=null;form.category='';}
  }
  return form;
}
export function promptPayload(form,kind){
  const body=cleanItem(form,kind),key=promptKey(kind);
  for(const k of Object.keys(body))if(typeof body[k]==='string')body[k]=body[k].trim();
  for(const k of ['tags','boosters'])body[k]=list(body[k]).map(x=>x.trim()).filter(Boolean);
  for(const k of ['active','is_pro','is_trending'])body[k]=Number(body[k])?1:0;
  if(!Number.isSafeInteger(Number(form.categoryId))||Number(form.categoryId)<=0)throw Error('Select a Category Master record.');
  body.categoryId=Number(form.categoryId);
  if(!body.name||!body[key])throw Error('Name and prompt are required.');
  if(body.name.length>300||body[key].length>16000)throw Error('Name must be at most 300 characters and prompt at most 16,000.');
  if(!safeThumbnail(body.thumbnail))throw Error('Upload or select a thumbnail, or enter a valid image URL.');
  if(body.tags.length>30||body.boosters.length>30)throw Error('Use at most 30 tags and 30 boosters.');
  for(const [k,min,max,integer] of [['strength',0,1,false],['sortOrder',0,100000,true],['subjectCount',1,20,true]]){
    body[k]=Number(body[k]);if(!Number.isFinite(body[k])||body[k]<min||body[k]>max||(integer&&!Number.isInteger(body[k])))throw Error('Invalid '+k+'.');
  }
  return body;
}
export function changedPromptFields(form,original,kind){
  const next=promptPayload(form,kind);
  if(!original)return next;
  // Compare normalized data without re-uploading an unchanged legacy data URI.
  const previous=cleanItem(preparePrompt(original,kind),kind);
  return Object.fromEntries(Object.entries(next).filter(([k,v])=>JSON.stringify(v)!==JSON.stringify(previous[k])));
}
export function selectPrompts(rows,kind,{search='',category='',visibility='all',tier='all',sort='recent'}={}){
  const needle=search.trim().toLowerCase();
  const filtered=rows.filter(row=>{
    if(category&&String(row.categoryId??row.category)!==String(category))return false;
    if(visibility==='visible'&&!isVisible(row))return false;
    if(visibility==='inactive'&&isActive(row))return false;
    if(visibility==='hidden'&&(!isActive(row)||isVisible(row)))return false;
    if(tier==='pro'&&Number(row.is_pro)!==1)return false;
    if(tier==='free'&&Number(row.is_pro)===1)return false;
    const hay=[row.name,row.category,promptText(row,kind),row.negativePrompt,row.lighting,row.camera,row.mood,...list(row.tags),...list(row.boosters)].join(' ').toLowerCase();
    return !needle||hay.includes(needle);
  });
  return [...filtered].sort((a,b)=>{
    if(sort==='name')return String(a.name||'').localeCompare(String(b.name||''))||Number(b.id)-Number(a.id);
    if(sort==='popular')return (Number(b.totalCreatedImage)||0)-(Number(a.totalCreatedImage)||0)||Number(b.id)-Number(a.id);
    return Number(b.id)-Number(a.id);
  });
}
export function loadedCategories(rows){
  const map=new Map();
  for(const row of rows)if(row.category)map.set(String(row.categoryId??row.category),row.category);
  return [...map].map(([value,label])=>({value,label})).sort((a,b)=>a.label.localeCompare(b.label));
}
export function promptStats(rows){
  return {loaded:rows.length,visible:rows.filter(isVisible).length,pro:rows.filter(row=>Number(row.is_pro)===1).length};
}
