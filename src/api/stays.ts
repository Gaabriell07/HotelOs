import { apiClient } from './client'
import type { Stay, CheckInDto } from '../types'

export const staysApi = {
  // POST /stays/check-in
  checkIn: async (dto: CheckInDto): Promise<Stay> => {
    const { data } = await apiClient.post<Stay>('/stays/check-in', dto)
    return data
  },

  // POST /stays/:id/check-out
  checkOut: async (stayId: string, notes?: string): Promise<Stay> => {
    const { data } = await apiClient.post<Stay>(`/stays/${stayId}/check-out`, { notes })
    return data
  },

  // POST /stays/room/:roomId/cleaning-done
  cleaningDone: async (roomId: string): Promise<void> => {
    await apiClient.post(`/stays/room/${roomId}/cleaning-done`)
  },

  // GET /stays/room/:roomId/active
  getActiveByRoom: async (roomId: string): Promise<Stay | null> => {
    try {
      const { data } = await apiClient.get<Stay>(`/stays/room/${roomId}/active`)
      return data
    } catch {
      return null
    }
  },

  // GET /stays?page=1
  getHistory: async (page = 1) => {
    const { data } = await apiClient.get(`/stays?page=${page}&limit=20`)
    return data
  },
}
