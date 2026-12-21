import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { useLocation, useNavigate, type Location } from 'react-router-dom'
import { useAuth } from '../../context/auth-context'
import { CartDrawerContext } from './cart-drawer-context'
import { useBag } from './hooks/useBag'
import { readWishlist, writeWishlist, type WishlistEntry } from './wishlist'

interface CartLocationState {
  backgroundLocation?: Location
}

export function CartDrawerProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { customer } = useAuth()
  const [wishlist, setWishlist] = useState<WishlistEntry[]>(readWishlist)
  const bag = useBag()

  const isOpen = location.pathname === '/cart'

  const open = useCallback(() => {
    if (!customer) {
      navigate('/login', { state: { from: '/cart' } })
      return
    }
    if (location.pathname !== '/cart') {
      navigate('/cart', { state: { backgroundLocation: location } })
    }
  }, [customer, location, navigate])

  const close = useCallback(() => {
    const backgroundLocation = (location.state as CartLocationState | null)?.backgroundLocation
    if (backgroundLocation) {
      navigate(-1)
    } else {
      navigate('/', { replace: true })
    }
  }, [location, navigate])

  const addToWishlist = useCallback((entry: WishlistEntry) => {
    setWishlist((previous) => {
      if (previous.some((item) => item.variantId === entry.variantId)) return previous
      const next = [...previous, entry]
      writeWishlist(next)
      return next
    })
  }, [])

  const removeFromWishlist = useCallback((variantId: number) => {
    setWishlist((previous) => {
      const next = previous.filter((item) => item.variantId !== variantId)
      writeWishlist(next)
      return next
    })
  }, [])

  const bagCount = (bag.data?.items ?? []).reduce((sum, item) => sum + item.quantity, 0)

  const value = useMemo(
    () => ({
      isOpen,
      open,
      close,
      bagCount,
      wishlist,
      addToWishlist,
      removeFromWishlist,
    }),
    [isOpen, open, close, bagCount, wishlist, addToWishlist, removeFromWishlist],
  )

  return <CartDrawerContext.Provider value={value}>{children}</CartDrawerContext.Provider>
}
