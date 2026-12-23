import { useQuery } from '@tanstack/react-query'
import { fetchAdminOrders } from '../api/orders'

export function useAdminOrders() {
  return useQuery({
    queryKey: ['admin-orders'],
    queryFn: fetchAdminOrders,
    staleTime: 30_000,
  })
}
