import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { staysApi } from '../api/stays'
import { ROOMS_QUERY_KEY } from '../hooks/useRooms'
import { useTimer } from '../hooks/useTimer'
import { useRoomProductsStore } from '../store/roomProductsStore'
import { RoomProductsList } from './RoomProductsList'
import { AddProductModal } from './AddProductModal'
import type { Room, Stay } from '../types'
import { format } from 'date-fns'

interface Props {
  room: Room
  onCheckIn:  () => void
  onCheckOut: () => void
  onSuccess:  (msg: string) => void
}

const ROOM_TYPE_LABEL: Record<string, string> = {
  single: 'Habitación Simple',
  double: 'Habitación Doble',
  suite:  'Suite',
}

function ActiveStayInfo({ stay, onAddProduct }: { stay: Stay; onAddProduct: () => void }) {
  const timer = useTimer(stay.checkInAt, stay.estimatedCheckOutAt)
  const consumosTotal = useRoomProductsStore((s) => s.getTotal(stay.id))

  return (
    <>
      {/* Big timer */}
      <div className="timer-display">
        <div className="timer-sublabel">Tiempo restante</div>
        <div
          className="timer-big"
          style={{ color: timer.isUrgent ? 'var(--color-occupied)' : 'var(--color-available)' }}
        >
          {timer.text}
        </div>
        <div className="timer-progress">
          <div
            className="timer-progress-fill"
            style={{
              width: `${timer.percentage}%`,
              background: timer.isUrgent
                ? 'var(--color-occupied)'
                : 'linear-gradient(90deg, var(--color-available), var(--accent))',
            }}
          />
        </div>
      </div>

      {/* Guest details */}
      <div className="info-grid" style={{ marginBottom: 14 }}>
        <div className="info-cell full">
          <div className="info-key">Huésped</div>
          <div className="info-val">{stay.guest.name}</div>
        </div>
        <div className="info-cell">
          <div className="info-key">Documento</div>
          <div className="info-val">{stay.guest.documentNumber}</div>
        </div>
        <div className="info-cell">
          <div className="info-key">Teléfono</div>
          <div className="info-val">{stay.guest.phone || '—'}</div>
        </div>
        <div className="info-cell">
          <div className="info-key">Check-in</div>
          <div className="info-val" style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>
            {format(new Date(stay.checkInAt), 'HH:mm')}
          </div>
        </div>
        <div className="info-cell">
          <div className="info-key">Salida est.</div>
          <div className="info-val" style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>
            {format(new Date(stay.estimatedCheckOutAt), 'HH:mm')}
          </div>
        </div>
        <div className="info-cell">
          <div className="info-key">Horas</div>
          <div className="info-val">{stay.reservedHours}h</div>
        </div>
        <div className="info-cell">
          <div className="info-key">Habitación</div>
          <div className="info-val" style={{ color: 'var(--color-available)' }}>
            S/ {stay.payment?.amount ?? '—'}
          </div>
        </div>
        {consumosTotal > 0 && (
          <div className="info-cell">
            <div className="info-key">Consumos</div>
            <div className="info-val" style={{ color: 'var(--accent)' }}>
              + S/ {consumosTotal.toFixed(2)}
            </div>
          </div>
        )}
      </div>

      {/* Products section */}
      <div style={{ marginBottom: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
          <div className="product-section-label" style={{ margin: 0 }}>
            <i className="fas fa-receipt" style={{ marginRight: 6 }} />
            Consumos de la estadía
          </div>
          <button
            className="btn-add-product-inline"
            onClick={onAddProduct}
          >
            <i className="fas fa-plus" />
            Agregar
          </button>
        </div>
        <RoomProductsList stayId={stay.id} />
      </div>
    </>
  )
}

export function DetailPanel({ room, onCheckIn, onCheckOut, onSuccess }: Props) {
  const queryClient = useQueryClient()
  const [showAddProduct, setShowAddProduct] = useState(false)

  const { data: stay } = useQuery<Stay | null>({
    queryKey: ['stay', 'active', room.id],
    queryFn: () => staysApi.getActiveByRoom(room.id),
    enabled: room.status === 'occupied',
  })

  const { mutate: cleaningDone, isPending } = useMutation({
    mutationFn: () => staysApi.cleaningDone(room.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ROOMS_QUERY_KEY })
      onSuccess(`Hab. ${room.number} disponible`)
    },
  })

  const statusColor: Record<string, string> = {
    available: 'var(--color-available)',
    occupied:  'var(--color-occupied)',
    cleaning:  'var(--color-cleaning)',
  }

  return (
    <>
      {/* Header */}
      <div className="detail-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div
              className="detail-room-number"
              style={{ color: statusColor[room.status] }}
            >
              {room.number}
            </div>
            <div className="detail-room-meta">
              {ROOM_TYPE_LABEL[room.type]} · Piso {room.floor} · S/ {room.pricePerHour}/hr
            </div>
          </div>
          <div className={`status-badge ${room.status}`}>
            <span className={`status-dot ${room.status}`} />
            {room.status === 'available' && 'Disponible'}
            {room.status === 'occupied'  && 'Ocupado'}
            {room.status === 'cleaning'  && 'Limpieza'}
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="detail-body">
        {room.status === 'occupied' && stay && (
          <ActiveStayInfo stay={stay} onAddProduct={() => setShowAddProduct(true)} />
        )}

        {room.status === 'available' && (
          <div className="empty-state">
            <div className="empty-icon">
              <i className="fas fa-circle-check" style={{ fontSize: 32, color: 'var(--color-available)', opacity: 0.7 }} />
            </div>
            <div className="empty-text">
              Habitación disponible
              <br />
              <span style={{ color: 'var(--text-muted)' }}>S/ {room.pricePerHour} / hora</span>
            </div>
          </div>
        )}

        {room.status === 'cleaning' && (
          <div className="empty-state">
            <div className="empty-icon">
              <i className="fas fa-broom" style={{ fontSize: 32, color: 'var(--color-cleaning)', opacity: 0.7 }} />
            </div>
            <div className="empty-text">En proceso de limpieza</div>
          </div>
        )}
      </div>

      {/* Footer actions */}
      <div className="detail-footer">
        {room.status === 'available' && (
          <button
            className="action-btn action-btn--primary"
            onClick={onCheckIn}
          >
            <i className="fas fa-key" />
            Realizar Check-in
          </button>
        )}
        {room.status === 'occupied' && (
          <>
            <button
              className="action-btn action-btn--add-product"
              onClick={() => setShowAddProduct(true)}
            >
              <i className="fas fa-cart-plus" />
              Agregar Consumo
            </button>
            <button
              className="action-btn action-btn--warning"
              onClick={onCheckOut}
            >
              <i className="fas fa-door-closed" />
              Realizar Check-out
            </button>
          </>
        )}
        {room.status === 'cleaning' && (
          <button
            className="action-btn action-btn--success"
            disabled={isPending}
            onClick={() => cleaningDone()}
          >
            {isPending
              ? <i className="fas fa-spinner fa-spin" />
              : <i className="fas fa-circle-check" />
            }
            Limpieza Completada
          </button>
        )}
      </div>

      {/* Add Product Modal */}
      {stay && (
        <AddProductModal
          stayId={stay.id}
          isOpen={showAddProduct}
          onClose={() => setShowAddProduct(false)}
        />
      )}
    </>
  )
}
