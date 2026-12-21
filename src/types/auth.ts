export type Role = 'USER' | 'ADMIN'

export interface Customer {
  id: number
  userName: string
  email: string
  phone: string
  createdAt: string
  role: Role
}

export interface TokenResponse {
  token: string
  tokenType: string
  expiresIn: number
}

export interface AuthResponse {
  customerResponse: Customer
  tokenResponse: TokenResponse
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  userName: string
  email: string
  phone: string
  password: string
}
