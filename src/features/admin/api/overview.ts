import { http } from '../../../api/http'
import { formatPrice } from '../../../lib/format-price'
import type { Customer } from '../../../types/auth'
import type { Product, ProductVariant } from '../../catalog/types/catalog'
import type { AdminOrder } from '../types/admin'

const PAID_STATUSES = new Set(['paid', 'shipped', 'delivered'])

export interface OverviewMetric {
  label: string
  value: string
  note: string
}

export interface RecentOrderRow {
  id: number
  customer: string
  item: string
  total: string
  status: string
}

export interface InventoryRow {
  id: number
  name: string
  imageUrl: string | null
  stock: number
}

export interface AdminOverview {
  metrics: OverviewMetric[]
  recentOrders: RecentOrderRow[]
  inventory: InventoryRow[]
}

function isSameMonth(iso: string, reference: Date): boolean {
  const date = new Date(iso)
  return date.getFullYear() === reference.getFullYear() && date.getMonth() === reference.getMonth()
}

function monthChange(current: number, previous: number, fallback: string): string {
  if (previous <= 0) return fallback
  const change = ((current - previous) / previous) * 100
  return `${change >= 0 ? '+' : ''}${change.toFixed(1)}% this month`
}

export async function fetchAdminOverview(): Promise<AdminOverview> {
  const [orders, products, customers, variants] = await Promise.all([
    http.get<AdminOrder[]>('/order').then((response) => response.data),
    http.get<Product[]>('/product').then((response) => response.data),
    http.get<Customer[]>('/customer').then((response) => response.data),
    http.get<ProductVariant[]>('/product-variants').then((response) => response.data),
  ])

  const now = new Date()
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)

  const paidOrders = orders.filter((order) => PAID_STATUSES.has(order.status))
  const sumTotal = (list: AdminOrder[]) => list.reduce((sum, order) => sum + order.total, 0)

  const revenue = sumTotal(paidOrders)
  const revenueThisMonth = sumTotal(paidOrders.filter((order) => isSameMonth(order.createdAt, now)))
  const revenueLastMonth = sumTotal(paidOrders.filter((order) => isSameMonth(order.createdAt, lastMonth)))

  const ordersThisMonth = orders.filter((order) => isSameMonth(order.createdAt, now)).length
  const ordersLastMonth = orders.filter((order) => isSameMonth(order.createdAt, lastMonth)).length
  const pendingOrders = orders.filter((order) => order.status === 'pending').length

  const activeProducts = products.filter((product) => product.isActive).length

  const customersThisMonth = customers.filter((customer) => isSameMonth(customer.createdAt, now)).length
  const customersLastMonth = customers.filter((customer) => isSameMonth(customer.createdAt, lastMonth)).length

  const metrics: OverviewMetric[] = [
    {
      label: 'Revenue',
      value: formatPrice(revenue),
      note: monthChange(revenueThisMonth, revenueLastMonth, `${formatPrice(revenueThisMonth)} this month`),
    },
    {
      label: 'Orders',
      value: String(orders.length),
      note: monthChange(ordersThisMonth, ordersLastMonth, `${pendingOrders} pending`),
    },
    { label: 'Products', value: String(products.length), note: `${activeProducts} active` },
    {
      label: 'Customers',
      value: String(customers.length),
      note: monthChange(customersThisMonth, customersLastMonth, `${customersThisMonth} new this month`),
    },
  ]

  const recentOrders: RecentOrderRow[] = [...orders]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5)
    .map((order) => {
      const firstItem = order.items[0]
      const remaining = order.items.length - 1
      return {
        id: order.id,
        customer: order.customer?.userName ?? `Customer #${order.customerId}`,
        item: firstItem ? `${firstItem.productName}${remaining > 0 ? ` +${remaining}` : ''}` : 'No items',
        total: formatPrice(order.total),
        status: order.status,
      }
    })

  const productById = new Map<number, Product>(products.map((product) => [product.id, product]))
  const stockByProduct = new Map<number, number>()
  for (const variant of variants) {
    stockByProduct.set(variant.productId, (stockByProduct.get(variant.productId) ?? 0) + variant.stockQuantity)
  }

  const inventory: InventoryRow[] = [...stockByProduct.entries()]
    .map(([productId, stock]) => {
      const product = productById.get(productId)
      return {
        id: productId,
        name: product?.name ?? `Product #${productId}`,
        imageUrl: product?.imageUrl ?? null,
        stock,
      }
    })
    .sort((a, b) => a.stock - b.stock)
    .slice(0, 4)

  return { metrics, recentOrders, inventory }
}
