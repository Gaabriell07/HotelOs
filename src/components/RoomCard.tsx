import { useQuery } from '@tanstack/react-query'
import { staysApi } from '../api/stays'
import { useTimer } from '../hooks/useTimer'
import type { Room, Stay } from '../types'

interface Props {
  room: Room
  isSelected: boolean
  onClick: (room: Room) => void
}

const TYPE_LABEL: Record<string, string> = {
  single: 'Simple',
  double: 'Doble',
  suite:  'Suite',
}

function TimerBadge({ stay }: { stay: Stay }) {
  const timer = useTimer(stay.checkInAt, stay.estimatedCheckOutAt)

  return (
    <div>
      <div
        className="timer-text"
        style={{ color: timer.isUrgent ? 'var(--color-occupied)' : 'var(--color-cleaning)' }}
      >
        ⏱ {timer.text}
      </div>
      <div className="timer-bar-track">
        <div
          className="timer-bar-fill"
          style={{
            width: `${timer.percentage}%`,
            background: timer.isUrgent
              ? 'var(--color-occupied)'
              : 'linear-gradient(90deg, var(--color-available), var(--accent))',
          }}
        />
      </div>
    </div>
  )
}

export function RoomCard({ room, isSelected, onClick }: Props) {
  // Only fetch active stay if room is occupied
  const { data: stay } = useQuery<Stay | null>({
    queryKey: ['stay', 'active', room.id],
    queryFn: () => staysApi.getActiveByRoom(room.id),
    enabled: room.status === 'occupied',
    staleTime: 60_000,
  })

  const isUrgent = stay
    ? new Date(stay.estimatedCheckOutAt).getTime() - Date.now() < 3_600_000
    : false

  return (
    <div
      className={`room-card ${room.status} ${isSelected ? 'selected' : ''} ${isUrgent ? 'urgent' : ''} animate-fade-in`}
      onClick={() => onClick(room)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onClick(room)}
      aria-label={`Habitación ${room.number} - ${room.status}`}
    >
      <div className="room-number">{room.number}</div>
      <div className="room-type-label">{TYPE_LABEL[room.type]}</div>

      <div className={`status-badge ${room.status}`}>
        <span className={`status-dot ${room.status}`} />
        {room.status === 'available' && 'Disponible'}
        {room.status === 'occupied'  && 'Ocupado'}
        {room.status === 'cleaning'  && 'Limpieza'}
      </div>

      {room.status === 'occupied' && stay && (
        <TimerBadge stay={stay} />
      )}
    </div>
  )
}
