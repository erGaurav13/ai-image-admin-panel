import {baseApi,WORKSPACE,unwrapEnvelope} from '../../api/baseApi';
const url=WORKSPACE+'/ad-rewards';
export const rewardsApi=baseApi.injectEndpoints({endpoints:b=>({
 getRewardTransactions:b.query({query:params=>({url,params}),transformResponse:unwrapEnvelope,providesTags:['AdRewards']}),
 getRewardSummary:b.query({query:day=>({url:url+'/summary',params:{day}}),transformResponse:unwrapEnvelope,providesTags:['AdRewards']})
})});
export const {useGetRewardTransactionsQuery,useGetRewardSummaryQuery}=rewardsApi;
