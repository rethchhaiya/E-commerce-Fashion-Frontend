export interface Cart {
  id: number
  customerId: number
  createdAt: string
  convertedOrderId: number | null
}

export interface CartItem {
  id: number
  cartId: number
  variantId: number
  quantity: number
  addedAt: string
}

export interface CartItemInput {
  cartId: number
  variantId: number
  quantity: number
}

export interface AddToBagInput {
  customerId: number
  variantId: number
  quantity: number
}
