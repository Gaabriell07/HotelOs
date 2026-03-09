import { useState, useEffect } from 'react'
import { differenceInSeconds, parseISO } from 'date-fns'

interface TimerResult {
  text: string         // "2h 35m" or "42m" or "VENCIDO"
  percentage: number   // 0–100 (how much time has elapsed)
  isUrgent: boolean    // true when < 60 minutes remaining
  isExpired: boolean
}

export function useTimer(
  checkInAt: string,
  estimatedCheckOutAt: string,
): TimerResult {
  const calculate = (): TimerResult => {
    const now      = Date.now()
    const checkIn  = parseISO(checkInAt).getTime()
    const checkOut = parseISO(estimatedCheckOutAt).getTime()

    const totalSeconds     = (checkOut - checkIn) / 1000
    const elapsedSeconds   = (now - checkIn) / 1000
    const remainingSeconds = Math.max(0, totalSeconds - elapsedSeconds)

    const percentage = Math.min(100, (elapsedSeconds / totalSeconds) * 100)
    const isExpired  = remainingSeconds <= 0
    const isUrgent   = !isExpired && remainingSeconds < 3600 // < 1 hour

    if (isExpired) {
      return { text: 'VENCIDO', percentage: 100, isUrgent: true, isExpired: true }
    }

    const hours   = Math.floor(remainingSeconds / 3600)
    const minutes = Math.floor((remainingSeconds % 3600) / 60)

    const text = hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`

    return { text, percentage, isUrgent, isExpired }
  }

  const [result, setResult] = useState<TimerResult>(calculate)

  useEffect(() => {
    setResult(calculate())
    const interval = setInterval(() => setResult(calculate()), 1000)
    return () => clearInterval(interval)
  }, [checkInAt, estimatedCheckOutAt])

  return result
}
