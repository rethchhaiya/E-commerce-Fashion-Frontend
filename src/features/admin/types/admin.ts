export interface AdminOrderCustomer {
  id: number
  userName: string
  email: string
}

export interface AdminOrderItem {
  id: number
  variantId: number
  sku: string
  productName: string
  variantName: string
  quantity: number
  unitPrice: number
  subtotal: number
}

export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled' | 'refunded'

export interface AdminOrder {
  id: number
  customerId: number
  customer: AdminOrderCustomer
  items: AdminOrderItem[]
  shippingAddressId: number | null
  shippingRecipientName: string
  shippingPhone: string
  shippingAddressLine: string
  shippingCity: string
  shippingProvince: string
  status: OrderStatus
  subtotal: number
  discount: number
  total: number
  createdAt: string
  updatedAt: string
}
