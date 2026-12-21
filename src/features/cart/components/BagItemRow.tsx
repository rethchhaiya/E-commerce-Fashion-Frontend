import { Heart, Trash2 } from 'lucide-react'
import type { ProductVariant } from '../../catalog/types/catalog'
import { PRODUCT_IMAGE_PLACEHOLDER } from '../../catalog/constants'
import { formatPrice } from '../../../lib/format-price'
import type { CartItem } from '../types/cart'
import type { BagLine } from '../types/bag'

interface BagItemRowProps {
  line: BagLine
  sizeOptions: ProductVariant[]
  variantsInBag: number[]
  pending: boolean
  originalPrice?: number | null
  onQuantityChange: (item: CartItem, quantity: number) => void
  onSizeChange: (item: CartItem, variantId: number) => void
  onRemove: (item: CartItem) => void
  onMoveToWishlist: (line: BagLine) => void
}

const selectClass =
  'w-full cursor-pointer border border-[#d5d3ce] bg-white px-2 py-1.5 text-[11px] text-[#222] outline-none transition-colors hover:border-[#111] focus-visible:border-[#111] disabled:cursor-not-allowed disabled:border-[#e7e5e1] disabled:bg-[#f7f6f4] disabled:text-[#b1aea9]'

function splitVariantName(name: string) {
  const parts = name
    .split('/')
    .map((part) => part.trim())
    .filter(Boolean)
  if (parts.length <= 1) return { color: null, size: name }
  return { color: parts.slice(0, -1).join(' / '), size: parts[parts.length - 1] }
}

export default function BagItemRow({
  line,
  sizeOptions,
  variantsInBag,
  pending,
  originalPrice = null,
  onQuantityChange,
  onSizeChange,
  onRemove,
  onMoveToWishlist,
}: BagItemRowProps) {
  const { item, variant, product, soldOut } = line
  const productName = product?.name ?? 'Unavailable item'
  const price = variant?.price ?? 0
  const { color } = splitVariantName(variant?.variantName ?? '')

  const maxQuantity = Math.max(variant?.stockQuantity ?? 1, item.quantity)
  const quantityOptions = Array.from({ length: maxQuantity }, (_, index) => index + 1)

  const hasDiscount = originalPrice !== null && originalPrice > price
  const discountPercent = hasDiscount
    ? Math.round(((originalPrice - price) / originalPrice) * 10000) / 100
    : 0

  return (
    <article className="flex gap-3.5 py-5">
      <div className="w-27.5 shrink-0">
        <div className="relative h-37.5 w-27.5 overflow-hidden bg-[#f0efec]">
          <img
            alt={productName}
            className={`block h-full w-full object-cover ${soldOut ? 'opacity-40' : ''}`}
            decoding="async"
            src={product?.imageUrl ?? PRODUCT_IMAGE_PLACEHOLDER}
          />
          {soldOut && (
            <span className="absolute inset-x-0 bottom-0 bg-white/90 py-1 text-center text-[9px] font-medium tracking-[1.2px] text-[#b21e1e] uppercase">
              Sold out
            </span>
          )}
        </div>
        <button
          className="mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-1 border-0 bg-transparent text-[9px] tracking-[1px] text-[#77736d] uppercase transition-colors hover:text-[#111] disabled:cursor-not-allowed disabled:opacity-50"
          disabled={pending || !variant || !product}
          type="button"
          onClick={() => onMoveToWishlist(line)}
        >
          <Heart aria-hidden="true" size={11} strokeWidth={1.5} />
          Move to wishlist
        </button>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className={`min-w-0 ${soldOut ? 'opacity-50' : ''}`}>
            <p className="text-[9px] tracking-[1.4px] text-[#8f8c87] uppercase">Fashion</p>
            <h3 className="mt-0.5 truncate text-[12px] font-medium text-[#111]">{productName}</h3>
            <p className="mt-0.5 text-[10px] text-[#8f8c87]">
              Code: {variant?.sku ?? '—'}
              {color ? ` · Color: ${color}` : ''}
            </p>
          </div>
          <button
            aria-label={`Remove ${productName} from bag`}
            className="shrink-0 cursor-pointer border-0 bg-transparent p-1 text-[#b21e1e] transition-opacity hover:opacity-70 disabled:cursor-not-allowed disabled:opacity-40"
            disabled={pending}
            type="button"
            onClick={() => onRemove(item)}
          >
            <Trash2 aria-hidden="true" size={14} strokeWidth={1.6} />
          </button>
        </div>

        <div className={`mt-3 grid grid-cols-2 gap-2 ${soldOut ? 'opacity-50' : ''}`}>
          <label className="block">
            <span className="mb-1 block text-[9px] tracking-[1.2px] text-[#8f8c87] uppercase">Size</span>
            <select
              aria-label="Size"
              className={selectClass}
              disabled={soldOut || pending}
              value={item.variantId}
              onChange={(event) => onSizeChange(item, Number(event.target.value))}
            >
              {sizeOptions.length === 0 && (
                <option value={item.variantId}>{variant?.variantName ?? 'Unavailable'}</option>
              )}
              {sizeOptions.map((option) => (
                <option
                  disabled={
                    option.stockQuantity <= 0 ||
                    (option.id !== item.variantId && variantsInBag.includes(option.id))
                  }
                  key={option.id}
                  value={option.id}
                >
                  {option.variantName}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-[9px] tracking-[1.2px] text-[#8f8c87] uppercase">Quantity</span>
            <select
              aria-label="Quantity"
              className={selectClass}
              disabled={soldOut || pending}
              value={item.quantity}
              onChange={(event) => onQuantityChange(item, Number(event.target.value))}
            >
              {quantityOptions.map((quantity) => (
                <option key={quantity} value={quantity}>
                  {quantity}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-2.5 flex flex-wrap items-baseline justify-end gap-x-2 gap-y-0.5">
          {hasDiscount && (
            <>
              <span className="text-[10px] text-[#9a9792] line-through">{formatPrice(originalPrice)}</span>
              <span className="text-[9px] text-[#b21e1e]">
                {discountPercent.toFixed(2)}% off, -{formatPrice(originalPrice - price)}
              </span>
            </>
          )}
          <span className={`text-[13px] ${soldOut ? 'text-[#9a9792] line-through' : 'text-[#b21e1e]'}`}>
            {formatPrice(price)}
          </span>
        </div>
      </div>
    </article>
  )
}
