import {baseApi,WORKSPACE,unwrapEnvelope} from '../../api/baseApi';
export const categoriesApi=baseApi.injectEndpoints({endpoints:b=>({
 getCategories:b.query({query:()=>WORKSPACE+'/categories',transformResponse:unwrapEnvelope,providesTags:['Categories']}),
 createCategory:b.mutation({query:body=>({url:WORKSPACE+'/categories',method:'POST',body}),transformResponse:unwrapEnvelope,invalidatesTags:['Categories','Catalog']}),
 updateCategory:b.mutation({query:({id,body})=>({url:WORKSPACE+'/categories/'+id,method:'PATCH',body}),transformResponse:unwrapEnvelope,invalidatesTags:['Categories','Catalog','Summary']})
})});
export const {useGetCategoriesQuery,useCreateCategoryMutation,useUpdateCategoryMutation}=categoriesApi;
