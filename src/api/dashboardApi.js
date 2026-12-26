import { baseApi, unwrapEnvelope } from './baseApi';
export const dashboardApi = baseApi.injectEndpoints({
    endpoints: b => ({
        getStore: b.query({ query: () => 'dashboard/store', transformResponse: unwrapEnvelope, providesTags: ['Store'] }), saveStore: b.mutation({ query: body => ({ url: 'dashboard/store', method: 'PUT', body }), invalidatesTags: ['Store', 'Catalog'] }), getHealth: b.query({
            query: () => "/health",
        }), getLogs: b.query({ query: () => 'dashboard/logs', transformResponse: unwrapEnvelope, providesTags: ['Logs'] }), clearLogs: b.mutation({ query: () => ({ url: 'dashboard/logs/clear', method: 'POST' }), invalidatesTags: ['Logs'] })
    })
});
export const { useGetStoreQuery, useSaveStoreMutation, useGetHealthQuery, useGetLogsQuery, useClearLogsMutation } = dashboardApi;
