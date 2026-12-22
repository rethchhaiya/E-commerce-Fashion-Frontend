export const TOKEN_STORAGE_KEY = 'fashion-shop-token'
export const USER_STORAGE_KEY = 'fashion-shop-user'
export const UNAUTHORIZED_EVENT = 'fashion-shop:unauthorized'

export function clearStoredSession() {
  localStorage.removeItem(TOKEN_STORAGE_KEY)
  localStorage.removeItem(USER_STORAGE_KEY)
}
