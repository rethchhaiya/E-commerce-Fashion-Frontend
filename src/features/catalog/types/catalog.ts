export interface Category { id: number; parentId: number | null; name: string; slug: string }

export interface Product {
  id: number
  categoryId: number
  name: string
  description: string | null
  imageUrl: string | null
  isActive: boolean
  discountPercentage: number
  createdAt: string
}

export interface ProductVariant {
  id: number
  productId: number
  sku: string
  variantName: string
  price: number
  stockQuantity: number
  isActive: boolean
  createdAt: string
}

export interface Review {
  id: number
  productId: number
  customerId: number
  rating: number
  comment: string | null
  createdAt: string
}
