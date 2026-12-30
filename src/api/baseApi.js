import {createApi,fetchBaseQuery} from '@reduxjs/toolkit/query/react';
export const WORKSPACE='/api/v2/admin/workspace';
export const baseApi=createApi({reducerPath:'api',baseQuery:fetchBaseQuery({baseUrl:'/',prepareHeaders:(headers,{arg})=>{const url=typeof arg==='string'?arg:arg.url;if(url.startsWith(WORKSPACE)){const token=sessionStorage.getItem('posiv.workspace.token');if(token)headers.set('X-Admin-Token',token);}return headers;}}),tagTypes:['Health','Summary','Categories','Catalog','Users','Credits','Ads','Feedback','Subscriptions','Logs','AppVersions','AppVersionHistory','Media','UserAnalytics','SelectOptions','Legal','AppConfig','AppConfigHistory','AiProviders','AiProviderHistory','CreditLedger','Privacy','Reports','ReportReasons','AdRewards','AdRewardAuthorization'],endpoints:()=>({})});
export function unwrapEnvelope(response){if(!response?.success)throw new Error(response?.message||'Unexpected API response');return response.data;}
export const errorText=e=>e?.data?.message||e?.error||e?.message||'Request failed';
export const listQuery=(kind)=>({query:({page=1,limit=100}={})=>({url:`${WORKSPACE}/${kind}`,params:{page,limit}}),transformResponse:unwrapEnvelope});
