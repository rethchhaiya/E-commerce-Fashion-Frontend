import { http } from '../../../api/http'
import type { AdminOrder } from '../types/admin'

const STOCK_APPLIED_STATUSES = new Set(['paid', 'shipped', 'delivered'])

export interface AdminOrdersData {
  orders: AdminOrder[]
  totalOrders: number
  pendingOrders: number
  stockAppliedOrders: number
}

export function isStockApplied(order: AdminOrder) {
  return STOCK_APPLIED_STATUSES.has(order.status)
}

function normalizeOrder(order: AdminOrder): AdminOrder {
  return {
    ...order,
    customerId: Number(order.customerId),
    shippingAddressId:
      order.shippingAddressId === null ? null : Number(order.shippingAddressId),
    subtotal: Number(order.subtotal),
    discount: Number(order.discount ?? 0),
    total: Number(order.total),
    items: order.items.map((item) => ({
      ...item,
      variantId: Number(item.variantId),
      quantity: Number(item.quantity),
      unitPrice: Number(item.unitPrice),
      subtotal: Number(item.subtotal),
    })),
  }
}

export async function fetchAdminOrders(): Promise<AdminOrdersData> {
  const { data } = await http.get<AdminOrder[]>('/order')
  const orders = data
    .map(normalizeOrder)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  return {
    orders,
    totalOrders: orders.length,
    pendingOrders: orders.filter((order) => order.status === 'pending').length,
    stockAppliedOrders: orders.filter(isStockApplied).length,
  }
}
