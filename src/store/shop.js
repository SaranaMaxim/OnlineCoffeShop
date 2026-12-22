import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export function remaining(items, item) {
  const reserved = items.reduce((sum, row) =>
    row.variantId === item.variantId && row.warehouse === item.warehouse
      ? sum + row.quantity : sum, 0)
  return item.stock - reserved
}

export const useShop = create(persist((set) => ({
  items: [],
  favorites: [],
  comparison: [],
  toggle: (list, id) => set(state => ({
    [list]: state[list].includes(id)
      ? state[list].filter(value => value !== id)
      : [...state[list], id],
  })),
  change: (item, delta) => set(({ items }) => {
    if (delta > 0 && remaining(items, item) < delta) return { items }
    const current = items.find(row => row.key === item.key)
    if (!current) return { items: delta > 0 ? [...items, { ...item, quantity: delta }] : items }
    return {
      items: items.map(row => row.key === item.key
        ? { ...item, quantity: current.quantity + delta } : row
      ).filter(row => row.quantity > 0),
    }
  }),
}), { name: 'coffee-shop' }))
