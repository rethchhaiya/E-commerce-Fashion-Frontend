import { useEffect, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import { ChevronDown, Heart, ShoppingBag, X } from 'lucide-react'
import { useAuth } from '../../context/auth-context'
import { getApiErrorMessage } from '../../lib/api-error'
import { formatPrice } from '../../lib/format-price'
import { fetchProducts, fetchProductVariants } from '../catalog/api/products'
import { CATALOG_STALE_TIME_MS } from '../catalog/constants'
import { addVariantToBag, deleteCartItem, updateCartItem } from './api/cart'
import type { CartItem, CartItemInput } from './types/cart'
import type { BagLine } from './types/bag'
import { useCartDrawer } from './cart-drawer-context'
import { useBag } from './hooks/useBag'
import type { WishlistEntry } from './wishlist'
import BagItemRow from './components/BagItemRow'
import WishlistRow from './components/WishlistRow'

function TabButton({
  active,
  count,
  label,
  onClick,
}: {
  active: boolean
  count: number
  label: string
  onClick: () => void
}) {
  return (
    <button
      aria-pressed={active}
      className={`relative flex cursor-pointer items-center gap-1.5 border-0 bg-transparent pb-3 text-[11px] tracking-[1.5px] uppercase transition-colors ${
        active
          ? "text-[#111] after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-[#111] after:content-['']"
          : 'text-[#8f8c87] hover:text-[#111]'
      }`}
      type="button"
      onClick={onClick}
    >
      {label}
      <span
        className={`inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] leading-4 tracking-normal tabular-nums ${
          active ? 'bg-[#111] text-white' : 'bg-[#eceae6] text-[#494744]'
        }`}
      >
        {count}
      </span>
    </button>
  )
}

function BagSkeleton() {
  return (
    <div className="animate-pulse space-y-5 py-5">
      {[0, 1].map((item) => (
        <div className="flex gap-3.5" key={item}>
          <div className="h-37.5 w-27.5 shrink-0 bg-[#f0efec]" />
          <div className="flex-1">
            <div className="h-3 w-2/3 bg-[#eeece8]" />
            <div className="mt-2 h-2.5 w-1/2 bg-[#f0efec]" />
            <div className="mt-6 h-8 w-full bg-[#f4f3f0]" />
            <div className="mt-3 ml-auto h-3 w-20 bg-[#eeece8]" />
          </div>
        </div>
      ))}
    </div>
  )
}

function EmptyBag({ onContinue }: { onContinue: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <ShoppingBag aria-hidden="true" className="text-[#c9c7c2]" size={28} strokeWidth={1.2} />
      <p className="mt-3 text-[12px] text-[#67645f]">Your bag is empty.</p>
      <button
        className="mt-4 cursor-pointer border-0 border-b border-[#111] bg-transparent pb-0.5 text-[11px] text-[#111]"
        type="button"
        onClick={onContinue}
      >
        Continue shopping
      </button>
    </div>
  )
}

function EmptyWishlist() {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <Heart aria-hidden="true" className="text-[#c9c7c2]" size={28} strokeWidth={1.2} />
      <p className="mt-3 text-[12px] text-[#67645f]">Your wishlist is empty.</p>
    </div>
  )
}

export default function CartDrawer() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { customer, logout } = useAuth()
  const { isOpen, close, bagCount, wishlist, addToWishlist, removeFromWishlist } = useCartDrawer()
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const [tab, setTab] = useState<'bag' | 'wishlist'>('bag')
  const [breakdownOpen, setBreakdownOpen] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const [checkoutNotice, setCheckoutNotice] = useState(false)

  const bag = useBag()
  const productsQuery = useQuery({
    queryKey: ['products', 'all'],
    enabled: isOpen,
    staleTime: CATALOG_STALE_TIME_MS,
    queryFn: fetchProducts,
  })
  const variantsQuery = useQuery({
    queryKey: ['product-variants', 'all'],
    enabled: isOpen,
    staleTime: CATALOG_STALE_TIME_MS,
    queryFn: fetchProductVariants,
  })

  useEffect(() => {
    if (!isOpen) return
    closeButtonRef.current?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    document.addEventListener('keydown', handleKeyDown)

    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = originalOverflow
    }
  }, [isOpen, close])

  const invalidateBag = () => {
    void queryClient.invalidateQueries({ queryKey: ['bag'] })
  }

  const handleError = (error: unknown, fallback: string) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      logout()
      navigate('/login', { state: { from: '/cart' } })
      return
    }
    setActionError(getApiErrorMessage(error, fallback))
  }

  const updateItem = useMutation({
    mutationFn: ({ itemId, input }: { itemId: number; input: CartItemInput }) =>
      updateCartItem(itemId, input),
    onMutate: () => setActionError(null),
    onSuccess: () => {
      invalidateBag()
    },
    onError: (error) => handleError(error, 'Unable to update this item. Please try again.'),
  })

  const removeItem = useMutation({
    mutationFn: (itemId: number) => deleteCartItem(itemId),
    onMutate: () => setActionError(null),
    onSuccess: () => {
      invalidateBag()
    },
    onError: (error) => handleError(error, 'Unable to remove this item. Please try again.'),
  })

  const moveToBag = useMutation({
    mutationFn: (variantId: number) =>
      addVariantToBag({ customerId: customer?.id ?? 0, variantId, quantity: 1 }),
    onMutate: () => setActionError(null),
    onSuccess: (_data, variantId) => {
      removeFromWishlist(variantId)
      invalidateBag()
    },
    onError: (error) => handleError(error, 'Unable to move this item to your bag. Please try again.'),
  })

  const products = productsQuery.data ?? []
  const variants = variantsQuery.data ?? []

  const lines: BagLine[] = (bag.data?.items ?? []).map((item) => {
    const variant = variants.find((entry) => entry.id === item.variantId) ?? null
    const product = variant ? (products.find((entry) => entry.id === variant.productId) ?? null) : null
    const soldOut =
      !variant || !product || !variant.isActive || !product.isActive || variant.stockQuantity <= 0
    return { item, variant, product, soldOut }
  })

  const variantsInBag = lines.map((line) => line.item.variantId)
  const availableLines = lines.filter((line) => !line.soldOut)
  const subtotal = availableLines.reduce(
    (sum, line) => sum + (line.variant?.price ?? 0) * line.item.quantity,
    0,
  )
  const deliveryFee = 0
  const amountToPay = subtotal + deliveryFee
  const availableCount = availableLines.reduce((sum, line) => sum + line.item.quantity, 0)

  const isLoading = bag.isPending || productsQuery.isPending || variantsQuery.isPending
  const isError = bag.isError || productsQuery.isError || variantsQuery.isError
  const error = bag.error ?? productsQuery.error ?? variantsQuery.error

  const retry = () => {
    if (bag.isError) void bag.refetch()
    if (productsQuery.isError) void productsQuery.refetch()
    if (variantsQuery.isError) void variantsQuery.refetch()
  }

  const handleQuantityChange = (item: CartItem, quantity: number) => {
    updateItem.mutate({
      itemId: item.id,
      input: { cartId: item.cartId, variantId: item.variantId, quantity },
    })
  }

  const handleSizeChange = (item: CartItem, variantId: number) => {
    updateItem.mutate({
      itemId: item.id,
      input: { cartId: item.cartId, variantId, quantity: item.quantity },
    })
  }

  const handleRemove = (item: CartItem) => {
    removeItem.mutate(item.id)
  }

  const handleMoveToWishlist = (line: BagLine) => {
    if (!line.product || !line.variant) return
    addToWishlist({
      productId: line.product.id,
      variantId: line.variant.id,
      addedAt: new Date().toISOString(),
    })
    removeItem.mutate(line.item.id)
  }

  const handleMoveToBag = (entry: WishlistEntry) => {
    moveToBag.mutate(entry.variantId)
  }

  const itemPending = updateItem.isPending || removeItem.isPending

  return (
    <div
      aria-hidden={!isOpen}
      className={`fixed inset-0 z-50 ${isOpen ? '' : 'pointer-events-none'}`}
      inert={!isOpen}
    >
      <div
        aria-hidden="true"
        className={`absolute inset-0 bg-black/45 transition-opacity duration-250 ${
          isOpen ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={close}
      />

      <aside
        aria-label="Shopping bag"
        aria-modal="true"
        className={`absolute inset-y-0 right-0 flex w-full flex-col bg-white shadow-[-12px_0_40px_rgba(0,0,0,0.12)] transition-transform duration-250 ease-out min-[520px]:w-120 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        role="dialog"
      >
        <div className="flex items-center justify-between border-b border-[#e9e7e3] px-5 pt-5">
          <div className="flex gap-6">
            <TabButton
              active={tab === 'bag'}
              count={bagCount}
              label="Bag"
              onClick={() => setTab('bag')}
            />
            <TabButton
              active={tab === 'wishlist'}
              count={wishlist.length}
              label="Wishlist"
              onClick={() => setTab('wishlist')}
            />
          </div>
          <button
            aria-label="Close bag"
            className="mb-3 grid cursor-pointer place-items-center border-0 bg-transparent p-1 text-[#111] transition-opacity hover:opacity-60"
            ref={closeButtonRef}
            type="button"
            onClick={close}
          >
            <X aria-hidden="true" size={18} strokeWidth={1.5} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-5">
          {actionError && (
            <p className="pt-3 text-[11px] text-[#b21e1e]" role="alert">
              {actionError}
            </p>
          )}

          {isLoading ? (
            <BagSkeleton />
          ) : isError ? (
            <div className="py-10 text-center">
              <p className="text-[12px] text-[#67645f]">
                {getApiErrorMessage(error, 'Unable to load your bag. Please try again.')}
              </p>
              <button
                className="mt-4 cursor-pointer border border-[#111] bg-white px-5 py-2 text-[11px] text-[#111] transition-colors hover:bg-[#111] hover:text-white"
                type="button"
                onClick={retry}
              >
                Try again
              </button>
            </div>
          ) : tab === 'bag' ? (
            lines.length === 0 ? (
              <EmptyBag onContinue={close} />
            ) : (
              <ul className="divide-y divide-[#eceae6]">
                {lines.map((line) => (
                  <li key={line.item.id}>
                    <BagItemRow
                      line={line}
                      pending={itemPending}
                      sizeOptions={variants.filter(
                        (variant) => variant.productId === line.product?.id,
                      )}
                      variantsInBag={variantsInBag}
                      onMoveToWishlist={handleMoveToWishlist}
                      onQuantityChange={handleQuantityChange}
                      onRemove={handleRemove}
                      onSizeChange={handleSizeChange}
                    />
                  </li>
                ))}
              </ul>
            )
          ) : wishlist.length === 0 ? (
            <EmptyWishlist />
          ) : (
            <ul className="divide-y divide-[#eceae6]">
              {wishlist.map((entry) => (
                <li key={entry.variantId}>
                  <WishlistRow
                    entry={entry}
                    pending={moveToBag.isPending}
                    product={products.find((product) => product.id === entry.productId) ?? null}
                    variant={variants.find((variant) => variant.id === entry.variantId) ?? null}
                    onMoveToBag={handleMoveToBag}
                    onRemove={removeFromWishlist}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>

        {tab === 'bag' && (
          <div className="border-t border-[#e9e7e3] px-5 pt-1 pb-5">
            <button
              aria-expanded={breakdownOpen}
              className="flex w-full cursor-pointer items-center justify-between border-0 bg-transparent py-3 text-left"
              type="button"
              onClick={() => setBreakdownOpen((open) => !open)}
            >
              <span className="text-[11px] tracking-[1.2px] text-[#494744] uppercase">
                Amount to pay
              </span>
              <span className="flex items-center gap-2 text-[15px] text-[#111]">
                {formatPrice(amountToPay)}
                <ChevronDown
                  aria-hidden="true"
                  className={`transition-transform duration-200 ${breakdownOpen ? 'rotate-180' : ''}`}
                  size={15}
                  strokeWidth={1.6}
                />
              </span>
            </button>

            {breakdownOpen && (
              <dl className="space-y-1.5 border-t border-[#f0efec] py-3 text-[11px] text-[#67645f]">
                <div className="flex justify-between">
                  <dt>Total</dt>
                  <dd className="text-[#111]">{formatPrice(subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Save</dt>
                  <dd className="text-[#111]">{formatPrice(0)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Delivery fee</dt>
                  <dd className="text-[#111]">
                    {deliveryFee === 0 ? 'Free' : formatPrice(deliveryFee)}
                  </dd>
                </div>
              </dl>
            )}

            <button
              className="mt-1 min-h-11 w-full cursor-pointer border border-[#111] bg-[#111] px-5 text-[11px] font-medium tracking-[1px] text-white uppercase transition-colors hover:bg-white hover:text-[#111] disabled:cursor-not-allowed disabled:border-[#c9c7c2] disabled:bg-[#c9c7c2] disabled:hover:bg-[#c9c7c2] disabled:hover:text-white"
              disabled={availableCount === 0}
              type="button"
              onClick={() => setCheckoutNotice(true)}
            >
              Checkout
            </button>
            {checkoutNotice && (
              <p className="mt-2 text-center text-[10px] text-[#8f8c87]">Checkout is coming soon.</p>
            )}
          </div>
        )}
      </aside>
    </div>
  )
}
