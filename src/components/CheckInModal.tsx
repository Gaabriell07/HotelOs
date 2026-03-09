import { useState } from 'react'
import { Modal, ModalHeader, ModalBody, ModalFooter } from './Modal'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { staysApi } from '../api/stays'
import { ROOMS_QUERY_KEY } from '../hooks/useRooms'
import type { Room, CheckInDto, PaymentMethod } from '../types'
import { format, addHours } from 'date-fns'

interface Props {
  room: Room
  isOpen: boolean
  onClose: () => void
  onSuccess: (msg: string) => void
}

const HOUR_OPTIONS = [1, 2, 3, 4, 6, 8, 12, 24]
const PAYMENT_METHODS: { value: PaymentMethod; label: string; icon: string }[] = [
  { value: 'cash',     label: 'Efectivo',     icon: '💵' },
  { value: 'card',     label: 'Tarjeta',      icon: '💳' },
  { value: 'transfer', label: 'Transferencia', icon: '📲' },
]

export function CheckInModal({ room, isOpen, onClose, onSuccess }: Props) {
  const queryClient = useQueryClient()

  const [form, setForm] = useState({
    guestName:        '',
    documentNumber:   '',
    phone:            '',
    guestEmail:       '',
    reservedHours:    4,
    paymentMethod:    'cash' as PaymentMethod,
    paymentReference: '',
  })

  const amount = room.pricePerHour * form.reservedHours
  const checkoutTime = addHours(new Date(), form.reservedHours)

  const { mutate: doCheckIn, isPending } = useMutation({
    mutationFn: (dto: CheckInDto) => staysApi.checkIn(dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ROOMS_QUERY_KEY })
      queryClient.invalidateQueries({ queryKey: ['stay', 'active', room.id] })
      onSuccess(`✓ Check-in Hab. ${room.number} — ${form.guestName}`)
      onClose()
      resetForm()
    },
  })

  const resetForm = () =>
    setForm({
      guestName: '', documentNumber: '', phone: '',
      guestEmail: '', reservedHours: 4, paymentMethod: 'cash', paymentReference: '',
    })

  const handleSubmit = () => {
    doCheckIn({
      roomId:           room.id,
      guestName:        form.guestName,
      documentNumber:   form.documentNumber,
      phone:            form.phone || undefined,
      guestEmail:       form.guestEmail || undefined,
      reservedHours:    form.reservedHours,
      paymentMethod:    form.paymentMethod,
      amount,
      paymentReference: form.paymentReference || undefined,
    })
  }

  const isValid = form.guestName.trim().length >= 2 && form.documentNumber.trim().length >= 6

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="md">
      <ModalHeader>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
          <i className="fas fa-key" style={{ color: 'var(--accent)', fontSize: 18 }} />
          Check-in — Hab. {room.number}
        </div>
        <div style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)', marginTop: 4 }}>
          {room.type.charAt(0).toUpperCase() + room.type.slice(1)} · S/ {room.pricePerHour}/hora
        </div>
      </ModalHeader>

      <ModalBody>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

          {/* Guest name */}
          <div className="form-group">
            <label className="form-label">Nombre completo *</label>
            <input
              className="form-input"
              placeholder="Ej: Carlos Mendoza"
              value={form.guestName}
              onChange={(e) => {
                const val = e.target.value
                if (/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]*$/.test(val)) setForm({ ...form, guestName: val })
              }}
            />
          </div>

          {/* DNI + Phone */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">DNI / Documento *</label>
              <input
                className="form-input"
                placeholder="00000000"
                value={form.documentNumber}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, '')
                  if (val.length <= 8) setForm({ ...form, documentNumber: val })
                }}
                maxLength={8}
                inputMode="numeric"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Teléfono</label>
              <input
                className="form-input"
                placeholder="9XXXXXXXX"
                value={form.phone}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, '')
                  if (val.length <= 9) setForm({ ...form, phone: val })
                }}
                maxLength={9}
                inputMode="numeric"
              />
            </div>
          </div>

          {/* Hours + Payment method */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Horas</label>
              <select
                className="form-select"
                value={form.reservedHours}
                onChange={(e) => setForm({ ...form, reservedHours: Number(e.target.value) })}
              >
                {HOUR_OPTIONS.map((h) => (
                  <option key={h} value={h}>{h} hora{h > 1 ? 's' : ''}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Método de pago</label>
              <select
                className="form-select"
                value={form.paymentMethod}
                onChange={(e) => setForm({ ...form, paymentMethod: e.target.value as PaymentMethod })}
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m.value} value={m.value}>{m.icon} {m.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Total + times */}
          <div className="total-box">
            <div>
              <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>
                Total a cobrar
              </div>
              <div className="total-amount">S/ {amount}</div>
            </div>
            <div style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.8 }}>
              <div>Ingreso: {format(new Date(), 'HH:mm')}</div>
              <div>Salida est.: {format(checkoutTime, 'HH:mm')}</div>
            </div>
          </div>

        </div>
      </ModalBody>

      <ModalFooter>
        <button className="modal-btn modal-btn-cancel" onClick={onClose} disabled={isPending}>
          Cancelar
        </button>
        <button
          className="modal-btn modal-btn-success"
          onClick={handleSubmit}
          disabled={!isValid || isPending}
        >
          {isPending ? <span className="modal-btn-spinner" /> : null}
          ✓ Confirmar Check-in
        </button>
      </ModalFooter>
    </Modal>
  )
}
