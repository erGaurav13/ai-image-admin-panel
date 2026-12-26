import {useRef,useState} from 'react';
import {useRequestMediaUploadMutation,useConfirmMediaMutation} from '../api/mediaApi';
import {errorText} from '../../../api/baseApi';
import {validateMediaFile,readyCatalogMedia} from '../utils/mediaValidation';
import {putToR2} from '../utils/directUpload';
export function useMediaUpload(){
  const [request]=useRequestMediaUploadMutation(),[confirm]=useConfirmMediaMutation();
  const [state,setState]=useState({phase:'idle',progress:0,error:'',mediaId:null});
  const lock=useRef(false);
  async function upload(file,context){
    if(lock.current)return null;
    lock.current=true;let mediaId=null;
    setState({phase:'authorizing',progress:0,error:'',mediaId:null});
    try{
      const body=validateMediaFile(file,context);
      const grant=await request(body).unwrap();mediaId=grant.mediaId;
      setState({phase:'uploading',progress:0,error:'',mediaId});
      await putToR2(grant,file,progress=>setState({phase:'uploading',progress,error:'',mediaId}));
      setState({phase:'verifying',progress:100,error:'',mediaId});
      const row=await confirm(mediaId).unwrap();
      if(!readyCatalogMedia(row,context))throw Error('Media is not READY. Check the library before using it.');
      setState({phase:'ready',progress:100,error:'',mediaId});return row;
    }catch(e){
      setState({phase:'error',progress:0,error:errorText(e),mediaId});return null;
    }finally{lock.current=false;}
  }
  return {upload,state,busy:['authorizing','uploading','verifying'].includes(state.phase)};
}
