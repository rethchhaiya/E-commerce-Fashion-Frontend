import { useQuery } from '@tanstack/react-query'
import { fetchAdminInventory } from '../api/inventory'

export function useAdminInventory() {
  return useQuery({
    queryKey: ['admin-inventory'],
    queryFn: fetchAdminInventory,
    staleTime: 30_000,
  })
}
