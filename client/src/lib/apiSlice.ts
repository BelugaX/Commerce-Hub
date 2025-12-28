import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { Product, Category, User } from "@shared/schema";

export const apiSlice = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({ baseUrl: "/api" }),
  endpoints: (builder) => ({
    getProducts: builder.query<Product[], void>({
      query: () => "/products",
    }),
    getProduct: builder.query<Product, number>({
      query: (id) => `/products/${id}`,
    }),
    getCategories: builder.query<Category[], void>({
      query: () => "/categories",
    }),
    getMe: builder.query<User, void>({
      query: () => "/me",
    }),
  }),
});

export const {
  useGetProductsQuery,
  useGetProductQuery,
  useGetCategoriesQuery,
  useGetMeQuery,
} = apiSlice;
