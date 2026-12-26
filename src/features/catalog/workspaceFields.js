import {blank, cleanItem} from './catalogFields.js';

export const options = {
  lighting: ['soft studio softbox lighting','warm golden hour sunlight','neon magenta and cyan rim lighting','dramatic chiaroscuro lighting','natural diffused daylight','cinematic volumetric haze lighting'],
  camera: ['close-up portrait, 85mm lens','half-body editorial shot, 50mm lens','full-body shot, 35mm lens','wide cinematic shot, 24mm lens','low-angle heroic framing','macro ultra-detailed close-up'],
  mood: ['warm Kodak Portra film tone','cool futuristic cyber palette','muted pastel aesthetic','high-contrast monochrome black and white','vibrant glossy commercial colors'],
  qualityTier: ['gemini-2.5-flash-image','gemini-3.1-flash-image','gemini-3-pro-image'],
  badge: ['NEW','HOT','PRO','LIMITED'],
  faceFocus: ['clear','full-body','side','artistic'],
};
export const boosters = [['photorealistic','Photorealistic'],['sharp focus','Sharp Focus'],['ultra-detailed texture','Ultra-Detailed'],['shallow depth of field','Bokeh DoF'],['editorial magazine quality','Editorial'],['clean background','Clean BG']];
const list = value => Array.isArray(value) ? value.filter(Boolean) : String(value || '').split(',').map(x=>x.trim()).filter(Boolean);
export const promptKey = kind => kind === 'poses' ? 'description' : 'prompt';
const suffix = form => [form.lighting,form.camera,form.mood,...list(form.boosters)].map(x=>String(x||'').trim()).filter(Boolean).join(', ');
export function compose(form,kind) {
  const base = String(form[promptKey(kind)] || '').trim();
  const extra = suffix(form);
  return [base,extra].filter(Boolean).join(', ');
}
export function toForm(row={},kind='styles') {
  const form = {...blank,changeBg:kind==='poses',...row};
  form.tags=list(form.tags); form.boosters=list(form.boosters);
  form.qualityTier=form.qualityTier || row.quality || '';
  form.changeBg=Boolean(row.changeBg ?? row.defaultChangeBg ?? (kind==='poses'));
  form.changeClothes=Boolean(row.changeClothes ?? row.defaultChangeClothes ?? false);
  const key=promptKey(kind);
  const value=String(row[key] || row.prompt || '').trim();
  const extra=suffix(form);
  // Saved mobile prompts contain the creative suffix. Remove only an exact suffix,
  // so editing or saving again does not append the same controls a second time.
  form[key]=extra && value.endsWith(', '+extra) ? value.slice(0,-extra.length-2) : value;
  return form;
}
export function payload(form,kind) {
  const key=promptKey(kind);
  const body=cleanItem({...form,[key]:compose(form,kind)},kind);
  for(const key of ['name','category','thumbnail','negativePrompt','lighting','camera','mood','qualityTier','badge','theme','faceFocus']) body[key]=String(body[key]??'').trim();
  for(const key of ['tags','boosters']) body[key]=list(body[key]);
  for(const key of ['active','is_pro','is_trending']) body[key]=Number(body[key])?1:0;
  for(const key of ['strength','sortOrder','subjectCount']) body[key]=Number(body[key]);
  if(!body.name || !body.category || !String(form[promptKey(kind)]||'').trim() || !body.thumbnail) throw Error('Name, category, base prompt and thumbnail are required.');
  if(!/^https?:\/\//i.test(body.thumbnail)&&!/^data:image\/(png|jpeg|webp);base64,/i.test(body.thumbnail)) throw Error('Use an HTTP(S) thumbnail URL or upload an image.');
  return body;
}
export function matches(row,filter,search) {
  if(filter==='poses' && row.kind!=='poses') return false;
  if(filter==='home' && (row.kind!=='styles'||Number(row.is_trending))) return false;
  if(filter==='trending' && (row.kind!=='styles'||!Number(row.is_trending))) return false;
  return [row.name,row.category,row.description,row.prompt,...list(row.tags)].join(' ').toLowerCase().includes(search.trim().toLowerCase());
}
