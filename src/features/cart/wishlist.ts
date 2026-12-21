export interface WishlistEntry {
  productId: number
  variantId: number
  addedAt: string
}

const WISHLIST_KEY = 'fashion-shop-wishlist'

export function readWishlist(): WishlistEntry[] {
  try {
    const raw = localStorage.getItem(WISHLIST_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (entry): entry is WishlistEntry =>
        typeof entry === 'object' &&
        entry !== null &&
        typeof (entry as WishlistEntry).productId === 'number' &&
        typeof (entry as WishlistEntry).variantId === 'number',
    )
  } catch {
    return []
  }
}

export function writeWishlist(entries: WishlistEntry[]) {
  localStorage.setItem(WISHLIST_KEY, JSON.stringify(entries))
}
