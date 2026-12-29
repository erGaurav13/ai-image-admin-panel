import {baseApi,WORKSPACE,unwrapEnvelope} from '../../api/baseApi';
const url=WORKSPACE+'/reports',reasons=WORKSPACE+'/report-reasons';
export const reportsApi=baseApi.injectEndpoints({endpoints:b=>({
 getReports:b.query({query:params=>({url,params}),transformResponse:unwrapEnvelope,providesTags:['Reports']}),
 getReportSummary:b.query({query:()=>url+'/summary',transformResponse:unwrapEnvelope,providesTags:['Reports']}),
 getReportDetail:b.query({query:id=>url+'/'+id,transformResponse:unwrapEnvelope,providesTags:['Reports'],keepUnusedDataFor:0}),
 updateReport:b.mutation({query:({id,...body})=>({url:url+'/'+id,method:'PATCH',body}),transformResponse:unwrapEnvelope,invalidatesTags:(_r,e)=>e?[]:['Reports']}),
 getReportReasons:b.query({query:()=>reasons,transformResponse:unwrapEnvelope,providesTags:['ReportReasons']}),
 createReportReason:b.mutation({query:body=>({url:reasons,method:'POST',body}),transformResponse:unwrapEnvelope,invalidatesTags:(_r,e)=>e?[]:['ReportReasons']}),
 updateReportReason:b.mutation({query:({id,...body})=>({url:reasons+'/'+id,method:'PATCH',body}),transformResponse:unwrapEnvelope,invalidatesTags:(_r,e)=>e?[]:['ReportReasons']})
})});
export const {useGetReportsQuery,useGetReportSummaryQuery,useGetReportDetailQuery,useUpdateReportMutation,useGetReportReasonsQuery,useCreateReportReasonMutation,useUpdateReportReasonMutation}=reportsApi;
