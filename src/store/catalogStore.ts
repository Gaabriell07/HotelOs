import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CatalogItem } from '../types'

interface CatalogState {
  items: CatalogItem[]
  addItem: (name: string, defaultPrice: number) => void
  removeItem: (id: string) => void
  updateItem: (id: string, name: string, defaultPrice: number) => void
}

function generateId() {
  return `cat-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

// Default starter catalog — hotels always have *something*
const DEFAULT_ITEMS: CatalogItem[] = [
  { id: 'default-1', name: 'Agua mineral',      defaultPrice: 3  },
  { id: 'default-2', name: 'Gaseosa',            defaultPrice: 5  },
  { id: 'default-3', name: 'Café',               defaultPrice: 6  },
  { id: 'default-4', name: 'Jugo de naranja',    defaultPrice: 8  },
  { id: 'default-5', name: 'Cerveza',            defaultPrice: 12 },
  { id: 'default-6', name: 'Vino (copa)',        defaultPrice: 20 },
  { id: 'default-7', name: 'Sándwich',           defaultPrice: 15 },
  { id: 'default-8', name: 'Hamburguesa',        defaultPrice: 25 },
  { id: 'default-9', name: 'Galletas (pack)',    defaultPrice: 8  },
]

export const useCatalogStore = create<CatalogState>()(
  persist(
    (set) => ({
      items: DEFAULT_ITEMS,

      addItem: (name, defaultPrice) => {
        const item: CatalogItem = { id: generateId(), name, defaultPrice }
        set((state) => ({ items: [...state.items, item] }))
      },

      removeItem: (id) => {
        set((state) => ({ items: state.items.filter((i) => i.id !== id) }))
      },

      updateItem: (id, name, defaultPrice) => {
        set((state) => ({
          items: state.items.map((i) => (i.id === id ? { ...i, name, defaultPrice } : i)),
        }))
      },
    }),
    {
      name: 'hotel-catalog', // localStorage key
    },
  ),
)
