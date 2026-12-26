import {baseApi,WORKSPACE,unwrapEnvelope} from '../../../api/baseApi';
export const analyticsApi=baseApi.injectEndpoints({endpoints:b=>({
  getUserAnalytics:b.query({query:({days=30}={})=>({url:WORKSPACE+'/analytics/users',params:{days}}),transformResponse:unwrapEnvelope,providesTags:['UserAnalytics']})
})});
export const {useGetUserAnalyticsQuery}=analyticsApi;
