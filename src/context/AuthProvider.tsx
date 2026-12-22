import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { http } from '../api/http'
import { login as loginRequest, register as registerRequest } from '../api/auth'
import type { Customer, RegisterRequest } from '../types/auth'
import { AuthContext } from './auth-context'

const TOKEN_KEY = 'fashion-shop-token'
const USER_KEY = 'fashion-shop-user'

function readStoredUser(): Customer | null {
  try {
    const raw = localStorage.getItem(USER_KEY)
    if (!raw || !localStorage.getItem(TOKEN_KEY)) return null
    return JSON.parse(raw) as Customer
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [customer, setCustomer] = useState<Customer | null>(readStoredUser)

  const saveSession = useCallback((token: string, nextCustomer: Customer | null) => {
    localStorage.setItem(TOKEN_KEY, token)
    if (nextCustomer) {
      localStorage.setItem(USER_KEY, JSON.stringify(nextCustomer))
    } else {
      localStorage.removeItem(USER_KEY)
    }
    setCustomer(nextCustomer)
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const token = await loginRequest({ email, password })
    localStorage.setItem(TOKEN_KEY, token.token)
    try {
      const { data } = await http.get<Customer>('/customer/me')
      saveSession(token.token, data)
      return data
    } catch (error) {
      localStorage.removeItem(TOKEN_KEY)
      throw error
    }
  }, [saveSession])

  const register = useCallback(async (payload: RegisterRequest) => {
    const result = await registerRequest(payload)
    saveSession(result.tokenResponse.token, result.customerResponse)
  }, [saveSession])

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setCustomer(null)
  }, [])

  const value = useMemo(
    () => ({ customer, isAuthenticated: customer !== null, login, register, logout }),
    [customer, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
