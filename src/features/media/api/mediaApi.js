import {baseApi,WORKSPACE,unwrapEnvelope} from '../../../api/baseApi';
const MEDIA=WORKSPACE+'/media';
export const mediaApi=baseApi.injectEndpoints({endpoints:b=>({
  listMedia:b.query({
    query:({page=1,limit=20,context='',status='',search=''}={})=>({url:MEDIA,params:{page,limit,...(context?{context}:{}),...(status?{status}:{}),...(search?{search}:{})}}),
    transformResponse:unwrapEnvelope,providesTags:['Media']
  }),
  getMedia:b.query({query:mediaId=>MEDIA+'/'+encodeURIComponent(mediaId),transformResponse:unwrapEnvelope,providesTags:['Media']}),
  requestMediaUpload:b.mutation({query:body=>({url:MEDIA+'/upload-request',method:'POST',body}),transformResponse:unwrapEnvelope,invalidatesTags:['Media']}),
  confirmMedia:b.mutation({query:mediaId=>({url:MEDIA+'/'+encodeURIComponent(mediaId)+'/confirm',method:'POST'}),transformResponse:unwrapEnvelope,invalidatesTags:['Media']})
})});
export const {useListMediaQuery,useGetMediaQuery,useRequestMediaUploadMutation,useConfirmMediaMutation}=mediaApi;
