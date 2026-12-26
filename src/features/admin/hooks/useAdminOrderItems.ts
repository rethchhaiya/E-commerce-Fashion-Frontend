import { useQuery } from '@tanstack/react-query'
import { fetchAdminOrderItems } from '../api/order-items'

export function useAdminOrderItems() {
  return useQuery({
    queryKey: ['admin-order-items'],
    queryFn: fetchAdminOrderItems,
    staleTime: 30_000,
  })
}
