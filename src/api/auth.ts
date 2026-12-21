import { http } from './http'
import type { AuthResponse, LoginRequest, RegisterRequest, TokenResponse } from '../types/auth'

export async function login(payload: LoginRequest) {
  const { data } = await http.post<TokenResponse>('/auth/login', payload)
  return data
}

export async function register(payload: RegisterRequest) {
  const { data } = await http.post<AuthResponse>('/auth/register', payload)
  return data
}
