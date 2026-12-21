import { http } from '../../../api/http'
import type { Product, ProductVariant, Review } from '../types/catalog'

export async function fetchProducts() {
  const { data } = await http.get<Product[]>('/product')
  return data
}

export async function fetchActiveProducts() {
  const { data } = await http.get<Product[]>('/product', { params: { active: true } })
  return data
}

export async function fetchProduct(id: number) {
  const { data } = await http.get<Product>(`/product/${id}`)
  return data
}

export async function fetchProductVariants() {
  const { data } = await http.get<ProductVariant[]>('/product-variants')
  return data
}

export async function fetchProductReviews(productId: number) {
  const { data } = await http.get<Review[]>('/reviews', { params: { productId } })
  return data
}
