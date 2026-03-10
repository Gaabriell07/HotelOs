import { useRef } from 'react'
import { Modal, ModalHeader, ModalBody, ModalFooter } from './Modal'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { staysApi } from '../api/stays'
import { ROOMS_QUERY_KEY } from '../hooks/useRooms'
import { useTimer } from '../hooks/useTimer'
import { useRoomProductsStore } from '../store/roomProductsStore'
import { RoomProductsList } from './RoomProductsList'
import type { Room, Stay } from '../types'
import { format } from 'date-fns'

interface Props {
  room: Room
  isOpen: boolean
  onClose: () => void
  onSuccess: (msg: string) => void
}

export function CheckOutModal({ room, isOpen, onClose, onSuccess }: Props) {
  const queryClient = useQueryClient()
  const { getTotal, clearProducts } = useRoomProductsStore()
  // Capture stayId in a ref so onSuccess can use it even if stay becomes null
  const stayIdRef = useRef<string | null>(null)

  const { data: stay } = useQuery<Stay | null>({
    queryKey: ['stay', 'active', room.id],
    queryFn: () => staysApi.getActiveByRoom(room.id),
    enabled: isOpen,
  })

  // Keep ref in sync
  if (stay?.id) stayIdRef.current = stay.id

  const timer = useTimer(
    stay?.checkInAt ?? new Date().toISOString(),
    stay?.estimatedCheckOutAt ?? new Date().toISOString(),
  )

  const consumosTotal = stay ? getTotal(stay.id) : 0
  const roomAmount    = Number(stay?.payment?.amount ?? 0)
  const grandTotal    = roomAmount + consumosTotal

  const { mutate: doCheckOut, isPending } = useMutation({
    mutationFn: () => staysApi.checkOut(stayIdRef.current!),
    onSuccess: () => {
      const id = stayIdRef.current
      if (id) clearProducts(id)
      queryClient.invalidateQueries({ queryKey: ROOMS_QUERY_KEY })
      queryClient.invalidateQueries({ queryKey: ['stay', 'active', room.id] })
      onSuccess(`🧹 Hab. ${room.number} en limpieza`)
      onClose()
    },
  })

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm">
      <ModalHeader>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800 }}>
          🚪 Check-out — Hab. {room.number}
        </div>
        <div style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)', marginTop: 4 }}>
          La habitación pasará a Limpieza
        </div>
      </ModalHeader>

      <ModalBody>
        {stay && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="info-grid">
              <div className="info-cell full">
                <div className="info-key">Huésped</div>
                <div className="info-val">{stay.guest.name}</div>
              </div>
              <div className="info-cell">
                <div className="info-key">Documento</div>
                <div className="info-val">{stay.guest.documentNumber}</div>
              </div>
              <div className="info-cell">
                <div className="info-key">Horas</div>
                <div className="info-val">{stay.reservedHours}h</div>
              </div>
              <div className="info-cell">
                <div className="info-key">Check-in</div>
                <div className="info-val" style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>
                  {format(new Date(stay.checkInAt), 'HH:mm')}
                </div>
              </div>
              <div className="info-cell">
                <div className="info-key">Ahora</div>
                <div className="info-val" style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>
                  {format(new Date(), 'HH:mm')}
                </div>
              </div>
            </div>

            {/* Timer */}
            <div style={{
              background: 'rgba(244,63,94,0.07)',
              border: '1px solid rgba(244,63,94,0.20)',
              borderRadius: 'var(--radius-md)',
              padding: '12px 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
              <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1 }}>
                Tiempo restante
              </div>
              <div style={{
                fontFamily: 'var(--font-mono)',
                fontWeight: 600,
                fontSize: 18,
                color: timer.isUrgent ? 'var(--color-occupied)' : 'var(--color-cleaning)',
              }}>
                {timer.text}
              </div>
            </div>

            {/* Consumos section */}
            <div>
              <div className="product-section-label">
                <i className="fas fa-receipt" style={{ marginRight: 6 }} />
                Resumen de consumos
              </div>
              <RoomProductsList stayId={stay.id} roomTotal={roomAmount} readOnly />
            </div>

            {/* Grand total highlight */}
            <div className="checkout-grand-total">
              <span>💰 Total a cobrar</span>
              <span className="checkout-grand-total-amount">S/ {grandTotal.toFixed(2)}</span>
            </div>

            <div style={{
              background: 'rgba(245,158,11,0.07)',
              border: '1px solid rgba(245,158,11,0.20)',
              borderRadius: 'var(--radius-md)',
              padding: '10px 14px',
              fontSize: 12,
              fontFamily: 'var(--font-mono)',
              color: 'var(--text-secondary)',
            }}>
              ⚠️ El estado cambiará a{' '}
              <span style={{ color: 'var(--color-cleaning)', fontWeight: 700 }}>LIMPIEZA</span>
            </div>
          </div>
        )}
      </ModalBody>

      <ModalFooter>
        <button className="modal-btn modal-btn-cancel" onClick={onClose} disabled={isPending}>
          Cancelar
        </button>
        <button
          className="modal-btn modal-btn-warning"
          onClick={() => doCheckOut()}
          disabled={!stay || isPending}
        >
          {isPending ? <span className="modal-btn-spinner" /> : null}
          🧹 Confirmar Check-out
        </button>
      </ModalFooter>
    </Modal>
  )
}
