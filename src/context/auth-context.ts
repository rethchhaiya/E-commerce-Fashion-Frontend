import { createContext, useContext } from 'react'
import type { Customer, RegisterRequest } from '../types/auth'

export interface AuthContextValue {
  customer: Customer | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<Customer>
  register: (payload: RegisterRequest) => Promise<void>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
