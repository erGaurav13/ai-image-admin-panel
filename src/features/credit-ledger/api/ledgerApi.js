import {baseApi,WORKSPACE,unwrapEnvelope} from '../../../api/baseApi';
const url=WORKSPACE+'/credit-ledger';
const mutationTags=['CreditLedger','Users','Credits','Summary','UserAnalytics'];
export const ledgerApi=baseApi.injectEndpoints({endpoints:b=>({
 getLedgerSummary:b.query({query:({days=30}={})=>({url:url+'/summary',params:{days}}),transformResponse:unwrapEnvelope,providesTags:['CreditLedger']}),
 getLedgerTransactions:b.query({query:params=>({url:url+'/transactions',params}),transformResponse:unwrapEnvelope,providesTags:['CreditLedger']}),
 getLedgerEvents:b.query({query:params=>({url:url+'/events',params}),transformResponse:unwrapEnvelope,providesTags:['CreditLedger']}),
 getCreditAccountPreview:b.query({query:firebaseUid=>({url:WORKSPACE+'/users/by-uid',params:{firebaseUid}}),transformResponse:unwrapEnvelope,providesTags:['Users','CreditLedger','Credits']}),
 getLedgerAccount:b.query({query:firebaseUid=>({url:url+'/accounts/by-uid',params:{firebaseUid}}),transformResponse:unwrapEnvelope,providesTags:['CreditLedger']}),
 adjustLedgerCredit:b.mutation({query:body=>({url:url+'/adjustments',method:'POST',body}),transformResponse:unwrapEnvelope,invalidatesTags:mutationTags}),
 resolveLedgerTransaction:b.mutation({query:({id,status,reason})=>({url:url+'/transactions/'+encodeURIComponent(id)+'/resolve',method:'POST',body:{status,reason,confirm:true}}),transformResponse:unwrapEnvelope,invalidatesTags:mutationTags}),
 reconcileLedger:b.mutation({query:()=>({url:url+'/reconcile',method:'POST',body:{confirm:true}}),transformResponse:unwrapEnvelope,invalidatesTags:mutationTags})
})});
export const {useGetLedgerSummaryQuery,useGetLedgerTransactionsQuery,useGetLedgerEventsQuery,useGetLedgerAccountQuery,useLazyGetCreditAccountPreviewQuery,useAdjustLedgerCreditMutation,useResolveLedgerTransactionMutation,useReconcileLedgerMutation}=ledgerApi;
