import {validateUploadGrant} from './mediaValidation.js';
// Never use baseApi for the R2 PUT: the workspace token is for the backend only.
// Browsers set Content-Length themselves. Sending it manually is forbidden.
export function putToR2(grant,file,onProgress=()=>{},createRequest=()=>new XMLHttpRequest()){
  const url=validateUploadGrant(grant,file);
  return new Promise((resolve,reject)=>{
    const xhr=createRequest();
    xhr.open('PUT',url,true);
    xhr.withCredentials=false;
    xhr.timeout=180000;
    xhr.setRequestHeader('Content-Type',file.type);
    xhr.upload.onprogress=e=>{if(e.lengthComputable&&e.total>0)onProgress(Math.min(100,Math.round(e.loaded/e.total*100)));};
    xhr.onload=()=>{if(xhr.status>=200&&xhr.status<300){onProgress(100);resolve();}
      else reject(Error('R2 rejected the upload (HTTP '+xhr.status+'). Check signed headers, URL expiry and bucket configuration.'));};
    xhr.onerror=()=>reject(Error('R2 upload failed. Check network and private-bucket CORS settings.'));
    xhr.ontimeout=()=>reject(Error('R2 upload timed out. Check media status before retrying.'));
    xhr.onabort=()=>reject(Error('Upload cancelled.'));
    xhr.send(file);
  });
}
