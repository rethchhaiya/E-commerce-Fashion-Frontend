import { useState } from 'react'
import { Star } from 'lucide-react'
import type { ProductDetail } from '../data/product'
import QuantityStepper from './QuantityStepper'
import SizeSelector from './SizeSelector'

interface ProductInfoProps {
  product: ProductDetail
}

function formatPrice(value: number, currency: string) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(value)
}

export default function ProductInfo({ product }: ProductInfoProps) {
  const [selectedSize, setSelectedSize] = useState(product.defaultSize)
  const [quantity, setQuantity] = useState(1)

  return (
    <div className="pt-1 max-[820px]:pt-0">
      <h1 className="font-serif text-[clamp(32px,3.4vw,48px)] leading-[1.15] font-normal tracking-[-0.02em] text-[#111]">
        {product.name}
      </h1>

      <div className="mt-4.5 flex items-center gap-2">
        <Star aria-hidden="true" className="h-4 w-4 fill-[#111] text-[#111]" strokeWidth={1.5} />
        <span className="text-[13px] text-[#111]">{product.rating.toFixed(1)}</span>
        <span className="ml-1 text-[12px] text-[#77736d]">
          {product.reviewCount} reviews
        </span>
      </div>

      <div className="mt-6 flex items-baseline gap-3">
        <span className="text-[24px] leading-none tracking-[-0.02em] text-[#111]">
          {formatPrice(product.price, product.currency)}
        </span>
        {product.compareAtPrice !== null && (
          <span className="text-[15px] text-[#8f8c87] line-through">
            {formatPrice(product.compareAtPrice, product.currency)}
          </span>
        )}
      </div>

      <p className="mt-6 max-w-110 text-[14px] leading-[1.75] text-[#5b5955]">
        {product.description}
      </p>

      <div className="mt-9">
        <SizeSelector
          selected={selectedSize}
          sizes={product.sizes}
          onSelect={setSelectedSize}
        />
      </div>

      <div className="mt-9 flex items-stretch gap-3">
        <QuantityStepper value={quantity} onChange={setQuantity} />
        <button
          className="min-h-13 flex-1 cursor-pointer border border-[#111] bg-[#111] px-6 text-[13px] tracking-[0.02em] text-white transition-colors hover:bg-[#2a2a2a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111] active:bg-black"
          type="button"
        >
          Order
        </button>
      </div>
    </div>
  )
}
