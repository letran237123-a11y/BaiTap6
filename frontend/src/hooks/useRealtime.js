import { useEffect, useRef, useState } from 'react'
import { io } from 'socket.io-client'
import { addNotification } from '../components/Notification'

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000'

export function useRealtime(user, handlers = {}) {
  const socketRef = useRef(null)
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem('accessToken')
    if (!user || !token) return undefined

    const socket = io(SOCKET_URL, {
      autoConnect: true,
      auth: { token },
      reconnection: true,
      reconnectionAttempts: 5
    })

    socketRef.current = socket

    socket.on('connect', () => setConnected(true))
    socket.on('disconnect', () => setConnected(false))

    const events = [
      'ticket.purchased',
      'ticket.validated',
      'inspection.created',
      'violation.created',
      'gate.status.changed',
      'system.alert',
      'dashboard.updated'
    ]

    events.forEach((eventName) => {
      socket.on(eventName, (payload) => {
        handlers[eventName]?.(payload)
        if (eventName === 'system.alert') {
          addNotification({
            type: 'warning',
            title: payload.title,
            message: payload.message
          })
        }
      })
    })

    return () => {
      socket.disconnect()
      socketRef.current = null
    }
  }, [user])

  return { connected, socket: socketRef.current }
}

export default useRealtime
