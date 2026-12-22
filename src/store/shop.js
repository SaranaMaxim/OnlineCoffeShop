import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import { remaining } from '../utils/cart'

export const useShop = create(persist((set) => ({
  items: [],
  split: false,
  giftId: null,
  finishOrder: () => set(({ items }) => ({
    items: items.filter(item => item.selected === false), split: false, giftId: null,
  })),
  setSplit: split => set({ split }),
  setGift: giftId => set({ giftId }),
  setItems: items => set(items.length ? { items } : { items, split: false, giftId: null }),
  select: (key, selected) => set(({ items }) => ({
    items: items.map(row => key === null || row.key === key ? { ...row, selected } : row),
  })),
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
    const updated = items.map(row => row.key === item.key
      ? { ...item, selected: current.selected, quantity: current.quantity + delta } : row
    ).filter(row => row.quantity > 0)
    return updated.length ? { items: updated } : { items: [], split: false, giftId: null }
  }),
}), { name: 'coffee-shop' }))
