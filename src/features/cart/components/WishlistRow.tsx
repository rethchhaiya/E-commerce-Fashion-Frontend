import { Heart } from 'lucide-react'
import { PRODUCT_IMAGE_PLACEHOLDER } from '../../catalog/constants'
import type { Product, ProductVariant } from '../../catalog/types/catalog'
import { formatPrice } from '../../../lib/format-price'
import type { WishlistEntry } from '../wishlist'

interface WishlistRowProps {
  entry: WishlistEntry
  product: Product | null
  variant: ProductVariant | null
  pending: boolean
  onMoveToBag: (entry: WishlistEntry) => void
  onRemove: (variantId: number) => void
}

export default function WishlistRow({
  entry,
  product,
  variant,
  pending,
  onMoveToBag,
  onRemove,
}: WishlistRowProps) {
  const productName = product?.name ?? 'Unavailable item'
  const soldOut = !variant || !product || !variant.isActive || !product.isActive || variant.stockQuantity <= 0

  return (
    <article className="flex gap-3.5 py-5">
      <div className="relative h-27.5 w-20 shrink-0 overflow-hidden bg-[#f0efec]">
        <img
          alt={productName}
          className={`block h-full w-full object-cover ${soldOut ? 'opacity-40' : ''}`}
          decoding="async"
          src={product?.imageUrl ?? PRODUCT_IMAGE_PLACEHOLDER}
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate text-[12px] font-medium text-[#111]">{productName}</h3>
            <p className="mt-0.5 text-[10px] text-[#8f8c87]">{variant?.variantName ?? 'Unavailable'}</p>
            <p className="mt-1 text-[12px] text-[#111]">{variant ? formatPrice(variant.price) : '—'}</p>
            {soldOut && (
              <p className="mt-1 text-[9px] font-medium tracking-[1.2px] text-[#b21e1e] uppercase">Sold out</p>
            )}
          </div>
          <button
            aria-label={`Remove ${productName} from wishlist`}
            className="shrink-0 cursor-pointer border-0 bg-transparent p-1 text-[#b21e1e] transition-opacity hover:opacity-70"
            type="button"
            onClick={() => onRemove(entry.variantId)}
          >
            <Heart aria-hidden="true" className="fill-current" size={14} strokeWidth={1.6} />
          </button>
        </div>

        <button
          className="mt-auto inline-flex h-8 items-center justify-center self-start border border-[#111] bg-white px-4 text-[10px] tracking-[1px] text-[#111] uppercase transition-colors hover:bg-[#111] hover:text-white disabled:cursor-not-allowed disabled:border-[#c9c7c2] disabled:text-[#c9c7c2] disabled:hover:bg-white"
          disabled={soldOut || pending}
          type="button"
          onClick={() => onMoveToBag(entry)}
        >
          Move to bag
        </button>
      </div>
    </article>
  )
}
