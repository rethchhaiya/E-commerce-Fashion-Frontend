import { http } from '../../../api/http'
import type { Product } from '../../catalog/types/catalog'
import type { AdminOrder, OrderStatus } from '../types/admin'
import type { AdminProductVariant } from './variants'
import { fetchAdminOrders } from './orders'

export interface AdminOrderItemRecord {
  id: number
  orderId: number
  variantId: number
  quantity: number
  unitPrice: number
}

export interface AdminOrderItemRow extends AdminOrderItemRecord {
  sku: string
  variantName: string
  productName: string
  imageUrl: string | null
  discountPercentage: number
  status: OrderStatus | null
  lineTotal: number
}

export interface AdminOrderItemInput {
  orderId: number
  variantId: number
  quantity: number
}

export interface AdminOrderItemsData {
  items: AdminOrderItemRow[]
  orders: AdminOrder[]
  variants: AdminProductVariant[]
  products: Product[]
  totalLineItems: number
  totalUnits: number
  grossTotal: number
}

function normalizeOrderItem(item: AdminOrderItemRecord): AdminOrderItemRecord {
  return {
    id: Number(item.id),
    orderId: Number(item.orderId),
    variantId: Number(item.variantId),
    quantity: Number(item.quantity),
    unitPrice: Number(item.unitPrice),
  }
}

function normalizeVariant(variant: AdminProductVariant): AdminProductVariant {
  return {
    ...variant,
    id: Number(variant.id),
    productId: Number(variant.productId),
    price: Number(variant.price),
    cost: Number(variant.cost ?? 0),
    stockQuantity: Number(variant.stockQuantity),
  }
}

export async function fetchAdminOrderItems(): Promise<AdminOrderItemsData> {
  const [itemsResponse, ordersData, variantsResponse, productsResponse] = await Promise.all([
    http.get<AdminOrderItemRecord[]>('/order-items'),
    fetchAdminOrders(),
    http.get<AdminProductVariant[]>('/product-variants/admin'),
    http.get<Product[]>('/product'),
  ])

  const records = itemsResponse.data.map(normalizeOrderItem)
  const orders = ordersData.orders
  const variants = variantsResponse.data.map(normalizeVariant)
  const products = productsResponse.data.map((product) => ({
    ...product,
    id: Number(product.id),
    categoryId: Number(product.categoryId),
    discountPercentage: Number(product.discountPercentage ?? 0),
  }))

  const orderById = new Map<number, AdminOrder>(orders.map((order) => [order.id, order]))
  const variantById = new Map<number, AdminProductVariant>(
    variants.map((variant) => [variant.id, variant]),
  )
  const productById = new Map<number, Product>(products.map((product) => [product.id, product]))

  const items: AdminOrderItemRow[] = records
    .map((item) => {
      const variant = variantById.get(item.variantId)
      const product = variant ? productById.get(variant.productId) : undefined
      const order = orderById.get(item.orderId)

      return {
        ...item,
        sku: variant?.sku ?? `Variant #${item.variantId}`,
        variantName: variant?.variantName ?? '',
        productName: product?.name ?? (variant ? `Product #${variant.productId}` : `Variant #${item.variantId}`),
        imageUrl: product?.imageUrl ?? null,
        discountPercentage: product?.discountPercentage ?? 0,
        status: order?.status ?? null,
        lineTotal: item.quantity * item.unitPrice,
      }
    })
    .sort((a, b) => b.orderId - a.orderId || b.id - a.id)

  return {
    items,
    orders,
    variants,
    products,
    totalLineItems: items.length,
    totalUnits: items.reduce((sum, item) => sum + item.quantity, 0),
    grossTotal: items.reduce((sum, item) => sum + item.lineTotal, 0),
  }
}

export async function createOrderItem(input: AdminOrderItemInput) {
  const { data } = await http.post<AdminOrderItemRecord>('/order-items', input)
  return normalizeOrderItem(data)
}

export async function updateOrderItem(id: number, input: AdminOrderItemInput) {
  const { data } = await http.put<AdminOrderItemRecord>(`/order-items/${id}`, input)
  return normalizeOrderItem(data)
}

export async function deleteOrderItem(id: number) {
  await http.delete(`/order-items/${id}`)
}
