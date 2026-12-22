import { useQuery } from '@tanstack/react-query'
import { fetchAdminProducts } from '../api/products'

export function useAdminProducts() {
  return useQuery({
    queryKey: ['admin-products'],
    queryFn: fetchAdminProducts,
    staleTime: 30_000,
  })
}
