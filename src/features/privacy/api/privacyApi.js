import {baseApi,WORKSPACE,unwrapEnvelope} from '../../../api/baseApi';
const url=WORKSPACE+'/privacy';
export const privacyApi=baseApi.injectEndpoints({endpoints:b=>({
 getPrivacySummary:b.query({query:()=>url+'/summary',transformResponse:unwrapEnvelope,providesTags:['Privacy']}),
 getPrivacyRequests:b.query({query:params=>({url:url+'/requests',params}),transformResponse:unwrapEnvelope,providesTags:['Privacy']}),
 getPrivacyRequest:b.query({query:id=>url+'/requests/'+encodeURIComponent(id),transformResponse:unwrapEnvelope,providesTags:['Privacy']}),
 retryPrivacyRequest:b.mutation({query:id=>({url:url+'/requests/'+encodeURIComponent(id)+'/retry',method:'POST',body:{confirm:true}}),transformResponse:unwrapEnvelope,invalidatesTags:['Privacy']}),
 getPrivacyRetention:b.query({query:()=>url+'/retention',transformResponse:unwrapEnvelope,providesTags:['Privacy']}),
 savePrivacyRetention:b.mutation({query:body=>({url:url+'/retention',method:'PATCH',body}),transformResponse:unwrapEnvelope,invalidatesTags:(_r,e)=>e?[]:['Privacy']})
})});
export const {useGetPrivacySummaryQuery,useGetPrivacyRequestsQuery,useGetPrivacyRequestQuery,useRetryPrivacyRequestMutation,useGetPrivacyRetentionQuery,useSavePrivacyRetentionMutation}=privacyApi;
