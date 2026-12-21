import axios from 'axios'

export function getApiErrorMessage(error: unknown, fallback: string) {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 429) {
      const retryAfter = Number(error.response.headers?.['retry-after'])
      if (Number.isFinite(retryAfter) && retryAfter > 0) {
        return `Too many requests. Please try again in ${retryAfter} ${retryAfter === 1 ? 'second' : 'seconds'}.`
      }
      return 'Too many requests. Please try again later.'
    }
    const data = error.response?.data as { message?: string } | undefined
    if (data?.message) return data.message
    if (error.code === 'ERR_NETWORK') return 'Cannot reach the server. Is the backend running?'
  }
  return fallback
}
