import { create } from 'zustand'
import type { AuthUser } from '../types'

interface AuthState {
  user: AuthUser | null
  token: string | null
  isAuthenticated: boolean
  setAuth: (user: AuthUser, token: string) => void
  logout: () => void
}

// Rehydrate from localStorage on init
const storedToken = localStorage.getItem('hotel_token')
const storedUser  = localStorage.getItem('hotel_user')

export const useAuthStore = create<AuthState>((set) => ({
  token: storedToken,
  user: storedUser ? JSON.parse(storedUser) : null,
  isAuthenticated: !!storedToken,

  setAuth: (user, token) => {
    localStorage.setItem('hotel_token', token)
    localStorage.setItem('hotel_user', JSON.stringify(user))
    set({ user, token, isAuthenticated: true })
  },

  logout: () => {
    localStorage.removeItem('hotel_token')
    localStorage.removeItem('hotel_user')
    set({ user: null, token: null, isAuthenticated: false })
  },
}))
