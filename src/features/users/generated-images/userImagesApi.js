import {baseApi,WORKSPACE,unwrapEnvelope} from '../../../api/baseApi';
const url=WORKSPACE+'/users/generated-images';
export const userImagesApi=baseApi.injectEndpoints({endpoints:b=>({
 getUserGeneratedImages:b.query({query:params=>({url,params}),transformResponse:unwrapEnvelope,providesTags:['Media','Users'],keepUnusedDataFor:0})
})});
export const {useGetUserGeneratedImagesQuery}=userImagesApi;
// Preview grants are intentionally not stored in the Redux cache.
export async function requestImagePreview(input,signal){
 const token=sessionStorage.getItem('posiv.workspace.token');
 const res=await fetch(url+'/preview',{method:'POST',cache:'no-store',signal,headers:{'Content-Type':'application/json',...(token?{'X-Admin-Token':token}:{})},body:JSON.stringify(input)});
 const result=await res.json();
 if(!res.ok||!result.success)throw Error(result.message||'Preview unavailable.');
 return result.data;
}
