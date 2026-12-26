import {baseApi,WORKSPACE,unwrapEnvelope} from '../../api/baseApi';
const url=WORKSPACE+'/app-versions';
export const appVersionApi=baseApi.injectEndpoints({endpoints:b=>({
 getAppVersions:b.query({query:()=>url,transformResponse:unwrapEnvelope,providesTags:['AppVersions']}),
 updateAppVersion:b.mutation({query:body=>({url,method:'PATCH',body}),transformResponse:unwrapEnvelope,invalidatesTags:['AppVersions','AppVersionHistory']}),
 updatePlatformVersion:b.mutation({query:body=>({url:url+'/platform',method:'PATCH',body}),transformResponse:unwrapEnvelope,invalidatesTags:['AppVersions','AppVersionHistory']}),
 getAppVersionHistory:b.query({query:params=>({url:url+'/history',params}),transformResponse:unwrapEnvelope,providesTags:['AppVersionHistory']}),
 checkAppVersion:b.query({query:params=>({url:'/api/v2/app-versions/check',params}),transformResponse:unwrapEnvelope})
})});
export const {useGetAppVersionsQuery,useUpdateAppVersionMutation,useUpdatePlatformVersionMutation,useGetAppVersionHistoryQuery,useLazyCheckAppVersionQuery}=appVersionApi;
