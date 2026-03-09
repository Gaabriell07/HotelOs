import { apiClient } from './client'
import type { AuthResponse, LoginDto } from '../types'

export const authApi = {
  login: async (dto: LoginDto): Promise<AuthResponse> => {
    const { data } = await apiClient.post<AuthResponse>('/auth/login', dto)
    return data
  },

  me: async () => {
    const { data } = await apiClient.get('/auth/me')
    return data
  },
}
