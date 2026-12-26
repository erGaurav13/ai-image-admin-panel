import {baseApi,WORKSPACE,unwrapEnvelope} from '../../../api/baseApi';
const url=WORKSPACE+'/legal';
const path=slug=>url+'/'+encodeURIComponent(slug);
export const legalApi=baseApi.injectEndpoints({endpoints:b=>({
  listLegal:b.query({query:()=>url,transformResponse:unwrapEnvelope,providesTags:['Legal']}),
  getLegal:b.query({query:slug=>path(slug),transformResponse:unwrapEnvelope,providesTags:(_r,_e,slug)=>[{type:'Legal',id:slug}]}),
  saveLegalDraft:b.mutation({query:({slug,...body})=>({url:path(slug)+'/draft',method:'PUT',body}),transformResponse:unwrapEnvelope,invalidatesTags:(_r,e,{slug})=>e?[]:['Legal',{type:'Legal',id:slug}]}),
  publishLegal:b.mutation({query:({slug,revision})=>({url:path(slug)+'/publish',method:'POST',body:{revision,confirm:true}}),transformResponse:unwrapEnvelope,invalidatesTags:(_r,e,{slug})=>e?[]:['Legal',{type:'Legal',id:slug}]}),
  getLegalVersion:b.query({query:({slug,version})=>path(slug)+'/versions/'+version,transformResponse:unwrapEnvelope})
})});
export const {useListLegalQuery,useGetLegalQuery,useSaveLegalDraftMutation,usePublishLegalMutation,useGetLegalVersionQuery}=legalApi;
