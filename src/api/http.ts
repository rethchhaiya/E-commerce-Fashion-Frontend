import axios, { type InternalAxiosRequestConfig } from 'axios'
import {
  clearStoredSession,
  TOKEN_STORAGE_KEY,
  UNAUTHORIZED_EVENT,
} from '../lib/session'

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api',
  headers: { 'Content-Type': 'application/json' },
})

type RetryableConfig = InternalAxiosRequestConfig & { _retriedUnauthorized?: boolean }

const AUTH_ENDPOINTS = ['/auth/login', '/auth/register']

function isAuthEndpoint(url?: string) {
  return url !== undefined && AUTH_ENDPOINTS.some((endpoint) => url.endsWith(endpoint))
}

http.interceptors.request.use((config) => {
  if (isAuthEndpoint(config.url)) return config
  const token = localStorage.getItem(TOKEN_STORAGE_KEY)
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

http.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (!axios.isAxiosError(error)) return Promise.reject(error)
    const config = error.config as RetryableConfig | undefined
    const hadToken = Boolean(config?.headers?.Authorization)

    if (
      !config ||
      error.response?.status !== 401 ||
      !hadToken ||
      isAuthEndpoint(config.url)
    ) {
      return Promise.reject(error)
    }

    clearStoredSession()
    window.dispatchEvent(new Event(UNAUTHORIZED_EVENT))

    if (config._retriedUnauthorized) return Promise.reject(error)
    config._retriedUnauthorized = true
    delete config.headers.Authorization
    return http(config)
  },
)
