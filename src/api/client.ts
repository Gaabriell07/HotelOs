import axios from 'axios'

// Base URL — in dev proxied by Vite, in prod set via env var
const BASE_URL = import.meta.env.VITE_API_URL || '/api'

export const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10_000,
})

// ── Request interceptor: attach JWT token ─────────────────────
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('hotel_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// ── Response interceptor: handle 401 ─────────────────────────
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid — clear storage and redirect to login
      localStorage.removeItem('hotel_token')
      localStorage.removeItem('hotel_user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  },
)
