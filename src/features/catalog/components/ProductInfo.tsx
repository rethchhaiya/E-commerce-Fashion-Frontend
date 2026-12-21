import { useState } from 'react'
import axios from 'axios'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useLocation, useNavigate } from 'react-router-dom'
import { Star } from 'lucide-react'
import type { Product, ProductVariant, Review } from '../types/catalog'
import { useAuth } from '../../../context/auth-context'
import { getApiErrorMessage } from '../../../lib/api-error'
import { formatPrice } from '../../../lib/format-price'
import { addVariantToBag } from '../../cart/api/cart'
import QuantityStepper from './QuantityStepper'
import SizeSelector from './SizeSelector'

interface ProductInfoProps {
  product: Product
  variants: ProductVariant[]
  reviews: Review[]
}

export default function ProductInfo({ product, variants, reviews }: ProductInfoProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const queryClient = useQueryClient()
  const { customer, logout } = useAuth()
  const initialVariant = variants.find((variant) => variant.stockQuantity > 0) ?? variants[0] ?? null
  const [selectedVariantId, setSelectedVariantId] = useState<number | null>(initialVariant?.id ?? null)
  const [quantity, setQuantity] = useState(1)

  const addToBag = useMutation({
    mutationFn: addVariantToBag,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['bag'] })
    },
    onError: (error) => {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        logout()
        navigate('/login', { state: { from: location.pathname } })
      }
    },
  })

  const selectedVariant = variants.find((variant) => variant.id === selectedVariantId) ?? null
  const reviewCount = reviews.length
  const averageRating = reviewCount
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviewCount
    : null
  const unavailable = selectedVariant === null || selectedVariant.stockQuantity <= 0
  const maxQuantity = Math.max(1, selectedVariant?.stockQuantity ?? 1)

  const sizeOptions = variants.map((variant) => ({
    id: variant.id,
    label: variant.variantName,
    disabled: variant.stockQuantity <= 0,
  }))

  const selectVariant = (variantId: number) => {
    setSelectedVariantId(variantId)
    setQuantity(1)
    addToBag.reset()
  }

  const changeQuantity = (value: number) => {
    setQuantity(value)
    addToBag.reset()
  }

  const handleOrder = () => {
    if (!customer) {
      navigate('/login', { state: { from: location.pathname } })
      return
    }
    if (!selectedVariant) return
    addToBag.mutate({ customerId: customer.id, variantId: selectedVariant.id, quantity })
  }

  return (
    <div className="pt-1 max-[820px]:pt-0">
      <h1 className="font-serif text-[clamp(32px,3.4vw,48px)] leading-[1.15] font-normal tracking-[-0.02em] text-[#111]">
        {product.name}
      </h1>

      <div className="mt-4.5 flex items-center gap-2">
        <Star
          aria-hidden="true"
          className={`h-4 w-4 ${averageRating !== null ? 'fill-[#111] text-[#111]' : 'fill-none text-[#77736d]'}`}
          strokeWidth={1.5}
        />
        {averageRating !== null ? (
          <>
            <span className="text-[13px] text-[#111]">{averageRating.toFixed(1)}</span>
            <span className="ml-1 text-[12px] text-[#77736d]">
              {reviewCount} {reviewCount === 1 ? 'review' : 'reviews'}
            </span>
          </>
        ) : (
          <span className="text-[12px] text-[#77736d]">No reviews yet</span>
        )}
      </div>

      {selectedVariant ? (
        <div className="mt-6 flex items-baseline gap-3">
          <span className="text-[24px] leading-none tracking-[-0.02em] text-[#111]">
            {formatPrice(selectedVariant.price)}
          </span>
        </div>
      ) : (
        <p className="mt-6 text-[13px] text-[#77736d]">Price unavailable</p>
      )}

      <p className="mt-6 max-w-110 text-[14px] leading-[1.75] text-[#5b5955]">
        {product.description?.trim() || 'No description available.'}
      </p>

      <div className="mt-9">
        <SizeSelector
          options={sizeOptions}
          selectedId={selectedVariantId}
          onSelect={selectVariant}
        />
      </div>

      <div className="mt-9 flex items-stretch gap-3">
        <QuantityStepper max={maxQuantity} value={quantity} onChange={changeQuantity} />
        <button
          className="min-h-13 flex-1 cursor-pointer border border-[#111] bg-[#111] px-6 text-[13px] tracking-[0.02em] text-white transition-colors hover:bg-[#2a2a2a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111] active:bg-black disabled:cursor-not-allowed disabled:border-[#c9c7c2] disabled:bg-[#c9c7c2] disabled:text-white disabled:hover:bg-[#c9c7c2]"
          disabled={unavailable || addToBag.isPending}
          type="button"
          onClick={handleOrder}
        >
          {addToBag.isPending ? 'Adding...' : 'Order'}
        </button>
      </div>

      {addToBag.isSuccess && (
        <p className="mt-3 text-[12px] text-[#5b5955]" role="status">Added to bag.</p>
      )}

      {addToBag.isError && (
        <p className="mt-3 text-[12px] text-[#b21e1e]" role="alert">
          {getApiErrorMessage(addToBag.error, 'Unable to add this item to your bag. Please try again.')}
        </p>
      )}
    </div>
  )
}
