import { apiClient } from './client'
import type { DashboardStats, Room, CreateRoomDto } from '../types'

export const roomsApi = {
  // GET /rooms/dashboard — stats + all rooms
  getDashboard: async (): Promise<DashboardStats> => {
    const { data } = await apiClient.get<DashboardStats>('/rooms/dashboard')
    return data
  },

  // GET /rooms
  getAll: async (): Promise<Room[]> => {
    const { data } = await apiClient.get<Room[]>('/rooms')
    return data
  },

  // GET /rooms/:id
  getOne: async (id: string): Promise<Room> => {
    const { data } = await apiClient.get<Room>(`/rooms/${id}`)
    return data
  },

  // PATCH /rooms/:id/status — manual status change (cleaning → available)
  updateStatus: async (id: string, status: string): Promise<Room> => {
    const { data } = await apiClient.patch<Room>(`/rooms/${id}/status`, { status })
    return data
  },

  // POST /rooms — create a new room
  createRoom: async (dto: CreateRoomDto): Promise<Room> => {
    const { data } = await apiClient.post<Room>('/rooms', dto)
    return data
  },
}
