import {baseApi,WORKSPACE,unwrapEnvelope} from '../../../api/baseApi';
const url=WORKSPACE+'/app-config';
export const appConfigApi=baseApi.injectEndpoints({endpoints:b=>({
  getAppConfig:b.query({query:()=>url,transformResponse:unwrapEnvelope,providesTags:['AppConfig']}),
  updateAppConfig:b.mutation({query:body=>({url,method:'PATCH',body}),transformResponse:unwrapEnvelope,invalidatesTags:(_r,e)=>e?[]:['AppConfig','AppConfigHistory']}),
  getAppConfigHistory:b.query({query:({page=1,limit=20}={})=>({url:url+'/history',params:{page,limit}}),transformResponse:unwrapEnvelope,providesTags:['AppConfigHistory']})
})});
export const {useGetAppConfigQuery,useUpdateAppConfigMutation,useGetAppConfigHistoryQuery}=appConfigApi;
