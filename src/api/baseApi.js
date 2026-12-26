import {createApi,fetchBaseQuery} from '@reduxjs/toolkit/query/react';
export const baseApi=createApi({reducerPath:'api',baseQuery:fetchBaseQuery({baseUrl:'/'}),tagTypes:['Store','Catalog','Logs'],endpoints:()=>({})});
export function unwrapEnvelope(response){if(!response?.success)throw new Error(response?.message||'Unexpected API response');return response.data;}
export const errorText=e=>e?.data?.message||e?.error||e?.message||'Request failed';
