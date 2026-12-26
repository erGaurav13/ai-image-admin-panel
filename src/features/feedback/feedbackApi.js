import {baseApi,WORKSPACE,unwrapEnvelope} from '../../api/baseApi';
const url=WORKSPACE+'/feedback';
export const feedbackApi=baseApi.injectEndpoints({endpoints:b=>({
 getFeedback:b.query({query:params=>({url,params}),transformResponse:unwrapEnvelope,providesTags:['Feedback']}),
 getFeedbackSummary:b.query({query:({days=30}={})=>({url:url+'/summary',params:{days}}),transformResponse:unwrapEnvelope,providesTags:['Feedback']}),
 getFeedbackDetail:b.query({query:id=>url+'/'+id,transformResponse:unwrapEnvelope,providesTags:['Feedback']}),
 updateFeedback:b.mutation({query:({id,...body})=>({url:url+'/'+id,method:'PATCH',body}),transformResponse:unwrapEnvelope,invalidatesTags:(_r,e)=>e?[]:['Feedback']})
})});
export const {useGetFeedbackQuery,useGetFeedbackSummaryQuery,useGetFeedbackDetailQuery,useUpdateFeedbackMutation}=feedbackApi;
