import {baseApi,WORKSPACE,unwrapEnvelope} from '../../api/baseApi';
const url=WORKSPACE+'/ads';
export const adsApi=baseApi.injectEndpoints({endpoints:b=>({
 getAds:b.query({query:()=>url,transformResponse:unwrapEnvelope,providesTags:['Ads']}),
 saveAds:b.mutation({query:body=>({url,method:'PUT',body}),transformResponse:unwrapEnvelope,invalidatesTags:(_r,e)=>e?[]:['Ads','AdRewardAuthorization','AppConfig']}),
 getRewardAuthorization:b.query({query:()=>url+'/reward-authorization',transformResponse:unwrapEnvelope,providesTags:['AdRewardAuthorization']}),
 saveRewardAuthorization:b.mutation({query:body=>({url:url+'/reward-authorization',method:'PUT',body}),transformResponse:unwrapEnvelope,invalidatesTags:(_r,e)=>e?[]:['AdRewardAuthorization','AppConfig']})
})});
export const {useGetAdsQuery,useSaveAdsMutation,useGetRewardAuthorizationQuery,useSaveRewardAuthorizationMutation}=adsApi;
