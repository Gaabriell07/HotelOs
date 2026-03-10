import { create } from 'zustand'
import type { RoomProduct } from '../types'

interface RoomProductsState {
  productsByStay: Record<string, RoomProduct[]>
  addProduct: (stayId: string, product: Omit<RoomProduct, 'id' | 'addedAt'>) => void
  removeProduct: (stayId: string, productId: string) => void
  clearProducts: (stayId: string) => void
  getProducts: (stayId: string) => RoomProduct[]
  getTotal: (stayId: string) => number
}

function generateId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export const useRoomProductsStore = create<RoomProductsState>((set, get) => ({
  productsByStay: {},

  addProduct: (stayId, product) => {
    const newProduct: RoomProduct = {
      ...product,
      id: generateId(),
      addedAt: new Date().toISOString(),
    }
    set((state) => ({
      productsByStay: {
        ...state.productsByStay,
        [stayId]: [...(state.productsByStay[stayId] ?? []), newProduct],
      },
    }))
  },

  removeProduct: (stayId, productId) => {
    set((state) => ({
      productsByStay: {
        ...state.productsByStay,
        [stayId]: (state.productsByStay[stayId] ?? []).filter((p) => p.id !== productId),
      },
    }))
  },

  clearProducts: (stayId) => {
    set((state) => {
      const next = { ...state.productsByStay }
      delete next[stayId]
      return { productsByStay: next }
    })
  },

  getProducts: (stayId) => get().productsByStay[stayId] ?? [],

  getTotal: (stayId) =>
    (get().productsByStay[stayId] ?? []).reduce(
      (sum, p) => sum + p.price * p.quantity,
      0,
    ),
}))
