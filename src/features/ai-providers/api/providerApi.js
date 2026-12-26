import {baseApi,WORKSPACE,unwrapEnvelope} from '../../../api/baseApi';
const url=WORKSPACE+'/ai-providers';
export const providerApi=baseApi.injectEndpoints({endpoints:b=>({
 getProviders:b.query({query:()=>url,transformResponse:unwrapEnvelope,providesTags:['AiProviders']}),
 updateProviders:b.mutation({query:body=>({url,method:'PATCH',body}),transformResponse:unwrapEnvelope,invalidatesTags:(_r,e)=>e?[]:['AiProviders','AiProviderHistory']}),
 probeProvider:b.mutation({query:({id,model})=>({url:url+'/'+encodeURIComponent(id)+'/probe',method:'POST',body:{model,confirm:true}}),transformResponse:unwrapEnvelope,invalidatesTags:['AiProviders']}),
 getProviderHistory:b.query({query:({page=1,limit=20})=>({url:url+'/history',params:{page,limit}}),transformResponse:unwrapEnvelope,providesTags:['AiProviderHistory']})
})});
export const {useGetProvidersQuery,useUpdateProvidersMutation,useProbeProviderMutation,useGetProviderHistoryQuery}=providerApi;
