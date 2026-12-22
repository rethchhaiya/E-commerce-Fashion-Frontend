import { useQuery } from '@tanstack/react-query'
import { fetchAdminOverview } from '../api/overview'

export function useAdminOverview() {
  return useQuery({
    queryKey: ['admin-overview'],
    queryFn: fetchAdminOverview,
    staleTime: 30_000,
  })
}
