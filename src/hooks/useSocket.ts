import { useEffect, useRef, useState } from 'react'
import { io, Socket } from 'socket.io-client'
import { useAuthStore } from '../store/authStore'

const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:3000'

// Single socket instance shared across components
let socketInstance: Socket | null = null

export function useSocket() {
  const { token } = useAuthStore()
  const [socket, setSocket] = useState<Socket | null>(null)
  const socketRef = useRef<Socket | null>(null)

  useEffect(() => {
    if (!token) return

    // Reuse existing connection
    if (socketInstance?.connected) {
      setSocket(socketInstance)
      socketRef.current = socketInstance
      return
    }

    const newSocket = io(`${WS_URL}/hotel`, {
      auth: { token: `Bearer ${token}` },
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 2000,
    })

    newSocket.on('connect', () => {
      console.log('🔌 WebSocket connected')
    })

    newSocket.on('disconnect', (reason) => {
      console.log('🔴 WebSocket disconnected:', reason)
    })

    newSocket.on('connect_error', (err) => {
      console.error('❌ WebSocket error:', err.message)
    })

    socketInstance = newSocket
    socketRef.current = newSocket
    setSocket(newSocket)

    return () => {
      // Don't disconnect on component unmount — keep alive for app lifetime
    }
  }, [token])

  return socket
}

// Call this on logout to clean up
export function disconnectSocket() {
  socketInstance?.disconnect()
  socketInstance = null
}
