import { http } from '../../../api/http'
import type { AddToBagInput, Cart, CartItem, CartItemInput } from '../types/cart'

async function fetchCarts() {
  const { data } = await http.get<Cart[]>('/cart')
  return data
}

async function createCart(customerId: number) {
  const { data } = await http.post<Cart>('/cart', { customerId })
  return data
}

async function fetchCartItems(cartId: number) {
  const { data } = await http.get<CartItem[]>('/cart-items', { params: { cartId } })
  return data
}

async function addCartItem(input: CartItemInput) {
  const { data } = await http.post<CartItem>('/cart-items', input)
  return data
}

async function updateCartItem(itemId: number, input: CartItemInput) {
  const { data } = await http.put<CartItem>(`/cart-items/${itemId}`, input)
  return data
}

export async function addVariantToBag({ customerId, variantId, quantity }: AddToBagInput) {
  const carts = await fetchCarts()
  const activeCart = carts
    .filter((cart) => cart.convertedOrderId === null)
    .sort((left, right) => right.id - left.id)[0]
  const cart = activeCart ?? (await createCart(customerId))

  const items = await fetchCartItems(cart.id)
  const existingItem = items.find((item) => item.variantId === variantId)

  if (existingItem) {
    return updateCartItem(existingItem.id, {
      cartId: cart.id,
      variantId,
      quantity: existingItem.quantity + quantity,
    })
  }

  return addCartItem({ cartId: cart.id, variantId, quantity })
}
