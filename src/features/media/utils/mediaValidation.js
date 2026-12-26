export const MAX_ADMIN_BYTES=5*1024*1024;
export const IMAGE_TYPES=['image/jpeg','image/png','image/webp'];
export const MEDIA_CONTEXTS={STYLE_THUMBNAIL:'Style thumbnail',POSE_THUMBNAIL:'Pose thumbnail',BANNER_IMAGE:'Banner image'};
export const MEDIA_STATUSES=['PENDING','VERIFYING','READY','REJECTED','EXPIRED'];
export function validateMediaFile(file,context){
  if(!Object.hasOwn(MEDIA_CONTEXTS,context))throw Error('Select a valid media context.');
  if(!file||!IMAGE_TYPES.includes(file.type)||!Number.isSafeInteger(file.size)||file.size<=0||file.size>MAX_ADMIN_BYTES)
    throw Error('Select a non-empty JPEG, PNG or WebP image up to 5 MiB.');
  return {context,mimeType:file.type,sizeBytes:file.size};
}
export function validateUploadGrant(grant,file){
  const headers=grant?.uploadHeaders||{};
  if(grant?.status!=='PENDING'||grant?.uploadMethod!=='PUT'||typeof grant.mediaId!=='string'||
     !/^https:\/\/[a-z0-9.-]+\.r2\.cloudflarestorage\.com\//i.test(grant.uploadUrl||'')||
     headers['Content-Type']!==file.type||String(headers['Content-Length'])!==String(file.size))
    throw Error('Invalid upload authorization returned by backend.');
  const expires=Date.parse(grant.uploadExpiresAt);
  if(!Number.isFinite(expires)||expires<=Date.now())throw Error('Upload authorization expired. Request a new upload.');
  return grant.uploadUrl;
}
export function readyCatalogMedia(row,context){
  return row?.status==='READY'&&row.visibility==='PUBLIC'&&typeof row.url==='string'&&/^https:\/\//i.test(row.url)&&(!context||row.context===context);
}
export function normalizeMediaSearch(value){
  const text=value.trim().toLowerCase();
  if(text&&!/^[a-f0-9-]{1,36}$/.test(text))throw Error('Search using a media ID or its hexadecimal prefix.');
  return text;
}
export function formatBytes(n){
  if(!Number.isFinite(n))return '—';
  return n>=1024*1024?(n/1024/1024).toFixed(2)+' MiB':n>=1024?(n/1024).toFixed(1)+' KiB':n+' B';
}

// Use a real button click (including keyboard activation) instead of a hidden-input label.
export function openMediaFilePicker(input,blocked=false){
  if(blocked||!input||input.disabled)return false;
  input.click();return true;
}
