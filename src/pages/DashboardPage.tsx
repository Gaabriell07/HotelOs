import { useState, useCallback } from 'react'
import { useRooms } from '../hooks/useRooms'
import { useAuthStore } from '../store/authStore'
import { useSocket } from '../hooks/useSocket'
import { disconnectSocket } from '../hooks/useSocket'
import { RoomCard } from '../components/RoomCard'
import { DetailPanel } from '../components/DetailPanel'
import { CheckInModal } from '../components/CheckInModal'
import { CheckOutModal } from '../components/CheckOutModal'
import { AddRoomModal } from '../components/AddRoomModal'
import type { Room } from '../types'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

// ── Live clock ───────────────────────────────────────────────
function Clock() {
  const [now, setNow] = useState(new Date())
  useState(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  })
  return (
    <div style={{ textAlign: 'right' }}>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 22, fontWeight: 600, letterSpacing: 2 }}>
        {format(now, 'HH:mm:ss')}
      </div>
      <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
        {format(now, "EEEE d 'de' MMMM", { locale: es })}
      </div>
    </div>
  )
}

// ── Toast system ─────────────────────────────────────────────
function ToastContainer({ toasts }: { toasts: { id: number; msg: string }[] }) {
  return (
    <div className="toast-wrapper">
      {toasts.map((t) => (
        <div key={t.id} className="toast animate-toast">
          <i className="fas fa-circle-check" style={{ color: 'var(--color-available)', fontSize: 14 }} />
          {t.msg}
        </div>
      ))}
    </div>
  )
}

// ── Main page ────────────────────────────────────────────────
export function DashboardPage() {
  const { user, logout } = useAuthStore()
  const socket = useSocket()
  const { data, isLoading } = useRooms()

  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null)
  const [modal, setModal] = useState<'checkin' | 'checkout' | 'addroom' | null>(null)
  const [modalRoom, setModalRoom] = useState<Room | null>(null)  // stable ref for open modal
  const [toasts, setToasts] = useState<{ id: number; msg: string }[]>([])

  const showToast = useCallback((msg: string) => {
    const id = Date.now()
    setToasts((t) => [...t, { id, msg }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500)
  }, [])

  const handleLogout = () => {
    disconnectSocket()
    logout()
  }

  // Group rooms by floor
  const roomsByFloor = data?.rooms.reduce<Record<number, Room[]>>((acc, room) => {
    acc[room.floor] = acc[room.floor] || []
    acc[room.floor].push(room)
    return acc
  }, {}) ?? {}

  const floors = Object.keys(roomsByFloor).map(Number).sort()

  // Keep selected room in sync with latest data
  const liveSelectedRoom = selectedRoom
    ? data?.rooms.find((r) => r.id === selectedRoom.id) ?? selectedRoom
    : null

  const statItems = data
    ? [
        { key: 'available', label: 'Disponibles', icon: 'fa-circle-check',  value: data.available },
        { key: 'occupied',  label: 'Ocupadas',    icon: 'fa-circle-xmark',  value: data.occupied  },
        { key: 'cleaning',  label: 'Limpieza',    icon: 'fa-broom',         value: data.cleaning  },
      ]
    : []

  return (
    <div className="app-shell">
      {/* ── TOPBAR ───────────────────────── */}
      <header className="topbar">
        <div className="topbar-brand">
          <div className="brand-logo">
            <i className="fas fa-hotel" style={{ color: '#fff', fontSize: 15 }} />
          </div>
          <div>
            <div className="brand-name">HotelOS</div>
            <div className="brand-tagline">Recepción</div>
          </div>
        </div>

        <div className="topbar-center">
          {/* ── Add Room button ── */}
          <button
            className="btn-add-room"
            onClick={() => setModal('addroom')}
          >
            <i className="fas fa-plus" />
            Habitación
          </button>
        </div>

        <div className="topbar-right">
          <Clock />
          <div style={{ width: 1, height: 32, background: 'var(--border-subtle)' }} />
          <div>
            <div style={{ fontSize: 13, fontWeight: 600 }}>{user?.name}</div>
            <button
              onClick={handleLogout}
              style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
            >
              Cerrar sesión →
            </button>
          </div>
        </div>
      </header>

      {/* ── MAIN ─────────────────────────── */}
      <div className="main-content">

        {/* LEFT: rooms grid */}
        <div className="rooms-panel">

          {/* Stats */}
          {data && (
            <div className="stats-row">
              {statItems.map(({ key, label, icon, value }) => (
                <div key={key} className={`stat-card ${key} animate-slide-up`}>
                  <div className="stat-label">
                    <i className={`fas ${icon}`} style={{ marginRight: 6 }} />
                    {label}
                  </div>
                  <div className={`stat-value ${key}`}>{value}</div>
                  <div className="stat-sub">de {data.total} habitaciones</div>
                </div>
              ))}
            </div>
          )}

          {/* Skeleton while loading */}
          {isLoading && (
            <div className="rooms-grid">
              {Array.from({ length: 21 }).map((_, i) => (
                <div key={i} className="skeleton" style={{ height: 110 }} />
              ))}
            </div>
          )}

          {/* Floors */}
          {floors.map((floor) => (
            <div key={floor} style={{ marginBottom: 24 }}>
              <div className="floor-divider">
                <span className="floor-label">
                  <i className="fas fa-layer-group" style={{ marginRight: 6 }} />
                  Piso {floor}
                </span>
                <span className="floor-line" />
                <span className="floor-label">
                  {roomsByFloor[floor].filter((r) => r.status === 'available').length} disp.
                </span>
              </div>
              <div className="rooms-grid">
                {roomsByFloor[floor].map((room, i) => (
                  <div key={room.id} className={`stagger-${Math.min(i + 1, 5)}`}>
                    <RoomCard
                      room={room}
                      isSelected={selectedRoom?.id === room.id}
                      onClick={setSelectedRoom}
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* RIGHT: detail panel */}
        <div className="detail-panel">
          {liveSelectedRoom ? (
            <DetailPanel
              key={liveSelectedRoom.id}
              room={liveSelectedRoom}
              onCheckIn={() => { setModalRoom(liveSelectedRoom); setModal('checkin') }}
              onCheckOut={() => { setModalRoom(liveSelectedRoom); setModal('checkout') }}
              onSuccess={showToast}
            />
          ) : (
            <div className="empty-state" style={{ flex: 1 }}>
              <div className="empty-icon">
                <i className="fas fa-door-open" style={{ fontSize: 36, opacity: 0.35, color: 'var(--text-secondary)' }} />
              </div>
              <div className="empty-text">
                Selecciona una habitación para ver detalles y gestionar su estado
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── MODALS ───────────────────────── */}
      {modalRoom && modal === 'checkin' && (
        <CheckInModal
          room={modalRoom}
          isOpen
          onClose={() => setModal(null)}
          onSuccess={showToast}
        />
      )}
      {modalRoom && modal === 'checkout' && (
        <CheckOutModal
          room={modalRoom}
          isOpen
          onClose={() => setModal(null)}
          onSuccess={showToast}
        />
      )}
      {modal === 'addroom' && (
        <AddRoomModal
          isOpen
          onClose={() => setModal(null)}
          onSuccess={showToast}
        />
      )}

      {/* ── TOASTS ───────────────────────── */}
      <ToastContainer toasts={toasts} />
    </div>
  )
}
