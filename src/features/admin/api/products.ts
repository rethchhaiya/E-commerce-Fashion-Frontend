import { http } from '../../../api/http'
import type { Category, Product, ProductVariant } from '../../catalog/types/catalog'
import { LOW_STOCK_THRESHOLD } from '../constants'

export type AdminProductStatus = 'active' | 'low-stock' | 'inactive'

export interface AdminProductRow {
  id: number
  name: string
  categoryId: number
  category: string
  description: string | null
  imageUrl: string | null
  price: number | null
  discountPercentage: number
  stock: number
  isActive: boolean
  status: AdminProductStatus
}

export interface AdminProductsData {
  products: AdminProductRow[]
  categories: Category[]
  totalProducts: number
  discountedProducts: number
  lowStockProducts: number
}

export interface ProductInput {
  categoryId: number
  name: string
  description: string | null
  imageUrl: string | null
  isActive: boolean
  discountPercentage: number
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
      categoryId: product.categoryId,
      category: categoryById.get(product.categoryId)?.name ?? 'Uncategorized',
      description: product.description,
      imageUrl: product.imageUrl,
      price,
      discountPercentage,
      stock,
      isActive: product.isActive,
      status,
    }
  })

  return {
    products: rows,
    categories,
    totalProducts: rows.length,
    discountedProducts: rows.filter((row) => row.discountPercentage > 0).length,
    lowStockProducts: rows.filter((row) => row.status === 'low-stock').length,
  }
}

export async function createProduct(input: ProductInput) {
  const { data } = await http.post<Product>('/product', input)
  return data
}

export async function updateProduct(id: number, input: ProductInput) {
  const { data } = await http.put<Product>(`/product/${id}`, input)
  return data
}

export async function deleteProduct(id: number) {
  await http.delete(`/product/${id}`)
}

export async function uploadProductImage(id: number, file: File) {
  const formData = new FormData()
  formData.append('file', file)
  const { data } = await http.post<Product>(`/product/${id}/image`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}
