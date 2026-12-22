import axios from 'axios'
import { useInfiniteQuery, useQuery } from '@tanstack/react-query'

const client = axios.create({ baseURL: 'https://wl-it.ru/api/', timeout: 15000 })

export function useFilters() {
  return useQuery({
    queryKey: ['filters'],
    queryFn: async ({ signal }) => (await client.get('filters', { signal })).data.data,
    staleTime: Infinity,
  })
}

export function useProducts(params) {
  return useInfiniteQuery({
    queryKey: ['products', params],
    initialPageParam: Number(params.page) || 1,
    queryFn: async ({ pageParam, signal }) => {
      const response = await client.get('products', {
        params: { ...params, limit: 12, page: pageParam },
        signal,
      })
      return response.data
    },
    getNextPageParam: ({ meta }) => meta.page < meta.pages ? meta.page + 1 : undefined,
    gcTime: 0,
  })
}

// The training API exposes all 100 products in one request, including gift options.
export function useCartProducts() {
  return useQuery({
    queryKey: ['cart-products'],
    queryFn: async ({ signal }) => {
      const { data } = await client.get('products', { params: { limit: 100 }, signal })
      return data.data
    },
    staleTime: 0,
  })
}
