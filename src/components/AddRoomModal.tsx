import { useState } from 'react'
import { Modal, ModalHeader, ModalBody, ModalFooter } from './Modal'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { roomsApi } from '../api/rooms'
import { ROOMS_QUERY_KEY } from '../hooks/useRooms'
import type { CreateRoomDto, RoomType } from '../types'

interface Props {
  isOpen: boolean
  onClose: () => void
  onSuccess: (msg: string) => void
}

const ROOM_TYPES: { value: RoomType; label: string }[] = [
  { value: 'single', label: 'Simple'  },
  { value: 'double', label: 'Doble'   },
  { value: 'suite',  label: 'Suite'   },
]

const INITIAL_FORM: CreateRoomDto = {
  number:       '',
  floor:        1,
  type:         'single',
  pricePerHour: 0,
}

export function AddRoomModal({ isOpen, onClose, onSuccess }: Props) {
  const queryClient = useQueryClient()
  const [form, setForm] = useState<CreateRoomDto>(INITIAL_FORM)

  const { mutate: createRoom, isPending } = useMutation({
    mutationFn: (dto: CreateRoomDto) => roomsApi.createRoom(dto),
    onSuccess: (room) => {
      queryClient.invalidateQueries({ queryKey: ROOMS_QUERY_KEY })
      onSuccess(`Habitación ${room.number} creada correctamente`)
      onClose()
      setForm(INITIAL_FORM)
    },
  })

  const isValid =
    form.number.trim().length >= 1 &&
    form.floor >= 1 &&
    form.pricePerHour > 0

  const handleSubmit = () => {
    if (!isValid) return
    createRoom(form)
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm">
      <ModalHeader>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 10 }}>
          <i className="fas fa-plus-circle" style={{ color: 'var(--accent)', fontSize: 18 }} />
          Nueva Habitación
        </div>
        <div style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)', marginTop: 4 }}>
          Registrar habitación en el sistema
        </div>
      </ModalHeader>

      <ModalBody>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

          {/* Number + Floor */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">
                <i className="fas fa-hashtag" style={{ marginRight: 5 }} />
                Número *
              </label>
              <input
                className="form-input"
                placeholder="Ej: 101"
                value={form.number}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, '')
                  setForm({ ...form, number: val })
                }}
                maxLength={10}
                inputMode="numeric"
              />
            </div>
            <div className="form-group">
              <label className="form-label">
                <i className="fas fa-layer-group" style={{ marginRight: 5 }} />
                Piso *
              </label>
              <input
                className="form-input"
                type="number"
                min={1}
                max={50}
                value={form.floor}
                onChange={(e) => setForm({ ...form, floor: Number(e.target.value) })}
              />
            </div>
          </div>

          {/* Type */}
          <div className="form-group">
            <label className="form-label">
              <i className="fas fa-door-open" style={{ marginRight: 5 }} />
              Tipo *
            </label>
            <select
              className="form-select"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value as RoomType })}
            >
              {ROOM_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>

          {/* Price per hour */}
          <div className="form-group">
            <label className="form-label">
              <i className="fas fa-tag" style={{ marginRight: 5 }} />
              Precio por hora (S/) *
            </label>
            <input
              className="form-input"
              type="number"
              min={0}
              step={0.5}
              placeholder="0.00"
              value={form.pricePerHour === 0 ? '' : form.pricePerHour}
              onChange={(e) => setForm({ ...form, pricePerHour: Number(e.target.value) })}
            />
          </div>

        </div>
      </ModalBody>

      <ModalFooter>
        <button className="modal-btn modal-btn-cancel" onClick={onClose} disabled={isPending}>
          Cancelar
        </button>
        <button
          className="modal-btn modal-btn-primary"
          onClick={handleSubmit}
          disabled={!isValid || isPending}
        >
          {isPending ? <span className="modal-btn-spinner" /> : <i className="fas fa-plus" />}
          Crear Habitación
        </button>
      </ModalFooter>
    </Modal>
  )
}
