import { baseApi, unwrapEnvelope } from "../../api/baseApi";
const allowed = (kind) => {
    if (!["styles", "poses"].includes(kind))
        throw new Error("Invalid catalog kind");
    return kind;
};
export const catalogApi = baseApi.injectEndpoints({
    endpoints: (b) => ({

        getCatalog: b.query({
            async queryFn(_arg, _api, _options, fetchWithBQ) {
                const [styles, poses] = await Promise.all([
                    fetchWithBQ("/api/v2/admin/prompt-get"),
                    fetchWithBQ("/api/v2/admin/pose-prompt-get"),
                ]);

                if (styles.error) return { error: styles.error };
                if (poses.error) return { error: poses.error };

                if (!styles.data?.success || !poses.data?.success) {
                    return {
                        error: {
                            status: "CUSTOM_ERROR",
                            error: "Failed to fetch catalog",
                        },
                    };
                }

                return {
                    data: {
                        styles: styles.data.data.styles,
                        poses: poses.data.data,
                    },
                };
            },
            providesTags: ["Catalog"],
        }),

        createItem: b.mutation({
            query: ({ kind, body }) => ({
                url: `dashboard/${allowed(kind)}`,
                method: "POST",
                body,
            }),
            invalidatesTags: ["Catalog", "Store"],
        }),
        updateItem: b.mutation({
            query: ({ kind, id, body }) => ({
                url: `dashboard/${allowed(kind)}/${id}`,
                method: "PUT",
                body,
            }),
            invalidatesTags: ["Catalog", "Store"],
        }),
        deleteItem: b.mutation({
            query: ({ kind, id }) => ({
                url: `dashboard/${allowed(kind)}/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["Catalog", "Store"],
        }),
    }),
});
export const {
    useGetCatalogQuery,
    useCreateItemMutation,
    useUpdateItemMutation,
    useDeleteItemMutation,
} = catalogApi;
