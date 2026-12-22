import { http } from '../../../api/http'
import type { Category, Product, ProductVariant } from '../../catalog/types/catalog'

export const LOW_STOCK_THRESHOLD = 5

export type AdminProductStatus = 'active' | 'low-stock' | 'inactive'

export interface AdminProductRow {
  id: number
  name: string
  category: string
  imageUrl: string | null
  price: number | null
  discountPercentage: number
  stock: number
  status: AdminProductStatus
}

export interface AdminProductsData {
  products: AdminProductRow[]
  totalProducts: number
  discountedProducts: number
  lowStockProducts: number
}

export async function fetchAdminProducts(): Promise<AdminProductsData> {
  const [products, categories, variants] = await Promise.all([
    http.get<Product[]>('/product').then((response) => response.data),
    http.get<Category[]>('/category').then((response) => response.data),
    http.get<ProductVariant[]>('/product-variants').then((response) => response.data),
  ])

  const categoryById = new Map<number, Category>(
    categories.map((category) => [category.id, category]),
  )
  const activeVariantsByProduct = new Map<number, ProductVariant[]>()
  for (const variant of variants) {
    if (!variant.isActive) continue
    const list = activeVariantsByProduct.get(variant.productId) ?? []
    list.push(variant)
    activeVariantsByProduct.set(variant.productId, list)
  }

  const rows: AdminProductRow[] = products.map((product) => {
    const productVariants = activeVariantsByProduct.get(product.id) ?? []
    const stock = productVariants.reduce((sum, variant) => sum + variant.stockQuantity, 0)
    const price = productVariants.length
      ? Math.min(...productVariants.map((variant) => variant.price))
      : null
    const discountPercentage = Number(product.discountPercentage ?? 0)

    let status: AdminProductStatus = 'active'
    if (!product.isActive) {
      status = 'inactive'
    } else if (stock <= LOW_STOCK_THRESHOLD) {
      status = 'low-stock'
    }

    return {
      id: product.id,
      name: product.name,
      category: categoryById.get(product.categoryId)?.name ?? 'Uncategorized',
      imageUrl: product.imageUrl,
      price,
      discountPercentage,
      stock,
      status,
    }
  })

  return {
    products: rows,
    totalProducts: rows.length,
    discountedProducts: rows.filter((row) => row.discountPercentage > 0).length,
    lowStockProducts: rows.filter((row) => row.status === 'low-stock').length,
  }
}
