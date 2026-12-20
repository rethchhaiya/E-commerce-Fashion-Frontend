export type Role = 'CUSTOMER' | 'ADMIN'

export interface TokenResponse {
  token: string
  tokenType: string
  expiresIn: number
}

export interface Customer {
  id: number
  userName: string
  email: string
  phone: string
  role: Role
}

export interface AuthResponse {
  customerResponse: Customer
  tokenResponse: TokenResponse
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest extends LoginRequest {
  userName: string
  phone: string
}
