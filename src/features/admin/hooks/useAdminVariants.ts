import { useQuery } from '@tanstack/react-query'
import { fetchAdminVariants } from '../api/variants'

export function useAdminVariants() {
  return useQuery({
    queryKey: ['admin-variants'],
    queryFn: fetchAdminVariants,
    staleTime: 30_000,
  })
}
