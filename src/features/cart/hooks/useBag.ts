import { useQuery } from '@tanstack/react-query'
import { useAuth } from '../../../context/auth-context'
import { fetchActiveCart, fetchCartItems } from '../api/cart'

export function useBag() {
  const { customer } = useAuth()

  return useQuery({
    queryKey: ['bag', customer?.id],
    enabled: Boolean(customer),
    retry: false,
    staleTime: 30_000,
    queryFn: async () => {
      const cart = await fetchActiveCart()
      const items = cart ? await fetchCartItems(cart.id) : []
      return { cart, items }
    },
  })
}
