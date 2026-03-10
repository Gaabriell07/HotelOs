// ============================================================
// SHARED TYPES — mirrors backend entities
// ============================================================

export type RoomStatus = 'available' | 'occupied' | 'cleaning'
export type RoomType   = 'single' | 'double' | 'suite'
export type PaymentMethod = 'cash' | 'card' | 'transfer'
export type StayStatus = 'active' | 'completed' | 'cancelled'

// ── Room ─────────────────────────────────────────────────────
export interface Room {
  id: string
  number: string
  floor: number
  type: RoomType
  status: RoomStatus
  pricePerHour: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

// ── Guest ────────────────────────────────────────────────────
export interface Guest {
  id: string
  name: string
  documentNumber: string
  phone?: string
  email?: string
  createdAt: string
}

// ── Payment ──────────────────────────────────────────────────
export interface Payment {
  id: string
  amount: number
  method: PaymentMethod
  reference?: string
  paidAt: string
}

// ── Stay ─────────────────────────────────────────────────────
export interface Stay {
  id: string
  room: Room
  guest: Guest
  payment: Payment
  checkInAt: string
  reservedHours: number
  estimatedCheckOutAt: string
  checkOutAt?: string
  status: StayStatus
  notes?: string
  createdAt: string
}

// ── Dashboard stats ───────────────────────────────────────────
export interface DashboardStats {
  total: number
  available: number
  occupied: number
  cleaning: number
  rooms: Room[]
}

// ── Auth ──────────────────────────────────────────────────────
export interface AuthUser {
  id: string
  name: string
  email: string
}

export interface AuthResponse {
  accessToken: string
  user: AuthUser
}

// ── DTOs (sent to API) ────────────────────────────────────────
export interface CheckInDto {
  roomId: string
  guestName: string
  documentNumber: string
  phone?: string
  guestEmail?: string
  reservedHours: number
  paymentMethod: PaymentMethod
  amount: number
  paymentReference?: string
}

export interface LoginDto {
  email: string
  password: string
}

export interface CreateRoomDto {
  number: string
  floor: number
  type: RoomType
  pricePerHour: number
}

// ── Carta de productos ───────────────────────────────────────
export interface RoomProduct {
  id: string           // uuid generado en frontend
  name: string         // ej. "Hamburguesa", "Vino tinto"
  price: number        // precio unitario
  quantity: number
  addedAt: string      // ISO timestamp
}

export interface CatalogItem {
  id: string
  name: string
  defaultPrice: number
}

// ── WebSocket event ───────────────────────────────────────────
export interface RoomStatusChangedEvent {
  roomId: string
  roomNumber: string
  status: RoomStatus
  stay: {
    id: string
    guestName: string
    checkInAt: string
    estimatedCheckOutAt: string
    reservedHours: number
  } | null
}
