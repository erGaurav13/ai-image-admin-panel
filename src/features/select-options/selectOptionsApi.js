import {baseApi,WORKSPACE,unwrapEnvelope} from '../../api/baseApi';
export const selectOptionsApi=baseApi.injectEndpoints({endpoints:b=>({
  getSelectOptions:b.query({query:()=>WORKSPACE+'/select-options',transformResponse:unwrapEnvelope,providesTags:['SelectOptions'],keepUnusedDataFor:60})
})});
export const {useGetSelectOptionsQuery}=selectOptionsApi;
export const useSelectOptions=()=>useGetSelectOptionsQuery(undefined,{refetchOnMountOrArgChange:30,refetchOnFocus:true});
