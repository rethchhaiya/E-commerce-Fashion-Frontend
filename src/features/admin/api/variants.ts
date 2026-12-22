import { http } from '../../../api/http'
import { LOW_STOCK_THRESHOLD } from '../constants'

export interface AdminProductVariant {
  id: number
  productId: number
  sku: string
  variantName: string
  price: number
  cost: number
  stockQuantity: number
  isActive: boolean
  createdAt: string
}

export interface AdminVariantsData {
  variants: AdminProductVariant[]
  totalVariants: number
  activeVariants: number
  lowStockVariants: number
}

export async function fetchAdminVariants(): Promise<AdminVariantsData> {
  const { data } = await http.get<AdminProductVariant[]>('/product-variants/admin')
  const variants = data.map((variant) => ({
    ...variant,
    price: Number(variant.price),
    cost: Number(variant.cost ?? 0),
    stockQuantity: Number(variant.stockQuantity),
  }))

  return {
    variants,
    totalVariants: variants.length,
    activeVariants: variants.filter((variant) => variant.isActive).length,
    lowStockVariants: variants.filter(
      (variant) => variant.stockQuantity <= LOW_STOCK_THRESHOLD,
    ).length,
  }
}
