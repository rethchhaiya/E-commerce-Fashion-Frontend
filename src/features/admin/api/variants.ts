import { http } from '../../../api/http'
import type { Product } from '../../catalog/types/catalog'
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
  products: Product[]
  totalVariants: number
  activeVariants: number
  lowStockVariants: number
}

export interface VariantInput {
  productId: number
  sku: string
  variantName: string
  price: number
  cost: number
  stockQuantity: number
  isActive: boolean
}

function normalizeVariant(variant: AdminProductVariant): AdminProductVariant {
  return {
    ...variant,
    price: Number(variant.price),
    cost: Number(variant.cost ?? 0),
    stockQuantity: Number(variant.stockQuantity),
  }
}

export async function fetchAdminVariants(): Promise<AdminVariantsData> {
  const [variantsResponse, productsResponse] = await Promise.all([
    http.get<AdminProductVariant[]>('/product-variants/admin'),
    http.get<Product[]>('/product'),
  ])

  const variants = variantsResponse.data.map(normalizeVariant)

  return {
    variants,
    products: productsResponse.data,
    totalVariants: variants.length,
    activeVariants: variants.filter((variant) => variant.isActive).length,
    lowStockVariants: variants.filter(
      (variant) => variant.stockQuantity <= LOW_STOCK_THRESHOLD,
    ).length,
  }
}

export async function createVariant(input: VariantInput) {
  const { data } = await http.post<AdminProductVariant>('/product-variants', input)
  return normalizeVariant(data)
}

export async function updateVariant(id: number, input: VariantInput) {
  const { data } = await http.put<AdminProductVariant>(`/product-variants/${id}`, input)
  return normalizeVariant(data)
}

export async function deleteVariant(id: number) {
  await http.delete(`/product-variants/${id}`)
}
