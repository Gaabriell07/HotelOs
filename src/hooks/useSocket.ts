import { useEffect, useRef, useState } from 'react'
import { io, Socket } from 'socket.io-client'

const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:3000'

// Single socket instance shared across components
let socketInstance: Socket | null = null

export function useSocket() {
  const [socket, setSocket] = useState<Socket | null>(null)
  const socketRef = useRef<Socket | null>(null)

  useEffect(() => {
    // Reuse existing connection
    if (socketInstance?.connected) {
      setSocket(socketInstance)
      socketRef.current = socketInstance
      return
    }

    // Connect without auth token (backend auth guard removed)
    const newSocket = io(`${WS_URL}/hotel`, {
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
  }, []) // no dependency on token anymore

  return socket
}

// Call this if you ever need to force-disconnect
export function disconnectSocket() {
  socketInstance?.disconnect()
  socketInstance = null
}
