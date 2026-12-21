import type { Product, ProductVariant } from '../../catalog/types/catalog'
import type { CartItem } from './cart'

export interface BagLine {
  item: CartItem
  variant: ProductVariant | null
  product: Product | null
  soldOut: boolean
}
