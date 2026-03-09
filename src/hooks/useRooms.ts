import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { roomsApi } from '../api/rooms'
import { useSocket } from './useSocket'
import type { DashboardStats, RoomStatusChangedEvent } from '../types'

export const ROOMS_QUERY_KEY = ['rooms', 'dashboard']

export function useRooms() {
  const queryClient = useQueryClient()
  const socket = useSocket()

  // ── Fetch rooms from API ──────────────────────────────────
  const query = useQuery<DashboardStats>({
    queryKey: ROOMS_QUERY_KEY,
    queryFn: roomsApi.getDashboard,
    staleTime: 30_000,   // consider data fresh for 30s
    refetchInterval: 60_000, // background refetch every 60s
  })

  // ── WebSocket: patch local cache when room changes ────────
  useEffect(() => {
    if (!socket) return

    const handleRoomChange = (event: RoomStatusChangedEvent) => {
      queryClient.setQueryData<DashboardStats>(ROOMS_QUERY_KEY, (old) => {
        if (!old) return old

        const updatedRooms = old.rooms.map((room) =>
          room.id === event.roomId
            ? { ...room, status: event.status }
            : room,
        )

        return {
          ...old,
          rooms: updatedRooms,
          available: updatedRooms.filter((r) => r.status === 'available').length,
          occupied:  updatedRooms.filter((r) => r.status === 'occupied').length,
          cleaning:  updatedRooms.filter((r) => r.status === 'cleaning').length,
        }
      })
    }

    socket.on('room:status_changed', handleRoomChange)
    return () => { socket.off('room:status_changed', handleRoomChange) }
  }, [socket, queryClient])

  return query
}
