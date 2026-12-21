import { createContext, useContext } from 'react'
import type { WishlistEntry } from './wishlist'

export interface CartDrawerContextValue {
  isOpen: boolean
  open: () => void
  close: () => void
  bagCount: number
  wishlist: WishlistEntry[]
  addToWishlist: (entry: WishlistEntry) => void
  removeFromWishlist: (variantId: number) => void
}

export const CartDrawerContext = createContext<CartDrawerContextValue | null>(null)

export function useCartDrawer() {
  const context = useContext(CartDrawerContext)
  if (!context) throw new Error('useCartDrawer must be used within CartDrawerProvider')
  return context
}
