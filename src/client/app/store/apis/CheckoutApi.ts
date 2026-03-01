import { apiSlice } from "../slices/ApiSlice";

export const checkoutApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    initiateCheckout: builder.mutation({
      query: (data) => ({
        url: "/checkout",
        method: "POST",
        body: data,
        credentials: "include",
      }),
    }),
  }),
});

export const { useInitiateCheckoutMutation } = checkoutApi;
